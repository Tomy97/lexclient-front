"use client"

import { useId, useState } from "react"

import { RegisterProgress } from "@/components/auth/RegisterProgress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSignup } from "@/lib/hooks/useSignup"
import { useI18n } from "@/lib/i18n/provider"
import { cn } from "@/lib/utils"

const inputSurfaceClass =
  "border-[#E2E8F0] bg-white focus-visible:border-[#1E3A8A]/40 focus-visible:ring-[#1E3A8A]/20"

const TOTAL_REGISTER_STEPS = 2

export function SignupForm() {
  const { t } = useI18n()
  const fullNameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { submitRegister, fieldErrors, registerErrorMessage, isRegistering } =
    useSignup()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    submitRegister({ fullName, email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <RegisterProgress
        currentStep={1}
        totalSteps={TOTAL_REGISTER_STEPS}
        ariaLabel={t("auth.register.progressAriaLabel")}
      />

      <div className="space-y-2">
        <Label htmlFor={fullNameId} className="text-[#1E293B]">
          {t("auth.register.fullName")}
        </Label>
        <Input
          id={fullNameId}
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder={t("auth.register.fullNamePlaceholder")}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          aria-invalid={Boolean(fieldErrors.fullName)}
          disabled={isRegistering}
          className={cn(
            inputSurfaceClass,
            fieldErrors.fullName && "border-destructive"
          )}
        />
        {fieldErrors.fullName ? (
          <p className="text-sm text-destructive" role="alert">
            {fieldErrors.fullName}
          </p>
        ) : null}
      </div>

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
          disabled={isRegistering}
          className={cn(inputSurfaceClass, fieldErrors.email && "border-destructive")}
        />
        {fieldErrors.email ? (
          <p className="text-sm text-destructive" role="alert">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor={passwordId} className="text-[#1E293B]">
          {t("auth.password")}
        </Label>
        <Input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={t("auth.register.passwordPlaceholder")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          disabled={isRegistering}
          className={cn(
            inputSurfaceClass,
            fieldErrors.password && "border-destructive"
          )}
        />
        <p className="text-xs text-[#64748B]">{t("auth.register.passwordHint")}</p>
        {fieldErrors.password ? (
          <p className="text-sm text-destructive" role="alert">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      {registerErrorMessage ? (
        <p
          className={cn(
            "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          )}
          role="alert"
        >
          {registerErrorMessage}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full bg-[#1E3A8A] hover:bg-[#1e3a8a]/90"
        size="lg"
        disabled={isRegistering}
      >
        {isRegistering ? t("auth.register.submitting") : t("auth.register.continue")}
      </Button>
    </form>
  )
}
