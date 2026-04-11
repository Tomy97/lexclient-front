"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuth } from "@/lib/hooks/useAuth"
import { useI18n } from "@/lib/i18n/provider"
import { localePath } from "@/lib/i18n/paths"

export default function WorkspacePage() {
  const { isAuthenticated } = useAuth()
  const { locale, t } = useI18n()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace(localePath(locale, "/login"))
    }
  }, [isAuthenticated, locale, router])

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/30 p-8">
      <p className="text-center text-muted-foreground">{t("workspace.placeholder")}</p>
    </div>
  )
}
