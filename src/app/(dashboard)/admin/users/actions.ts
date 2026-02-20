'use server'

import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Unauthorized')

    const { data: requesterProfile } = await adminClient
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single() as any

    if (!['super_admin', 'admin'].includes(requesterProfile?.role)) {
        throw new Error('Forbidden: Only Admins can create users')
    }

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string
    const role = formData.get('role') as string

    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
    })

    if (createError) {
        console.error('Create User Error:', createError)
        return { error: createError.message }
    }

    if (!newUser.user) return { error: 'User creation failed' }

    const { error: updateError } = await (adminClient.from('profiles') as any)
        .update({ role, full_name: fullName })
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

    const { data: requester } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!['super_admin', 'admin'].includes(requester?.role)) {
        return { error: 'Only Admins can delete users' }
    }

    const targetUserId = formData.get('userId') as string
    if (!targetUserId) return { error: 'Missing User ID' }

    const { error } = await adminClient.auth.admin.deleteUser(targetUserId)
    if (error) return { error: error.message }

    revalidatePath('/admin/users')
    return { success: true }
}

export async function changeUserPassword(formData: FormData) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: 'Unauthorized' }

    const { data: requester } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!['super_admin', 'admin'].includes(requester?.role)) {
        return { error: 'Only Admins can change passwords' }
    }

    const targetUserId = formData.get('userId') as string
    const newPassword = formData.get('newPassword') as string

    if (!targetUserId || !newPassword || newPassword.length < 6) {
        return { error: 'Password must be at least 6 characters' }
    }

    const { error } = await adminClient.auth.admin.updateUserById(targetUserId, {
        password: newPassword
    })

    if (error) return { error: error.message }
    return { success: true }
}
