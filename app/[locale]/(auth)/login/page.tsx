import type { Metadata } from "next"
import Link from "next/link"
import { Scale } from "lucide-react"

import { LoginForm } from "@/components/auth/LoginForm"
import { Card } from "@/components/ui/card"
import { localePath } from "@/lib/i18n/paths"
import { getTranslator, resolveLocaleParam } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

interface LoginPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({
  params,
}: LoginPageProps): Promise<Metadata> {
  const { locale: raw } = await params
  const locale = resolveLocaleParam(raw)
  const t = getTranslator(locale)
  return {
    title: t("meta.loginTitle"),
    description: t("meta.loginDescription"),
  }
}

export default async function LoginPage({ params }: LoginPageProps) {
  const { locale: raw } = await params
  const locale = resolveLocaleParam(raw)
  const t = getTranslator(locale)

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link
          href={localePath(locale, "/")}
          className="mb-2 inline-flex items-center justify-center gap-2"
        >
          <Scale className="size-8 shrink-0 text-[#1E3A8A]" aria-hidden />
          <span
            className={cn(
              "text-3xl font-semibold text-[#1E293B]",
              "[font-family:var(--font-lora),serif]"
            )}
          >
            LexClient
          </span>
        </Link>
        <p className="text-[#64748B]">{t("auth.loginSubtitle")}</p>
      </div>

      <Card className="border-[#E2E8F0] bg-white p-8 shadow-lg">
        <LoginForm />
        <div className="mt-6 text-center">
          <p className="text-sm text-[#64748B]">
            {t("auth.noAccount")}{" "}
            <Link
              href={localePath(locale, "/signup")}
              className="font-medium text-[#1E3A8A] hover:underline"
            >
              {t("auth.signUp")}
            </Link>
          </p>
        </div>
      </Card>

      <p className="mt-6 text-center text-xs text-[#64748B]">
        {t("auth.legalPrefix")}{" "}
        <a href="#" className="text-[#1E3A8A] hover:underline">
          {t("auth.terms")}
        </a>{" "}
        {t("auth.legalAnd")}{" "}
        <a href="#" className="text-[#1E3A8A] hover:underline">
          {t("auth.privacy")}
        </a>
      </p>
    </div>
  )
}
