'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useCartStore } from './cart'
import { processOrder, addProduct, updateProduct, deleteProduct, fetchMembers } from './actions'
import { Search, ShoppingCart, Plus, Minus, Trash2, User, Loader2, PackagePlus, Users, Edit, X } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

export default function StorePage() {
    const [products, setProducts] = useState<any[]>([])
    const [members, setMembers] = useState<any[]>([])
    const [search, setSearch] = useState('')
    const [memberSearch, setMemberSearch] = useState('')
    const [selectedMember, setSelectedMember] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState(false)

    // Product Management State
    const [showProductForm, setShowProductForm] = useState(false)
    const [editingProduct, setEditingProduct] = useState<any>(null)

    const [showMemberList, setShowMemberList] = useState(false)

    const cart = useCartStore()
    const supabase = createClient()
    const { t, locale } = useLanguage()

    function fmt(n: number) {
        return locale === 'ar'
            ? `${Math.round(n).toLocaleString('en-US')} د.ع`
            : `IQD ${Math.round(n).toLocaleString('en-US')}`
    }

    useEffect(() => {
        async function fetchData() {
            const { data: p } = await supabase.from('products').select('*').eq('active', true).order('name', { ascending: true })
            setProducts(p || [])
            setLoading(false)
        }
        fetchData()
    }, [])

    useEffect(() => {
        async function loadMembers() {
            const result = await fetchMembers()
            setMembers(result.members)
        }
        loadMembers()
    }, [])

    const filteredMembers = members.filter(m =>
        m.full_name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.phone?.includes(memberSearch)
    )

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

    async function handleCheckout() {
        if (cart.items.length === 0) return
        setProcessing(true)

        const result = await processOrder({
            memberId: selectedMember?.id || null,
            items: cart.items,
            total: cart.total()
        })

        if (result.success) {
            cart.clearCart()
            setSelectedMember(null)
            alert(t('store.orderSuccess'))
        } else {
            alert(t('common.error') + ': ' + result.error)
        }
        setProcessing(false)
    }

    async function handleDeleteProduct(id: number) {
        if (!confirm(t('store.confirmDelete'))) return

        const res = await deleteProduct(new FormData() as any || { get: () => id } as any)
        // Hack: deleteProduct expects FormData but we can just pass a mock or call it properly.
        // Actually, let's call it properly with FormData.

        const formData = new FormData()
        formData.append('id', id.toString())

        const result = await deleteProduct(formData)
        if (result.success) {
            setProducts(products.filter(p => p.id !== id))
        } else {
            alert(result.error)
        }
    }

    function openEdit(product: any) {
        setEditingProduct(product)
        setShowProductForm(true)
    }

    function openAdd() {
        setEditingProduct(null)
        setShowProductForm(true)
    }

    return (
        <div className="flex h-[calc(100vh-100px)] gap-6">
            {/* LEFT: PRODUCTS */}
            <div className="flex-1 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white">{t('store.title')}</h1>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={openAdd}
                            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                            title={t('store.addProduct')}
                        >
                            <PackagePlus className="h-5 w-5" />
                        </button>
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                            <input
                                placeholder={t('store.searchProducts')}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-full border border-zinc-800 bg-zinc-900 px-10 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                        </div>
                    </div>
                </div>

                {/* ADD/EDIT PRODUCT FORM */}
                {showProductForm && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur mb-4 animate-in slide-in-from-top-4 relative">
                        <button
                            onClick={() => setShowProductForm(false)}
                            className="absolute top-4 right-4 text-zinc-500 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <h3 className="text-lg font-bold text-white mb-4">
                            {editingProduct ? t('store.editProduct') : t('store.addProduct')}
                        </h3>
                        <form action={async (formData) => {
                            let res;
                            if (editingProduct) {
                                formData.append('id', editingProduct.id)
                                res = await updateProduct(formData)
                            } else {
                                res = await addProduct(formData)
                            }

                            if (res?.error) alert(res.error)
                            else {
                                setShowProductForm(false)
                                setEditingProduct(null)
                                window.location.reload() // Reload to fetch fresh data
                            }
                        }} className="grid gap-4 md:grid-cols-5 items-end">
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-xs font-medium text-zinc-400">{t('store.productName')}</label>
                                <input
                                    name="name"
                                    required
                                    defaultValue={editingProduct?.name}
                                    placeholder="e.g. Whey Protein"
                                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">{t('store.category')}</label>
                                <select
                                    name="category"
                                    defaultValue={editingProduct?.category || 'Supplements'}
                                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                                >
                                    <option value="Supplements">{t('store.supplements')}</option>
                                    <option value="Gear">{t('store.gear')}</option>
                                    <option value="Snacks">{t('store.snacks')}</option>
                                    <option value="Drinks">{t('store.drinks')}</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">{t('members.price')}</label>
                                <input
                                    name="price"
                                    type="number"
                                    step="0.01"
                                    required
                                    defaultValue={editingProduct?.price}
                                    placeholder="0.00"
                                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">{t('store.stockCount')}</label>
                                <input
                                    name="stock"
                                    type="number"
                                    required
                                    defaultValue={editingProduct?.stock}
                                    placeholder="0"
                                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                                />
                            </div>
                            <div className="md:col-span-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowProductForm(false)}
                                    className="px-4 py-2 text-zinc-400 text-sm hover:text-white"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button type="submit" className="px-4 py-2 bg-white text-black text-sm font-bold rounded-md hover:bg-zinc-200">
                                    {editingProduct ? t('store.updateProduct') : t('store.saveProduct')}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto pr-2">
                    {loading ? (
                        <div className="flex h-full items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {filteredProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-all hover:border-brand-500/50 hover:bg-zinc-800"
                                >
                                    {/* Edit/Delete Actions Overlay */}
                                    <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); openEdit(product) }}
                                            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700"
                                            title={t('common.edit')}
                                        >
                                            <Edit className="h-3 w-3" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteProduct(product.id) }}
                                            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                                            title={t('common.delete')}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>

                                    <div
                                        onClick={() => cart.addItem(product)}
                                        className="cursor-pointer"
                                    >
                                        <div className="h-32 w-full rounded-lg bg-zinc-800 mb-4 flex items-center justify-center text-zinc-600">
                                            <ShoppingBagIcon />
                                        </div>
                                        <h3 className="font-semibold text-white group-hover:text-brand-400 truncate">{product.name}</h3>
                                        <p className="text-sm text-zinc-400">{product.category}</p>
                                        <div className="mt-2 flex items-center justify-between">
                                            <span className="font-mono text-lg font-bold text-white">{fmt(product.price)}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-zinc-500">{product.stock} {t('store.inStock')}</span>
                                                <button className="rounded-full bg-white p-1.5 text-black hover:bg-brand-400">
                                                    <Plus className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* RIGHT: CART (Unchanged) */}
            <div className="w-96 flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/80 backdrop-blur">
                <div className="border-b border-zinc-800 p-4">
                    <h2 className="flex items-center gap-2 font-bold text-white">
                        <ShoppingCart className="h-5 w-5" />
                        {t('store.currentOrder')}
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.items.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-zinc-500">
                            <p>{t('store.cartEmpty')}</p>
                        </div>
                    ) : (
                        cart.items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="font-medium text-white">{item.name}</p>
                                    <p className="text-xs text-zinc-500">{fmt(item.price)} {t('common.each')}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => cart.updateQuantity(item.id, item.quantity - 1)} className="rounded p-1 hover:bg-zinc-800 text-zinc-400">
                                        <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="w-4 text-center text-sm font-medium text-white">{item.quantity}</span>
                                    <button onClick={() => cart.addItem(item)} className="rounded p-1 hover:bg-zinc-800 text-zinc-400">
                                        <Plus className="h-3 w-3" />
                                    </button>
                                </div>
                                <button onClick={() => cart.removeItem(item.id)} className="ml-2 text-red-500 hover:text-red-400">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Checkout */}
                <div className="border-t border-zinc-800 bg-zinc-950 p-4 space-y-4">
                    {/* Customer Selection */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-medium text-zinc-400 uppercase flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t('store.customer')}
                            </label>
                            {selectedMember && (
                                <button onClick={() => setSelectedMember(null)} className="text-xs text-red-500 hover:underline">{t('store.remove')}</button>
                            )}
                        </div>

                        {!selectedMember ? (
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                                <input
                                    placeholder={t('store.searchCustomer')}
                                    value={memberSearch}
                                    onChange={(e) => { setMemberSearch(e.target.value); setShowMemberList(true) }}
                                    onFocus={() => setShowMemberList(true)}
                                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 pl-9 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                                {showMemberList && (
                                    <div className="absolute bottom-full mb-1 w-full max-h-48 overflow-y-auto rounded-md border border-zinc-800 bg-zinc-900 shadow-xl z-10">
                                        <div
                                            onClick={() => { setSelectedMember({ id: null, full_name: t('store.guest') }); setShowMemberList(false); setMemberSearch('') }}
                                            className="cursor-pointer px-3 py-2 hover:bg-zinc-800 text-sm text-yellow-400 border-b border-zinc-800"
                                        >
                                            👤 {t('store.guest')}
                                        </div>
                                        {filteredMembers.map(m => (
                                            <div
                                                key={m.id}
                                                onClick={() => { setSelectedMember(m); setShowMemberList(false); setMemberSearch('') }}
                                                className="cursor-pointer px-3 py-2 hover:bg-zinc-800 text-sm text-white flex items-center justify-between"
                                            >
                                                <span>{m.full_name}</span>
                                                <span className="text-xs text-zinc-500">{m.phone}</span>
                                            </div>
                                        ))}
                                        {filteredMembers.length === 0 && memberSearch.length > 0 && (
                                            <div className="px-3 py-2 text-sm text-zinc-500">{t('store.noResults')}</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 rounded-md bg-brand-500/10 p-2 text-brand-500 border border-brand-500/20">
                                <User className="h-4 w-4" />
                                <span className="text-sm font-medium">{selectedMember.full_name}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between text-lg font-bold text-white">
                        <span>{t('store.total')}</span>
                        <span>{fmt(cart.total())}</span>
                    </div>

                    <button
                        disabled={cart.items.length === 0 || processing}
                        onClick={handleCheckout}
                        className="w-full rounded-md bg-white py-3 font-bold text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                        {t('store.completeOrder')}
                    </button>
                </div>
            </div>
        </div>
    )
}

function ShoppingBagIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shopping-bag h-8 w-8 opacity-20"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
    )
}
