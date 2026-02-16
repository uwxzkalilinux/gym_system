'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function updateDefaultPrice(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Unauthorized')

    // Role check - only admin/super_admin
    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin')) {
        throw new Error('Access Denied')
    }

    const priceId = parseInt(formData.get('priceId') as string)
    const newPrice = parseFloat(formData.get('newPrice') as string)

    if (!priceId || isNaN(newPrice)) throw new Error('Invalid data')

    const { error } = await (adminClient
        .from('subscription_prices') as any)
        .update({
            price: newPrice,
            updated_at: new Date().toISOString(),
        })
        .eq('id', priceId)

    if (error) throw new Error(error.message)

    revalidatePath('/admin/pricing')
    return { success: true }
}
