'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { t as translate, type Locale } from './translations'

type LanguageContextType = {
    locale: Locale
    setLocale: (locale: Locale) => void
    t: (key: string) => string
    dir: 'rtl' | 'ltr'
}

const LanguageContext = createContext<LanguageContextType>({
    locale: 'ar',
    setLocale: () => { },
    t: (key: string) => key,
    dir: 'rtl',
})

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>('ar')

    useEffect(() => {
        const saved = localStorage.getItem('gym-lang') as Locale | null
        if (saved && (saved === 'ar' || saved === 'en')) {
            setLocaleState(saved)
        }
    }, [])

    function setLocale(newLocale: Locale) {
        setLocaleState(newLocale)
        localStorage.setItem('gym-lang', newLocale)
    }

    const dir = locale === 'ar' ? 'rtl' : 'ltr'

    return (
        <LanguageContext.Provider value={{
            locale,
            setLocale,
            t: (key: string) => translate(key, locale),
            dir,
        }}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    return useContext(LanguageContext)
}
