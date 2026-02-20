'use client'

import { useLanguage } from '@/lib/language-context'
import { formatIQD } from '@/lib/translations'
import { CircleDollarSign, TrendingUp, CreditCard, ShoppingBag, AlertTriangle, Calendar } from 'lucide-react'

type FinanceData = {
    totalRevenue: number
    totalPaymentRevenue: number
    totalOrderRevenue: number
    todayRevenue: number
    totalPending: number
    overdueCount: number
    recentPayments: any[]
    recentOrders: any[]
}

export function FinanceClient({ data }: { data: FinanceData }) {
    const { t, locale } = useLanguage()
    const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US'

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">{t('finance.title')}</h1>
                <p className="text-sm text-zinc-400 mt-1">{t('finance.subtitle')}</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <StatCard icon={CircleDollarSign} label={t('finance.totalRevenue')} value={formatIQD(data.totalRevenue, locale)} color="green" />
                <StatCard icon={CreditCard} label={t('finance.subscriptionRevenue')} value={formatIQD(data.totalPaymentRevenue, locale)} color="blue" />
                <StatCard icon={ShoppingBag} label={t('finance.storeRevenue')} value={formatIQD(data.totalOrderRevenue, locale)} color="brand" />
                <StatCard icon={Calendar} label={t('finance.todayRevenue')} value={formatIQD(data.todayRevenue, locale)} color="brand" />
                <StatCard icon={AlertTriangle} label={`${t('finance.pendingAmounts')} (${data.overdueCount})`} value={formatIQD(data.totalPending, locale)} color="yellow" highlight />
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Recent Payments */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <h2 className="mb-4 text-lg font-bold text-white flex items-center gap-2">
                        <CreditCard className="h-5 w-5 text-zinc-400" />
                        {t('finance.subscriptionPayments')}
                    </h2>
                    <div className="space-y-3">
                        {data.recentPayments.map((payment: any) => (
                            <div key={payment.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                                <div>
                                    <p className="font-medium text-white text-sm">{payment.members?.full_name || t('finance.unknownMember')}</p>
                                    <p className="text-xs text-zinc-500">{new Date(payment.created_at).toLocaleDateString(dateLocale)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-mono text-green-400 text-sm">+{formatIQD(Number(payment.amount_paid), locale)}</p>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-[10px] uppercase font-bold ${payment.status === 'paid' ? 'text-green-500' :
                                            payment.status === 'partial' ? 'text-yellow-500' : 'text-orange-500'
                                            }`}>{t(`status.${payment.status}`)}</span>
                                        {payment.status !== 'paid' && (
                                            <span className="text-[10px] text-zinc-500">
                                                ({t('profile.remaining')}: {formatIQD(Number(payment.total_amount) - Number(payment.amount_paid), locale)})
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {data.recentPayments.length === 0 && (
                            <p className="text-sm text-zinc-500 text-center py-4">{t('finance.noPayments')}</p>
                        )}
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <h2 className="mb-4 text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-zinc-400" />
                        {t('finance.storeOrders')}
                    </h2>
                    <div className="space-y-3">
                        {data.recentOrders.map((order: any) => (
                            <div key={order.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                                <div>
                                    <p className="font-medium text-white text-sm">{t('finance.orderId')} #{order.id}</p>
                                    <p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleDateString(dateLocale)}</p>
                                </div>
                                <p className="font-mono text-brand-400">+{formatIQD(Number(order.total), locale)}</p>
                            </div>
                        ))}
                        {data.recentOrders.length === 0 && (
                            <p className="text-sm text-zinc-500 text-center py-4">{t('finance.noOrders')}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function StatCard({ icon: Icon, label, value, color, highlight }: { icon: any; label: string; value: string; color: string; highlight?: boolean }) {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        brand: 'bg-brand-500/10 text-brand-500',
        yellow: 'bg-yellow-500/10 text-yellow-500',
    }

    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
            <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${colorClasses[color]}`}>
                    <Icon className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-zinc-400">{label}</p>
                    <h2 className={`text-2xl font-bold ${highlight ? 'text-yellow-500' : 'text-white'}`}>{value}</h2>
                </div>
            </div>
        </div>
    )
}
