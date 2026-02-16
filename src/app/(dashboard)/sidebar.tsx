'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import { logout } from '@/app/auth/actions'
import {
    LayoutDashboard,
    Users,
    CreditCard,
    ShoppingBag,
    Settings,
    LogOut,
    Dumbbell,
    DollarSign,
    Globe,
} from 'lucide-react'

export function Sidebar({ profile, role }: { profile: any; role: string }) {
    const { t, locale, setLocale, dir } = useLanguage()

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-zinc-800 bg-zinc-900/50 backdrop-blur-xl" style={{ direction: 'ltr' }}>
            <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-6">
                <div className="flex items-center">
                    <Dumbbell className="mr-2 h-6 w-6 text-brand-500" />
                    <span className="text-lg font-bold tracking-tight">{t('app.name')}</span>
                </div>
            </div>

            <nav className="space-y-1 p-4">
                <NavLink href="/" icon={LayoutDashboard}>{t('nav.dashboard')}</NavLink>

                {(role === 'super_admin' || role === 'admin' || role === 'subscription_manager') && (
                    <NavLink href="/members" icon={Users}>{t('nav.members')}</NavLink>
                )}

                {(role === 'super_admin' || role === 'admin') && (
                    <NavLink href="/finance" icon={CreditCard}>{t('nav.finance')}</NavLink>
                )}

                <NavLink href="/store" icon={ShoppingBag}>{t('nav.store')}</NavLink>

                {(role === 'super_admin') && (
                    <NavLink href="/admin/users" icon={Settings}>{t('nav.adminSettings')}</NavLink>
                )}

                {(role === 'super_admin' || role === 'admin') && (
                    <NavLink href="/admin/pricing" icon={DollarSign}>{t('nav.pricing')}</NavLink>
                )}
            </nav>

            <div className="absolute bottom-4 left-0 w-full px-4">
                {/* Language Toggle */}
                <button
                    onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
                >
                    <Globe className="h-4 w-4" />
                    {locale === 'ar' ? 'English' : 'العربية'}
                </button>

                <div className="mb-4 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
                    <div className="h-8 w-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold">
                        {profile?.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="overflow-hidden">
                        <p className="truncate text-sm font-medium">{profile?.full_name}</p>
                        <p className="truncate text-xs text-zinc-500 capitalize">{role.replace('_', ' ')}</p>
                    </div>
                </div>
                <form action={logout}>
                    <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white">
                        <LogOut className="h-4 w-4" />
                        {t('app.signOut')}
                    </button>
                </form>
            </div>
        </aside>
    )
}

function NavLink({ href, icon: Icon, children }: { href: string; icon: any; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
        >
            <Icon className="h-4 w-4" />
            {children}
        </Link>
    )
}
