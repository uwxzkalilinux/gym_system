import { createServer } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { redirect } from 'next/navigation'
import { Sidebar } from './sidebar'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch User Role using admin client to bypass RLS
    const { data: profile } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single() as any

    const role = (profile?.role || 'sales_agent') as string

    return (
        <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
            <Sidebar profile={profile} role={role} />
            <main className="ml-64 flex-1 p-8">
                {children}
            </main>
        </div>
    )
}
