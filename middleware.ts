import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config"

function getPreferredLocale(request: NextRequest): Locale {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value
  if (cookieLocale && isLocale(cookieLocale)) {
    return cookieLocale
  }

  const accept = request.headers.get("accept-language")
  if (accept) {
    for (const part of accept.split(",")) {
      const code = part.split(";")[0]?.trim().toLowerCase().split("-")[0]
      if (code === "es" || code === "en") {
        return code
      }
    }
  }

  return defaultLocale
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  const match = pathname.match(/^\/([^/]+)(\/.*)?$/)
  const first = match?.[1]

  if (first && isLocale(first)) {
    const locale = first as Locale
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set("x-locale", locale)

    const response = NextResponse.next({ request: { headers: requestHeaders } })
    response.cookies.set("NEXT_LOCALE", locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    })
    return response
  }

  if (first && !isLocale(first)) {
    const rest = pathname.slice(`/${first}`.length) || "/"
    const url = request.nextUrl.clone()
    url.pathname =
      rest === "/"
        ? `/${getPreferredLocale(request)}`
        : `/${getPreferredLocale(request)}${rest}`
    return NextResponse.redirect(url)
  }

  const locale = getPreferredLocale(request)
  const url = request.nextUrl.clone()
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
}
