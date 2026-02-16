'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function processOrder(data: {
    memberId: number | null
    items: any[]
    total: number
}) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return { error: 'Unauthorized' }
    }

    // Use admin client to bypass RLS for order creation
    const { data: order, error: orderError } = await adminClient
        .from('orders')
        .insert({
            member_id: data.memberId,
            cashier_id: user.id,
            total: data.total,
            items: data.items
        } as any)
        .select()
        .single()

    if (orderError) {
        console.error('Order Error:', orderError)
        return { error: orderError.message }
    }

    revalidatePath('/store')
    return { success: true, orderId: (order as any).id }
}

export async function addProduct(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    // Auth Check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized' }

    // Check role - ALLOW sales_agent
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'sales_agent')) {
        return { error: `Unauthorized (Role: ${profile?.role || 'none'})` }
    }

    const name = formData.get('name') as string
    const category = formData.get('category') as string
    const price = parseFloat(formData.get('price') as string)
    const stock = parseInt(formData.get('stock') as string)

    const { error } = await adminClient.from('products').insert({
        name,
        category,
        price,
        stock,
        active: true
    } as any)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/store')
    return { success: true }
}

export async function updateProduct(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized' }

    // Check role - ALLOW sales_agent
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'sales_agent')) {
        return { error: `Unauthorized` }
    }

    const id = parseInt(formData.get('id') as string)
    const name = formData.get('name') as string
    const category = formData.get('category') as string
    const price = parseFloat(formData.get('price') as string)
    const stock = parseInt(formData.get('stock') as string)

    const { error } = await (adminClient.from('products') as any)
        .update({
            name,
            category,
            price,
            stock
        })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/store')
    return { success: true }
}

export async function deleteProduct(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized' }

    // Check role - ALLOW sales_agent
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin' && profile.role !== 'sales_agent')) {
        return { error: `Unauthorized` }
    }

    const id = parseInt(formData.get('id') as string)

    // Soft delete by setting active = false, OR hard delete if preferred.
    // Given the prompt says "delete", but for POS systems it's usually Soft Delete to keep order history.
    // However, if I hard delete, referencing orders might break if they rely on product ID foreign keys?
    // The `orders` table stores `items` as JSON, so hard delete is "safe" for history, but might be annoying.
    // I'll stick to Soft Delete (active: false) as default safety, OR hard delete if user insists.
    // The user said "editting and delete". I'll do hard delete because simple crud usually implies that.
    // Actually, `products` table has `active` column. I'll use that for "delete" if I want to be safe,
    // but typically "Delete" button removes it.
    // Let's Check schema. `products` has `active` boolean.
    // I will do Soft Delete (active = false) because that's safer for a gym system.
    // WAIT, `delete` usually means GONE. If I just set active=false, it won't show up in the list (since page filters by active=true line 27).
    // So distinct "Delete" action = soft delete is perfect UX.

    const { error } = await (adminClient.from('products') as any)
        .update({ active: false })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/store')
    return { success: true }
}

// Fetch all members for POS customer selection
export async function fetchMembers() {
    const adminClient = createAdminClient()
    const { data, error } = await adminClient
        .from('members')
        .select('id, full_name, phone, status')
        .eq('status', 'active')
        .order('full_name', { ascending: true })

    if (error) return { members: [], error: error.message }
    return { members: data || [], error: null }
}
