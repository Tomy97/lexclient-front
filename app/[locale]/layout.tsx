import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { I18nProvider } from "@/lib/i18n/provider"
import { getDictionary } from "@/lib/i18n/dictionaries"
import { isLocale, type Locale } from "@/lib/i18n/config"

interface LocaleLayoutProps {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale: raw } = await params
  if (!isLocale(raw)) {
    notFound()
  }
  const locale = raw as Locale
  const messages = getDictionary(locale)

  return (
    <I18nProvider locale={locale} messages={messages}>
      {children}
    </I18nProvider>
  )
}
