import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import uz from '../i18n/uz.json'
import ru from '../i18n/ru.json'

export type Locale = 'uz' | 'ru'

const messages: Record<Locale, Record<string, unknown>> = {
  uz: uz as Record<string, unknown>,
  ru: ru as Record<string, unknown>,
}

function resolveKey(source: Record<string, unknown>, key: string): unknown {
  const parts = key.split('.')
  let current: unknown = source
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return current
}

interface LocaleStore {
  locale: Locale
  toggleLang: () => void
  setLocale: (lang: Locale) => void
  t: (key: string, params?: Record<string, string | number>) => string
  tRaw: <T = unknown>(key: string) => T | undefined
}

export const useLocaleStore = create<LocaleStore>()(
  persist(
    (set, get) => ({
      locale: 'uz',
      toggleLang: () =>
        set((state) => ({ locale: state.locale === 'uz' ? 'ru' : 'uz' })),
      setLocale: (lang) => set({ locale: lang }),
      t: (key, params) => {
        const lang = get().locale
        const found = resolveKey(messages[lang], key)
        if (typeof found !== 'string') return key
        if (!params) return found
        return Object.entries(params).reduce(
          (acc, [paramKey, val]) => acc.replaceAll(`{${paramKey}}`, String(val)),
          found,
        )
      },
      tRaw: <T = unknown>(key: string) => {
        const lang = get().locale
        return resolveKey(messages[lang], key) as T | undefined
      },
    }),
    { name: 'react_market_lang' },
  ),
)