import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config"
import { getDictionary } from "@/lib/i18n/dictionaries"
import { translate } from "@/lib/i18n/translate"

export function resolveLocaleParam(raw: string): Locale {
  return isLocale(raw) ? raw : defaultLocale
}

export function getTranslator(rawLocale: string): (key: string) => string {
  const locale = resolveLocaleParam(rawLocale)
  const messages = getDictionary(locale)
  return (key: string) => translate(messages, key)
}
