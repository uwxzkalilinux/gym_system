'use client'

import { useLanguage } from '@/lib/language-context'
import { createUser, deleteUser } from './actions'
import { UserPlus, Shield, ShieldAlert, ShieldCheck, User, Trash2 } from 'lucide-react'

export function AdminUsersClient({ users }: { users: any[] }) {
    const { t } = useLanguage()

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">{t('admin.users.title')}</h1>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* CREATE USER FORM */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500">
                            <UserPlus className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">{t('admin.users.addEmployee')}</h2>
                            <p className="text-sm text-zinc-400">{t('admin.users.createAccount')}</p>
                        </div>
                    </div>

                    <form action={async (formData) => {
                        await createUser(formData)
                    }} className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">{t('admin.users.fullName')}</label>
                                <input name="fullName" type="text" required placeholder={t('admin.users.fullName')} className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">{t('admin.users.role')}</label>
                                <select name="role" required className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500">
                                    <option value="sales_agent">{t('admin.users.salesAgent')}</option>
                                    <option value="subscription_manager">{t('admin.users.subManager')}</option>
                                    <option value="admin">{t('admin.users.admin')}</option>
                                    <option value="super_admin">{t('admin.users.superAdmin')}</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-300">{t('admin.users.email')}</label>
                            <input name="email" type="email" required placeholder="staff@gym.local" className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-300">{t('admin.users.password')}</label>
                            <input name="password" type="text" required defaultValue="GymStaff123!" className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                        </div>
                        <button type="submit" className="mt-4 w-full rounded-md bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-zinc-200">
                            {t('admin.users.createButton')}
                        </button>
                    </form>
                </div>

                {/* USER LIST */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-white">{t('admin.users.staffDirectory')}</h2>
                        <p className="text-sm text-zinc-400">{t('admin.users.manageAccounts')} ({users.length} {t('common.users')})</p>
                    </div>
                    <div className="space-y-3">
                        {users.map((u: any) => (
                            <div key={u.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-400">
                                        {u.full_name?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{u.full_name}</p>
                                        <div className="flex items-center gap-1.5">
                                            {getRoleIcon(u.role)}
                                            <p className="text-xs text-zinc-500 capitalize">{u.role?.replace('_', ' ')}</p>
                                        </div>
                                    </div>
                                </div>
                                <form action={async (formData) => {
                                    await deleteUser(formData)
                                }}>
                                    <input type="hidden" name="userId" value={u.id} />
                                    <button type="submit" className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title={t('admin.users.deleteUser')}>
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </form>
                            </div>
                        ))}
                        {users.length === 0 && (
                            <p className="text-sm text-zinc-500">{t('admin.users.noUsers')}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function getRoleIcon(role: string) {
    switch (role) {
        case 'super_admin': return <ShieldAlert className="h-3 w-3 text-red-500" />
        case 'admin': return <ShieldCheck className="h-3 w-3 text-orange-500" />
        case 'subscription_manager': return <Shield className="h-3 w-3 text-blue-500" />
        default: return <User className="h-3 w-3 text-zinc-500" />
    }
}
