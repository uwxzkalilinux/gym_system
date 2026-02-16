import { createAdminClient } from '@/lib/supabase-admin'
import { DashboardClient } from './dashboard-client'

export default async function DashboardPage() {
    const adminClient = createAdminClient()

    const { count: memberCount } = await adminClient
        .from('members')
        .select('*', { count: 'exact', head: true })

    const today = new Date().toISOString().split('T')[0]
    const { count: activeSubCount } = await adminClient
        .from('subscriptions')
        .select('*', { count: 'exact', head: true })
        .gte('end_date', today)

    const { count: expiredSubCount } = await adminClient
        .from('subscriptions')
        .select('*', { count: 'exact', head: true })
        .lt('end_date', today)

    const { data: todaysPayments } = await adminClient
        .from('payments')
        .select('amount_paid')
        .gte('created_at', today) as any

    const { data: todaysOrders } = await adminClient
        .from('orders')
        .select('total')
        .gte('created_at', today) as any

    const paymentTotal = todaysPayments?.reduce((acc: number, curr: any) => acc + Number(curr.amount_paid), 0) || 0
    const orderTotal = todaysOrders?.reduce((acc: number, curr: any) => acc + Number(curr.total), 0) || 0

    const { data: allPayments } = await adminClient.from('payments').select('amount_paid') as any
    const { data: allOrders } = await adminClient.from('orders').select('total') as any

    const totalPayments = allPayments?.reduce((acc: number, curr: any) => acc + Number(curr.amount_paid), 0) || 0
    const totalOrders = allOrders?.reduce((acc: number, curr: any) => acc + Number(curr.total), 0) || 0

    const { data: pendingPayments } = await adminClient
        .from('payments')
        .select('remaining_balance')
        .neq('status', 'paid') as any

    const totalPending = pendingPayments?.reduce((acc: number, curr: any) => acc + Number(curr.remaining_balance || 0), 0) || 0

    const { data: recentMembers } = await adminClient
        .from('members')
        .select('id, full_name, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5) as any

    const { data: recentPayments } = await adminClient
        .from('payments')
        .select('*, members(full_name)')
        .order('created_at', { ascending: false })
        .limit(5) as any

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
        }} />
    )
}
