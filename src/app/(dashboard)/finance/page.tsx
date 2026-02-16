import { createAdminClient } from '@/lib/supabase-admin'
import { FinanceClient } from './finance-client'

export default async function FinancePage() {
    const adminClient = createAdminClient()

    const { data: allPayments } = await adminClient.from('payments').select('amount_paid') as any
    const totalPaymentRevenue = allPayments?.reduce((acc: number, curr: any) => acc + Number(curr.amount_paid), 0) || 0

    const { data: allOrders } = await adminClient.from('orders').select('total') as any
    const totalOrderRevenue = allOrders?.reduce((acc: number, curr: any) => acc + Number(curr.total), 0) || 0

    const { data: pendingPayments } = await adminClient
        .from('payments')
        .select('remaining_balance, total_amount, amount_paid, status')
        .neq('status', 'paid') as any

    const totalPending = pendingPayments?.reduce((acc: number, curr: any) => acc + Number(curr.remaining_balance || 0), 0) || 0

    const today = new Date().toISOString().split('T')[0]
    const { data: todaysPayments } = await adminClient.from('payments').select('amount_paid').gte('created_at', today) as any
    const { data: todaysOrders } = await adminClient.from('orders').select('total').gte('created_at', today) as any

    const todayPaymentTotal = todaysPayments?.reduce((acc: number, curr: any) => acc + Number(curr.amount_paid), 0) || 0
    const todayOrderTotal = todaysOrders?.reduce((acc: number, curr: any) => acc + Number(curr.total), 0) || 0

    const { data: recentPayments } = await adminClient
        .from('payments')
        .select('*, members(full_name)')
        .order('created_at', { ascending: false })
        .limit(15) as any

    const { data: recentOrders } = await adminClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(15) as any

    return (
        <FinanceClient data={{
            totalRevenue: totalPaymentRevenue + totalOrderRevenue,
            totalPaymentRevenue,
            totalOrderRevenue,
            todayRevenue: todayPaymentTotal + todayOrderTotal,
            totalPending,
            overdueCount: pendingPayments?.length || 0,
            recentPayments: recentPayments || [],
            recentOrders: recentOrders || [],
        }} />
    )
}
