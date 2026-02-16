'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function addMember(prevState: any, formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    // 1. Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized', success: false, message: '' }

    // 2. Role check
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'subscription_manager')) {
        return { error: `Unauthorized (Role: ${profile?.role || 'none'})`, success: false, message: '' }
    }

    // 3. Extract form data
    const fullName = formData.get('fullName') as string
    const phone = formData.get('phone') as string
    const notes = formData.get('notes') as string
    const category = formData.get('category') as string || 'iron'
    const planType = formData.get('planType') as string || 'monthly'
    const price = parseFloat(formData.get('price') as string) || 0
    const amountPaid = parseFloat(formData.get('amountPaid') as string) || 0

    if (!fullName || !phone) {
        return { error: 'Name and phone are required', success: false, message: '' }
    }

    // 4. Insert Member
    const { data: member, error: memberError } = await adminClient
        .from('members')
        .insert({
            full_name: fullName,
            phone,
            notes: notes || null,
            status: 'active',
        } as any)
        .select('id')
        .single() as any

    if (memberError) {
        console.error('Add Member Error:', memberError)
        return { error: memberError.message, success: false, message: '' }
    }

    // 5. Calculate subscription dates
    const startDate = new Date()
    const endDate = new Date()
    switch (planType) {
        case 'daily': endDate.setDate(endDate.getDate() + 1); break
        case 'weekly': endDate.setDate(endDate.getDate() + 7); break
        case 'monthly': endDate.setMonth(endDate.getMonth() + 1); break
        case 'yearly': endDate.setFullYear(endDate.getFullYear() + 1); break
    }

    // 6. Insert Subscription
    const { data: subscription, error: subError } = await adminClient
        .from('subscriptions')
        .insert({
            member_id: member.id,
            type: planType,
            category: category,
            start_date: startDate.toISOString().split('T')[0],
            end_date: endDate.toISOString().split('T')[0],
            price: price,
        } as any)
        .select('id')
        .single() as any

    if (subError) {
        console.error('Add Subscription Error:', subError)
        // Member was created but subscription failed - still continue
        return { error: 'Member created but subscription failed: ' + subError.message, success: false, message: '' }
    }

    // 7. Insert Payment record
    const paymentStatus = amountPaid >= price ? 'paid' : amountPaid > 0 ? 'partial' : 'pending'
    const { error: paymentError } = await adminClient
        .from('payments')
        .insert({
            member_id: member.id,
            subscription_id: subscription.id,
            total_amount: price,
            amount_paid: amountPaid,
            status: paymentStatus,
        } as any)

    if (paymentError) {
        console.error('Add Payment Error:', paymentError)
        // Not critical - member and subscription exist
    }

    revalidatePath('/members')
    return { success: true, message: 'Member added with subscription!', error: '' }
}

export async function deleteMember(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Unauthorized')

    // Role check - admin, super_admin, subscription_manager
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'subscription_manager')) {
        throw new Error('Access Denied')
    }

    const memberId = formData.get('memberId') as string
    if (!memberId) throw new Error('Missing member ID')

    // Delete related records first (payments -> subscriptions -> member)
    await (adminClient.from('payments') as any).delete().eq('member_id', memberId)
    await (adminClient.from('subscriptions') as any).delete().eq('member_id', memberId)
    const { error } = await (adminClient.from('members') as any).delete().eq('id', memberId)

    if (error) {
        console.error('Delete Member Error:', error)
        throw new Error(error.message)
    }

    revalidatePath('/members')
    revalidatePath('/')
}
