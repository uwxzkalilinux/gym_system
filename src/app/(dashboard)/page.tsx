import { createAdminClient } from '@/lib/supabase-admin'
import { DashboardClient } from './dashboard-client'

export default async function DashboardPage() {
    const adminClient = createAdminClient()
    const today = new Date().toISOString().split('T')[0]

    // Parallel data fetching for performance
    const [
        { count: memberCount },
        { count: activeSubCount },
        { count: expiredSubCount },
        { data: todaysPayments },
        { data: todaysOrders },
        { data: allPayments },
        { data: allOrders },
        { data: pendingPayments },
        { data: recentMembers },
        { data: recentPayments },
        { data: newlyExpiredSubs },
    ] = await Promise.all([
        adminClient.from('members').select('*', { count: 'exact', head: true }),
        adminClient.from('subscriptions').select('*', { count: 'exact', head: true }).gte('end_date', today),
        adminClient.from('subscriptions').select('*', { count: 'exact', head: true }).lt('end_date', today),
        adminClient.from('payments').select('amount_paid').gte('created_at', today) as any,
        adminClient.from('orders').select('total').gte('created_at', today) as any,
        adminClient.from('payments').select('amount_paid') as any,
        adminClient.from('orders').select('total') as any,
        adminClient.from('payments').select('remaining_balance').neq('status', 'paid') as any,
        adminClient.from('members').select('id, full_name, status, created_at').order('created_at', { ascending: false }).limit(5) as any,
        adminClient.from('payments').select('*, members(full_name)').order('created_at', { ascending: false }).limit(5) as any,
        // Subscriptions that expired within last 7 days (new expirations to show as notification)
        adminClient
            .from('subscriptions')
            .select('id, member_id, end_date, type, category, members(full_name, id)')
            .lt('end_date', today)
            .gte('end_date', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
            .order('end_date', { ascending: false })
            .limit(10) as any,
    ])

    const paymentTotal = (todaysPayments as any[])?.reduce((acc, curr) => acc + Number(curr.amount_paid), 0) || 0
    const orderTotal = (todaysOrders as any[])?.reduce((acc, curr) => acc + Number(curr.total), 0) || 0
    const totalPayments = (allPayments as any[])?.reduce((acc, curr) => acc + Number(curr.amount_paid), 0) || 0
    const totalOrders = (allOrders as any[])?.reduce((acc, curr) => acc + Number(curr.total), 0) || 0
    const totalPending = (pendingPayments as any[])?.reduce((acc, curr) => acc + Number(curr.remaining_balance || 0), 0) || 0

    return (
        <DashboardClient data={{
            memberCount: memberCount || 0,
            activeSubCount: activeSubCount || 0,
            expiredSubCount: expiredSubCount || 0,
            dailyRevenue: paymentTotal + orderTotal,
            totalRevenue: totalPayments + totalOrders,
            totalPending,
            recentMembers: recentMembers || [],
            recentPayments: recentPayments || [],
            newlyExpiredSubs: newlyExpiredSubs || [],
        }} />
    )
}
