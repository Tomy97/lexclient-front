import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter, Lora } from "next/font/google"
import { headers } from "next/headers"
import "./globals.css"
import { Providers } from "@/app/providers"
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config"
import { getTranslator } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["500", "600", "700"],
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers()
  const raw = h.get("x-locale") ?? defaultLocale
  const locale: Locale = isLocale(raw) ? raw : defaultLocale
  const t = getTranslator(locale)

  return {
    title: {
      default: "LexClient",
      template: "%s · LexClient",
    },
    description: t("meta.rootDescription"),
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const h = await headers()
  const raw = h.get("x-locale") ?? defaultLocale
  const lang: Locale = isLocale(raw) ? raw : defaultLocale

  return (
    <html
      lang={lang}
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        inter.variable,
        lora.variable,
        "font-sans"
      )}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
