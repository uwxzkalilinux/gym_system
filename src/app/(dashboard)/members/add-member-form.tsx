'use client'

import { addMember } from './actions'
import { UserPlus, User, Phone, FileText, DollarSign } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLanguage } from '@/lib/language-context'

export default function AddMemberForm() {
    const formRef = useRef<HTMLFormElement>(null)
    const [category, setCategory] = useState('iron')
    const [planType, setPlanType] = useState('monthly')
    const [submitting, setSubmitting] = useState(false)
    const [customPrice, setCustomPrice] = useState<number | null>(null)
    const { t } = useLanguage()

    const defaultPrices: Record<string, Record<string, number>> = {
        iron: { daily: 5, weekly: 25, monthly: 80, yearly: 800 },
        cardio: { daily: 5, weekly: 25, monthly: 80, yearly: 800 },
    }

    const price = customPrice ?? (defaultPrices[category]?.[planType] || 0)

    async function handleSubmit(formData: FormData) {
        try {
            setSubmitting(true)
            const result = await addMember(null, formData)

            if (result.success) {
                formRef.current?.reset()
                setCategory('iron')
                setPlanType('monthly')
                setCustomPrice(null)
                alert(t('members.addSuccess'))
            } else {
                alert(t('common.error') + ': ' + result.error)
            }
        } catch (e) {
            console.error('Form Error:', e)
            alert(t('common.error') + ': ' + (e as Error).message)
        } finally {
            setSubmitting(false)
        }
    }

    const categoryOptions = [
        { key: 'iron', label: `🏋️ ${t('sub.iron')}` },
        { key: 'cardio', label: `🏃 ${t('sub.cardio')}` },
    ]

    const typeOptions = [
        { key: 'daily', label: t('sub.daily') },
        { key: 'weekly', label: t('sub.weekly') },
        { key: 'monthly', label: t('sub.monthly') },
        { key: 'yearly', label: t('sub.yearly') },
    ]

    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur sticky top-8">
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500">
                    <UserPlus className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-white">{t('members.newMember')}</h2>
                    <p className="text-sm text-zinc-400">{t('members.registerNew')}</p>
                </div>
            </div>

            <form ref={formRef} action={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.fullName')}</label>
                    <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                        <input
                            name="fullName"
                            type="text"
                            required
                            placeholder={t('members.fullName')}
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.phone')}</label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                        <input
                            name="phone"
                            type="tel"
                            required
                            placeholder="07XX XXX XXXX"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                {/* Subscription Category */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.plan')}</label>
                    <div className="grid grid-cols-2 gap-2">
                        {categoryOptions.map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => { setCategory(key); setCustomPrice(null) }}
                                className={`rounded-lg border p-3 text-sm font-medium transition-all ${category === key
                                    ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <input type="hidden" name="category" value={category} />
                </div>

                {/* Duration */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.duration')}</label>
                    <div className="grid grid-cols-2 gap-2">
                        {typeOptions.map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => { setPlanType(key); setCustomPrice(null) }}
                                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all ${planType === key
                                    ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <input type="hidden" name="planType" value={planType} />
                </div>

                {/* Price — fixed: only using defaultValue, no value prop */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.price')}</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                        <input
                            name="price"
                            type="number"
                            step="0.01"
                            required
                            key={`${category}-${planType}`}
                            defaultValue={price}
                            onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                {/* Initial Payment */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.initialPayment')}</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                        <input
                            name="amountPaid"
                            type="number"
                            step="0.01"
                            min="0"
                            defaultValue="0"
                            placeholder="0.00"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                    <p className="text-xs text-zinc-500">{t('members.payLater')}</p>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">{t('members.notes')}</label>
                    <div className="relative">
                        <FileText className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                        <textarea
                            name="notes"
                            rows={2}
                            placeholder={t('members.notesPlaceholder')}
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-4 w-full rounded-md bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting ? t('members.adding') : t('members.addButton')}
                </button>
            </form>
        </div>
    )
}
