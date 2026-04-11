import { redirect } from "next/navigation"

import { localePath } from "@/lib/i18n/paths"
import { resolveLocaleParam } from "@/lib/i18n/server"

interface LocaleHomePageProps {
  params: Promise<{ locale: string }>
}

export default async function LocaleHomePage({ params }: LocaleHomePageProps) {
  const { locale: raw } = await params
  const locale = resolveLocaleParam(raw)
  redirect(localePath(locale, "/login"))
}
