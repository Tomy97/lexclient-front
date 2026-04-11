import type { Locale } from "@/lib/i18n/config"

/** Ruta con prefijo de locale (`/es/login`). */
export function localePath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`
  if (normalized === "/") {
    return `/${locale}`
  }
  return `/${locale}${normalized}`
}
