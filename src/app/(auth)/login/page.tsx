'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { login, signup } from '../../auth/actions'
import { Dumbbell } from 'lucide-react'

// Separated into its own component so useSearchParams can be inside <Suspense>
function LoginAlert() {
    const searchParams = useSearchParams()
    const error = searchParams.get('error')
    const message = searchParams.get('message')

    return (
        <>
            {error && (
                <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-500 border border-red-500/20">
                    {error}
                </div>
            )}
            {message && (
                <div className="rounded-md bg-blue-500/10 p-3 text-sm text-blue-400 border border-blue-500/20">
                    {message}
                </div>
            )}
        </>
    )
}

export default function LoginPage() {
    const [mode, setMode] = useState<'login' | 'signup'>('login')

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-zinc-950 p-4 font-sans text-zinc-100">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-zinc-900/50 p-8 shadow-xl border border-zinc-800 backdrop-blur-sm">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
                        <Dumbbell className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">GYM SYSTEM</h1>
                    <p className="mt-2 text-sm text-zinc-400">
                        {mode === 'login' ? 'Sign in to manage your gym' : 'Create your admin account'}
                    </p>
                </div>

                {/* Suspense required by Next.js when using useSearchParams in static pages */}
                <Suspense fallback={null}>
                    <LoginAlert />
                </Suspense>

                <form className="space-y-6">
                    {mode === 'signup' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
                            <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="fullName">
                                Full Name
                            </label>
                            <input
                                className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="John Doe"
                                required={mode === 'signup'}
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="email">
                            Email
                        </label>
                        <input
                            className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                            id="email"
                            name="email"
                            type="email"
                            placeholder="admin@example.com"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="password">
                            Password
                        </label>
                        <input
                            className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                            id="password"
                            name="password"
                            type="password"
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-4 pt-2">
                        {mode === 'login' ? (
                            <>
                                <button
                                    formAction={login}
                                    className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2"
                                >
                                    Sign In
                                </button>
                                <div className="text-center text-sm text-zinc-500">
                                    Don't have an account?{' '}
                                    <button type="button" onClick={() => setMode('signup')} className="font-semibold text-white hover:underline">
                                        Sign Up
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <button
                                    formAction={signup}
                                    className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2"
                                >
                                    Create Account
                                </button>
                                <div className="text-center text-sm text-zinc-500">
                                    Already have an account?{' '}
                                    <button type="button" onClick={() => setMode('login')} className="font-semibold text-white hover:underline">
                                        Sign In
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}
