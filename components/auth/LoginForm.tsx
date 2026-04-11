"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/hooks/useAuth"
import { useI18n } from "@/lib/i18n/provider"
import { cn } from "@/lib/utils"

const inputSurfaceClass =
  "border-[#E2E8F0] bg-white focus-visible:border-[#1E3A8A]/40 focus-visible:ring-[#1E3A8A]/20"

const linkClass = "text-sm text-[#1E3A8A] hover:underline"

export function LoginForm() {
  const { t } = useI18n()
  const emailId = useId()
  const passwordId = useId()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { submitLogin, fieldErrors, loginErrorMessage, isLoggingIn } = useAuth()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    submitLogin({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor={emailId} className="text-[#1E293B]">
          {t("auth.email")}
        </Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          disabled={isLoggingIn}
          className={cn(inputSurfaceClass, fieldErrors.email && "border-destructive")}
        />
        {fieldErrors.email ? (
          <p className="text-sm text-destructive" role="alert">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={passwordId} className="text-[#1E293B]">
            {t("auth.password")}
          </Label>
          <a href="#" className={linkClass}>
            {t("auth.forgotPassword")}
          </a>
        </div>
        <Input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder={t("auth.passwordPlaceholder")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          disabled={isLoggingIn}
          className={cn(inputSurfaceClass, fieldErrors.password && "border-destructive")}
        />
        {fieldErrors.password ? (
          <p className="text-sm text-destructive" role="alert">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      {loginErrorMessage ? (
        <p
          className={cn(
            "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          )}
          role="alert"
        >
          {loginErrorMessage}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full bg-[#1E3A8A] hover:bg-[#1e3a8a]/90"
        size="lg"
        disabled={isLoggingIn}
      >
        {isLoggingIn ? t("auth.signingIn") : t("auth.signIn")}
      </Button>
    </form>
  )
}
