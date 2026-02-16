import { createAdminClient } from '@/lib/supabase-admin'
import { createServer } from '@/lib/supabase-server'
import { AdminUsersClient } from './users-client'

export default async function AdminUsersPage() {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return <div className="text-red-500">Unauthorized</div>

    const { data: users } = await adminClient
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

    return <AdminUsersClient users={users || []} />
}
