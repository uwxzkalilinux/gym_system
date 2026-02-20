import { createAdminClient } from '@/lib/supabase-admin'
import { notFound } from 'next/navigation'
import { User, Phone, Calendar, CreditCard, ArrowLeft, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { RecordPaymentForm, EditPriceForm } from './client-components'

export default async function MemberDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const adminClient = createAdminClient()

    // Parallel fetching for performance
    const [
        { data: member },
        { data: subscriptions },
        { data: payments },
    ] = await Promise.all([
        adminClient.from('members').select('*').eq('id', id).single() as any,
        adminClient.from('subscriptions').select('*').eq('member_id', id).order('created_at', { ascending: false }) as any,
        adminClient.from('payments').select('*').eq('member_id', id).order('created_at', { ascending: false }) as any,
    ])

    if (!member) notFound()

    const today = new Date().toISOString().split('T')[0]

    // Has the member any active subscription?
    const hasActiveSubscription = subscriptions?.some((s: any) => s.end_date >= today)
    const allExpired = subscriptions && subscriptions.length > 0 && !hasActiveSubscription

    const categoryLabels: Record<string, string> = {
        iron: '🏋️ حديد',
        cardio: '🏃 كارديو',
        all_access: '⭐ شامل',
    }

    const typeLabels: Record<string, string> = {
        daily: 'يومي',
        weekly: 'أسبوعي',
        monthly: 'شهري',
        yearly: 'سنوي',
    }

    function formatIQD(amount: number) {
        return `${Math.round(amount).toLocaleString('en-US')} د.ع`
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/members" className="rounded-full bg-zinc-800 p-2 hover:bg-zinc-700 hover:text-white transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-2xl font-bold text-white">بطاقة العضو</h1>
                {allExpired && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/20">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        منتهي الاشتراك
                    </span>
                )}
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                        <div className="flex flex-col items-center">
                            <div
                                className={`h-24 w-24 rounded-full flex items-center justify-center text-3xl font-bold mb-4 bg-cover bg-center ${allExpired ? 'bg-red-900/30 text-red-400 ring-2 ring-red-500/30' : 'bg-zinc-800 text-zinc-500'}`}
                                style={{ backgroundImage: member.photo_url ? `url(${member.photo_url})` : undefined }}
                            >
                                {!member.photo_url && member.full_name.charAt(0)}
                            </div>
                            <h2 className="text-xl font-bold text-white">{member.full_name}</h2>
                            <span className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${member.status === 'active' ? 'bg-green-500/10 text-green-500' :
                                member.status === 'banned' ? 'bg-red-500/10 text-red-500' : 'bg-zinc-500/10 text-zinc-500'
                                }`}>
                                {member.status === 'active' ? 'نشط' : member.status === 'banned' ? 'محظور' : 'غير نشط'}
                            </span>
                            {allExpired && (
                                <span className="mt-2 px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                                    منتهي الاشتراك
                                </span>
                            )}
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="flex items-center gap-3 text-sm text-zinc-400">
                                <Phone className="h-4 w-4" />
                                <span>{member.phone}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-zinc-400">
                                <Calendar className="h-4 w-4" />
                                <span>انضم {new Date(member.created_at).toLocaleDateString('ar-EG')}</span>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-sm font-medium text-white mb-2">ملاحظات</h3>
                            <p className="text-sm text-zinc-500">{member.notes || 'لا توجد ملاحظات'}</p>
                        </div>
                    </div>
                </div>

                {/* Subscriptions & Payments */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Subscriptions */}
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-white">الاشتراكات</h2>
                        </div>

                        {!subscriptions || subscriptions.length === 0 ? (
                            <p className="text-sm text-zinc-500">لا توجد اشتراكات</p>
                        ) : (
                            <div className="space-y-3">
                                {subscriptions.map((sub: any) => {
                                    const isActive = sub.end_date >= today
                                    return (
                                        <div key={sub.id} className={`flex items-center justify-between rounded-lg border p-4 ${isActive ? 'border-zinc-800 bg-zinc-950/50' : 'border-red-500/20 bg-red-950/20'}`}>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-medium text-white">
                                                        {categoryLabels[sub.category] || sub.category} — {typeLabels[sub.type] || sub.type}
                                                    </p>
                                                    {isActive ? (
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                    ) : (
                                                        <XCircle className="h-4 w-4 text-red-500" />
                                                    )}
                                                    {!isActive && (
                                                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">منتهي</span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-zinc-500">
                                                    {new Date(sub.start_date).toLocaleDateString('ar-EG')} → {new Date(sub.end_date).toLocaleDateString('ar-EG')}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-mono text-sm text-zinc-300">{formatIQD(sub.price)}</p>
                                                <EditPriceForm
                                                    subscriptionId={sub.id}
                                                    memberId={member.id}
                                                    currentPrice={sub.price}
                                                />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Payments */}
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-white">سجل الدفعات</h2>
                        </div>

                        {!payments || payments.length === 0 ? (
                            <p className="text-sm text-zinc-500">لا توجد دفعات مسجلة</p>
                        ) : (
                            <div className="space-y-3">
                                {payments.map((payment: any) => {
                                    const remaining = Number(payment.total_amount) - Number(payment.amount_paid)
                                    return (
                                        <div key={payment.id} className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                                                        <CreditCard className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-white">دفعة #{payment.id}</p>
                                                        <p className="text-xs text-zinc-500">
                                                            {new Date(payment.created_at).toLocaleDateString('ar-EG')} — {new Date(payment.created_at).toLocaleTimeString('ar-EG')}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-mono text-sm text-white">
                                                        {formatIQD(Number(payment.amount_paid))} / {formatIQD(Number(payment.total_amount))}
                                                    </p>
                                                    <span className={`text-[10px] uppercase font-bold ${payment.status === 'paid' ? 'text-green-500' :
                                                        payment.status === 'partial' ? 'text-yellow-500' :
                                                            payment.status === 'pending' ? 'text-orange-500' :
                                                                'text-red-500'
                                                        }`}>
                                                        {payment.status === 'paid' ? 'مدفوع' :
                                                            payment.status === 'partial' ? 'جزئي' :
                                                                payment.status === 'pending' ? 'معلق' : 'متأخر'}
                                                    </span>
                                                </div>
                                            </div>
                                            {payment.status !== 'paid' && remaining > 0 && (
                                                <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between">
                                                    <p className="text-xs text-zinc-500">المتبقي: <span className="text-yellow-500 font-mono">{formatIQD(remaining)}</span></p>
                                                    <RecordPaymentForm
                                                        memberId={member.id}
                                                        paymentId={payment.id}
                                                        remaining={remaining}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
