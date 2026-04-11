import type { Metadata } from "next"
import Link from "next/link"
import { Scale } from "lucide-react"

import { SignupForm } from "@/components/auth/SignupForm"
import { Card } from "@/components/ui/card"
import { localePath } from "@/lib/i18n/paths"
import { getTranslator, resolveLocaleParam } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

interface SignupPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({
  params,
}: SignupPageProps): Promise<Metadata> {
  const { locale: raw } = await params
  const locale = resolveLocaleParam(raw)
  const t = getTranslator(locale)
  return {
    title: t("meta.registerTitle"),
    description: t("meta.registerDescription"),
  }
}

export default async function SignupPage({ params }: SignupPageProps) {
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
        <p className="text-[#64748B]">{t("auth.register.subtitle")}</p>
      </div>

      <Card className="border-[#E2E8F0] bg-white p-8 shadow-lg">
        <SignupForm />
        <div className="mt-6 text-center">
          <p className="text-sm text-[#64748B]">
            {t("auth.register.hasAccount")}{" "}
            <Link
              href={localePath(locale, "/login")}
              className="font-medium text-[#1E3A8A] hover:underline"
            >
              {t("auth.register.signInLink")}
            </Link>
          </p>
        </div>
      </Card>

      <p className="mt-6 text-center text-xs text-[#64748B]">
        {t("auth.register.legalPrefix")}{" "}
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
