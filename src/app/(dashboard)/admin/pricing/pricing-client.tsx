'use client'

import { useLanguage } from '@/lib/language-context'
import { Save } from 'lucide-react'
import { updateDefaultPrice } from './actions'

export function PricingClient({ prices }: { prices: any[] }) {
    const { t, locale } = useLanguage()
    const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US'

    const categoryKeys: Record<string, string> = {
        iron: 'sub.iron',
        cardio: 'sub.cardio',
        all_access: 'sub.allAccess',
    }

    const categoryIcons: Record<string, string> = {
        iron: '🏋️',
        cardio: '🏃',
        all_access: '⭐',
    }

    const typeKeys: Record<string, string> = {
        daily: 'sub.daily',
        weekly: 'sub.weekly',
        monthly: 'sub.monthly',
        yearly: 'sub.yearly',
    }

    // Group by category
    const grouped: Record<string, any[]> = {}
    prices.forEach((p: any) => {
        if (!grouped[p.category]) grouped[p.category] = []
        grouped[p.category].push(p)
    })

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">{t('admin.pricing.title')}</h1>
                <p className="text-sm text-zinc-400 mt-1">{t('admin.pricing.subtitle')}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(grouped).map(([category, plans]) => (
                    <div key={category} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                        <h2 className="text-lg font-bold text-white mb-4">
                            {categoryIcons[category] || ''} {t(categoryKeys[category] || category)}
                        </h2>
                        <div className="space-y-3">
                            {plans.map((plan: any) => (
                                <form key={plan.id} action={async (formData) => {
                                    await updateDefaultPrice(formData)
                                }} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                                    <input type="hidden" name="priceId" value={plan.id} />
                                    <div>
                                        <p className="text-sm font-medium text-white">{t(typeKeys[plan.type] || plan.type)}</p>
                                        <p className="text-xs text-zinc-500">
                                            {t('admin.pricing.lastUpdated')}: {new Date(plan.updated_at).toLocaleDateString(dateLocale)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="relative">
                                            <span className="absolute left-2 top-1.5 text-[10px] font-bold text-zinc-500">IQD</span>
                                            <input name="newPrice" type="number" step="1" defaultValue={plan.price} className="w-28 rounded border border-zinc-700 bg-zinc-900 pl-9 pr-2 py-1 text-sm text-white font-mono" />
                                        </div>
                                        <button type="submit" className="p-1.5 rounded bg-brand-500/10 text-brand-500 hover:bg-brand-500/20 transition-colors" title={t('common.save')}>
                                            <Save className="h-3 w-3" />
                                        </button>
                                    </div>
                                </form>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {prices.length === 0 && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                    <p className="text-zinc-500">{t('admin.pricing.noPrices')}</p>
                </div>
            )}
        </div>
    )
}
