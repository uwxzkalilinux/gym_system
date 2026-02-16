'use client'

import { useLanguage } from '@/lib/language-context'
import { Search, User, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { deleteMember } from './actions'

export function MembersClient({ members, query }: { members: any[]; query: string }) {
    const { t } = useLanguage()

    return (
        <div className="lg:col-span-2 space-y-6">
            {/* Search Bar */}
            <form className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                    name="q"
                    defaultValue={query}
                    placeholder={t('members.searchPlaceholder')}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 pl-10 pr-4 py-2.5 text-white placeholder:text-zinc-500 focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
            </form>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden backdrop-blur">
                {members.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                        <User className="h-12 w-12 opacity-20 mb-4" />
                        <p>{t('members.noMembers')}</p>
                    </div>
                ) : (
                    <div className="divide-y divide-zinc-800/50">
                        {members.map((member: any) => (
                            <div key={member.id} className="flex items-center justify-between p-4 hover:bg-zinc-800/50 transition-colors group">
                                <Link
                                    href={`/members/${member.id}`}
                                    className="flex items-center gap-4 flex-1"
                                >
                                    <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-400 group-hover:bg-brand-500/10 group-hover:text-brand-500 bg-cover bg-center" style={{ backgroundImage: member.photo_url ? `url(${member.photo_url})` : undefined }}>
                                        {!member.photo_url && member.full_name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium text-white group-hover:text-brand-400 transition-colors">{member.full_name}</p>
                                        <p className="text-xs text-zinc-500">{member.phone}</p>
                                    </div>
                                </Link>
                                <div className="flex items-center gap-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${member.status === 'active' ? 'bg-green-500/10 text-green-500' :
                                        member.status === 'banned' ? 'bg-red-500/10 text-red-500' : 'bg-zinc-500/10 text-zinc-500'
                                        }`}>
                                        {t(`status.${member.status}`)}
                                    </span>
                                    <form action={deleteMember}>
                                        <input type="hidden" name="memberId" value={member.id} />
                                        <button
                                            type="submit"
                                            className="p-2 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                            title={t('members.deleteMember')}
                                            onClick={(e) => {
                                                if (!confirm(`${t('members.confirmDelete')} ${member.full_name}؟`)) {
                                                    e.preventDefault()
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
