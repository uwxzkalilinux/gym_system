'use client'

import { useState } from 'react'
import { recordPayment, updateSubscriptionPrice } from './actions'
import { DollarSign, Edit3 } from 'lucide-react'

export function RecordPaymentForm({ memberId, paymentId, remaining }: {
    memberId: number
    paymentId: number
    remaining: number
}) {
    const [open, setOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(formData: FormData) {
        try {
            setSubmitting(true)
            const result = await recordPayment(null, formData)
            if (result.success) {
                setOpen(false)
                alert('تم تسجيل الدفعة بنجاح! (Payment Recorded!)')
            } else {
                alert('خطأ: ' + result.error)
            }
        } catch (e) {
            alert('Error: ' + (e as Error).message)
        } finally {
            setSubmitting(false)
        }
    }

    if (!open) {
        return (
            <button
                onClick={() => setOpen(true)}
                className="flex items-center gap-1 text-xs bg-green-500/10 text-green-500 px-3 py-1.5 rounded-md hover:bg-green-500/20 transition-colors"
            >
                <DollarSign className="h-3 w-3" />
                دفع (Pay)
            </button>
        )
    }

    return (
        <form action={handleSubmit} className="flex items-center gap-2 animate-in slide-in-from-right">
            <input type="hidden" name="memberId" value={memberId} />
            <input type="hidden" name="paymentId" value={paymentId} />
            <input
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                max={remaining}
                defaultValue={remaining}
                required
                className="w-24 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-white"
            />
            <button
                type="submit"
                disabled={submitting}
                className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
            >
                {submitting ? '...' : 'تأكيد'}
            </button>
            <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-zinc-500 hover:text-white"
            >
                ✕
            </button>
        </form>
    )
}

export function EditPriceForm({ subscriptionId, memberId, currentPrice }: {
    subscriptionId: number
    memberId: number
    currentPrice: number
}) {
    const [editing, setEditing] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(formData: FormData) {
        try {
            setSubmitting(true)
            const result = await updateSubscriptionPrice(null, formData)
            if (result.success) {
                setEditing(false)
                alert('تم تحديث السعر! (Price Updated!)')
            } else {
                alert('خطأ: ' + result.error)
            }
        } catch (e) {
            alert('Error: ' + (e as Error).message)
        } finally {
            setSubmitting(false)
        }
    }

    if (!editing) {
        return (
            <button
                onClick={() => setEditing(true)}
                className="text-zinc-500 hover:text-brand-400 transition-colors"
                title="Edit Price"
            >
                <Edit3 className="h-3 w-3" />
            </button>
        )
    }

    return (
        <form action={handleSubmit} className="flex items-center gap-1">
            <input type="hidden" name="subscriptionId" value={subscriptionId} />
            <input type="hidden" name="memberId" value={memberId} />
            <input
                name="newPrice"
                type="number"
                step="0.01"
                defaultValue={currentPrice}
                required
                className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-xs text-white"
            />
            <button type="submit" disabled={submitting} className="text-xs text-green-500 hover:text-green-400">✓</button>
            <button type="button" onClick={() => setEditing(false)} className="text-xs text-zinc-500 hover:text-white">✕</button>
        </form>
    )
}
