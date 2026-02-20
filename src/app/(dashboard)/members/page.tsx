import { createAdminClient } from '@/lib/supabase-admin'
import AddMemberForm from './add-member-form'
import { MembersClient } from './members-client'

export default async function MembersPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>
}) {
    const { q } = await searchParams
    const query = q || ''
    const adminClient = createAdminClient()

    let memberQuery = adminClient
        .from('members')
        .select('*, subscriptions(id, end_date, type, category)')
        .order('created_at', { ascending: false })

    if (query) {
        memberQuery = memberQuery.ilike('full_name', `%${query}%`)
    }

    const { data: members } = await memberQuery as any

    return (
        <div className="space-y-8">
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <AddMemberForm />
                </div>
                <MembersClient members={members || []} query={query} />
            </div>
        </div>
    )
}
