'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function recordPayment(prevState: any, formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized', success: false }

    // Role check
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'subscription_manager')) {
        return { error: 'Unauthorized', success: false }
    }

    const memberId = parseInt(formData.get('memberId') as string)
    const paymentId = parseInt(formData.get('paymentId') as string)
    const amount = parseFloat(formData.get('amount') as string)

    if (!memberId || !paymentId || !amount || amount <= 0) {
        return { error: 'Invalid payment data', success: false }
    }

    // Get current payment
    const { data: payment } = await adminClient
        .from('payments')
        .select('*')
        .eq('id', paymentId)
        .single() as any

    if (!payment) return { error: 'Payment not found', success: false }

    const newAmountPaid = Number(payment.amount_paid) + amount
    const totalAmount = Number(payment.total_amount)
    const newStatus = newAmountPaid >= totalAmount ? 'paid' : 'partial'

    // Update payment
    // Update payment
    const { error } = await (adminClient.from('payments') as any)
        .update({
            amount_paid: newAmountPaid,
            status: newStatus,
        })
        .eq('id', paymentId)

    if (error) {
        console.error('Payment Error:', error)
        return { error: error.message, success: false }
    }

    revalidatePath(`/members/${memberId}`)
    return { success: true, error: '' }
}

export async function updateSubscriptionPrice(prevState: any, formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized', success: false }

    // Only admin/super_admin can change prices
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin')) {
        return { error: 'Only admins can change prices', success: false }
    }

    const subscriptionId = parseInt(formData.get('subscriptionId') as string)
    const memberId = parseInt(formData.get('memberId') as string)
    const newPrice = parseFloat(formData.get('newPrice') as string)

    if (!subscriptionId || !newPrice) return { error: 'Invalid data', success: false }

    // Update subscription price
    const { error: subError } = await (adminClient.from('subscriptions') as any)
        .update({ price: newPrice })
        .eq('id', subscriptionId)

    if (subError) return { error: subError.message, success: false }

    // Also update the related payment total_amount
    const { error: payError } = await (adminClient.from('payments') as any)
        .update({ total_amount: newPrice })
        .eq('subscription_id', subscriptionId)

    if (payError) console.error('Payment price update error:', payError)

    revalidatePath(`/members/${memberId}`)
    return { success: true, error: '' }
}
