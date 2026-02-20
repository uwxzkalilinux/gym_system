'use client'

import { useLanguage } from '@/lib/language-context'
import { formatIQD } from '@/lib/translations'
import Link from 'next/link'
import { useState } from 'react'
import { Users, CreditCard, CircleDollarSign, ShoppingBag, TrendingUp, AlertTriangle, Bell, X } from 'lucide-react'

type DashboardData = {
    memberCount: number
    activeSubCount: number
    expiredSubCount: number
    dailyRevenue: number
    totalRevenue: number
    totalPending: number
    recentMembers: any[]
    recentPayments: any[]
    newlyExpiredSubs: any[]
}

export function DashboardClient({ data }: { data: DashboardData }) {
    const { t, locale } = useLanguage()
    const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US'
    const [showExpiredBanner, setShowExpiredBanner] = useState(data.newlyExpiredSubs.length > 0)

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">{t('dashboard.title')}</h1>

            {/* Expired Subscriptions Notification Banner */}
            {showExpiredBanner && data.newlyExpiredSubs.length > 0 && (
                <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-4 animate-in slide-in-from-top-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400 shrink-0 mt-0.5">
                                <Bell className="h-4 w-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-orange-300">
                                    {t('dashboard.expiredAlert')} ({data.newlyExpiredSubs.length})
                                </h3>
                                <p className="text-xs text-orange-400/70 mb-2">{t('dashboard.expiredAlertDesc')}</p>
                                <div className="flex flex-wrap gap-2">
                                    {data.newlyExpiredSubs.map((sub: any) => (
                                        <Link
                                            key={sub.id}
                                            href={`/members/${sub.member_id}`}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-medium hover:bg-orange-500/30 transition-colors border border-orange-500/20"
                                        >
                                            <span>{sub.members?.full_name || '—'}</span>
                                            <span className="text-orange-400/60">·</span>
                                            <span>{new Date(sub.end_date).toLocaleDateString(dateLocale)}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowExpiredBanner(false)}
                            className="text-orange-400/60 hover:text-orange-300 shrink-0 p-1 rounded-md hover:bg-orange-500/10 transition-colors"
                            title={t('dashboard.dismiss')}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <StatCard icon={Users} label={t('dashboard.totalMembers')} value={`${data.memberCount}`} color="blue" />
                <StatCard icon={CreditCard} label={t('dashboard.activeSubs')} value={`${data.activeSubCount}`} color="green" />
                <StatCard icon={AlertTriangle} label={t('dashboard.expiredSubs')} value={`${data.expiredSubCount}`} color="red" />
                <StatCard icon={CircleDollarSign} label={t('dashboard.todayRevenue')} value={formatIQD(data.dailyRevenue, locale)} color="brand" />
                <StatCard icon={TrendingUp} label={t('dashboard.totalRevenue')} value={formatIQD(data.totalRevenue, locale)} color="green" />
                <StatCard icon={ShoppingBag} label={t('dashboard.pendingAmounts')} value={formatIQD(data.totalPending, locale)} color="yellow" />
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Recent Members */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <Users className="h-5 w-5 text-zinc-400" />
                            {t('dashboard.recentMembers')}
                        </h2>
                        <Link href="/members" className="text-xs text-brand-500 hover:underline">{t('dashboard.viewAll')}</Link>
                    </div>
                    <div className="space-y-3">
                        {data.recentMembers.map((m: any) => (
                            <Link key={m.id} href={`/members/${m.id}`} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3 hover:bg-zinc-800/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                                        {m.full_name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{m.full_name}</p>
                                        <p className="text-xs text-zinc-500">{new Date(m.created_at).toLocaleDateString(dateLocale)}</p>
                                    </div>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.status === 'active' ? 'bg-green-500/10 text-green-500' :
                                    m.status === 'banned' ? 'bg-red-500/10 text-red-500' : 'bg-zinc-500/10 text-zinc-500'
                                    }`}>{t(`status.${m.status}`)}</span>
                            </Link>
                        ))}
                        {data.recentMembers.length === 0 && (
                            <p className="text-sm text-zinc-500 text-center py-4">{t('dashboard.noMembers')}</p>
                        )}
                    </div>
                </div>

                {/* Recent Payments */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <CreditCard className="h-5 w-5 text-zinc-400" />
                            {t('dashboard.recentPayments')}
                        </h2>
                        <Link href="/finance" className="text-xs text-brand-500 hover:underline">{t('dashboard.viewAll')}</Link>
                    </div>
                    <div className="space-y-3">
                        {data.recentPayments.map((p: any) => (
                            <div key={p.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                                <div>
                                    <p className="text-sm font-medium text-white">{p.members?.full_name || t('finance.unknownMember')}</p>
                                    <p className="text-xs text-zinc-500">{new Date(p.created_at).toLocaleDateString(dateLocale)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-mono text-sm text-green-400">+{formatIQD(Number(p.amount_paid), locale)}</p>
                                    <span className={`text-[10px] uppercase font-bold ${p.status === 'paid' ? 'text-green-500' :
                                        p.status === 'partial' ? 'text-yellow-500' : 'text-orange-500'
                                        }`}>{t(`status.${p.status}`)}</span>
                                </div>
                            </div>
                        ))}
                        {data.recentPayments.length === 0 && (
                            <p className="text-sm text-zinc-500 text-center py-4">{t('dashboard.noPayments')}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-8 text-center">
                <h2 className="text-lg font-semibold text-white">{t('dashboard.quickActions')}</h2>
                <p className="text-zinc-500 mb-6">{t('dashboard.commonTasks')}</p>
                <div className="flex flex-wrap justify-center gap-4">
                    <Link href="/members" className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition-colors">{t('dashboard.addMember')}</Link>
                    <Link href="/store" className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition-colors">{t('dashboard.newOrder')}</Link>
                    <Link href="/finance" className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition-colors">{t('dashboard.finance')}</Link>
                </div>
            </div>
        </div>
    )
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        red: 'bg-red-500/10 text-red-500',
        brand: 'bg-brand-500/10 text-brand-500',
        yellow: 'bg-yellow-500/10 text-yellow-500',
    }

    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-xs font-medium text-zinc-400">{label}</p>
                    <p className="text-lg font-bold text-white">{value}</p>
                </div>
            </div>
        </div>
    )
}
