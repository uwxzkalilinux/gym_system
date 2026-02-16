'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: FormData) {
    // 1. Verify the requester is a Super Admin
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Unauthorized')

    // Check role using admin client
    const { data: requesterProfile } = await adminClient
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single() as any

    if (requesterProfile?.role !== 'super_admin') {
        throw new Error('Forbidden: Only Super Admins can create users')
    }

    // 2. Extract Data
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string
    const role = formData.get('role') as 'admin' | 'subscription_manager' | 'sales_agent'

    // 3. Create User using Admin Client
    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
            full_name: fullName,
        },
    })

    if (createError) {
        console.error('Create User Error:', createError)
        return { error: createError.message }
    }

    if (!newUser.user) {
        return { error: 'User creation failed' }
    }

    // 4. Update Role
    const { error: updateError } = await (adminClient
        .from('profiles') as any)
        .update({ role: role })
        .eq('id', newUser.user.id)

    if (updateError) {
        console.error('Update Role Error:', updateError)
        return { error: 'User created but role update failed' }
    }

    revalidatePath('/admin/users')
    return { success: true }
}

export async function deleteUser(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Unauthorized')

    // Check Permissions
    const { data: requester } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (requester?.role !== 'super_admin') {
        return { error: 'Only Super Admins can delete users' }
    }

    const targetUserId = formData.get('userId') as string
    if (!targetUserId) return { error: 'Missing User ID' }

    // Delete from Auth
    const { error } = await adminClient.auth.admin.deleteUser(targetUserId)
    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/users')
    return { success: true }
}
