"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react"

import type { Locale } from "@/lib/i18n/config"
import type { Messages } from "@/lib/i18n/dictionaries"
import { translate } from "@/lib/i18n/translate"

interface I18nContextValue {
  locale: Locale
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

interface I18nProviderProps {
  locale: Locale
  messages: Messages
  children: ReactNode
}

export function I18nProvider({ locale, messages, children }: I18nProviderProps) {
  const t = useCallback((key: string) => translate(messages, key), [messages])
  const value = useMemo((): I18nContextValue => ({ locale, t }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider")
  }
  return ctx
}
