import { createAdminClient } from '@/lib/supabase-admin'
import { createServer } from '@/lib/supabase-server'
import { AdminUsersClient } from './users-client'

export default async function AdminUsersPage() {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return <div className="text-red-500">Unauthorized</div>

    // Fetch profiles and auth users in parallel
    const [{ data: profiles }, { data: authUsersData }] = await Promise.all([
        adminClient.from('profiles').select('*').order('created_at', { ascending: false }),
        adminClient.auth.admin.listUsers({ perPage: 200 }),
    ])

    // Merge email from auth.users into profiles
    const authMap = new Map((authUsersData?.users || []).map((u: any) => [u.id, u.email]))
    const usersWithEmail = (profiles || []).map((p: any) => ({
        ...p,
        email: authMap.get(p.id) || '',
    }))

    return <AdminUsersClient users={usersWithEmail} />
}
