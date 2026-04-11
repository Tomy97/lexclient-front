"use client"

import { useMutation } from "@tanstack/react-query"
import axios, { type AxiosError } from "axios"
import { useRouter } from "next/navigation"
import { useCallback, useMemo, useRef, useState } from "react"
import { z } from "zod"

import { authApi } from "@/lib/api/auth.api"
import type { ApiErrorBody } from "@/lib/types/api.types"
import type { AuthLoginResponse, RegisterDto, RegisterResponse } from "@/lib/types/user.types"
import { useSessionStore } from "@/lib/stores/session.store"
import { useI18n } from "@/lib/i18n/provider"
import { localePath } from "@/lib/i18n/paths"

export type RegisterFieldErrors = Partial<Record<keyof RegisterDto, string>>

function isApiAxiosError(error: unknown): error is AxiosError<ApiErrorBody> {
  return axios.isAxiosError(error)
}

function isAuthLoginResponse(data: RegisterResponse): data is AuthLoginResponse {
  return (
    typeof data === "object" &&
    data !== null &&
    "token" in data &&
    typeof (data as AuthLoginResponse).token === "string" &&
    "user" in data &&
    typeof (data as AuthLoginResponse).user === "object"
  )
}

export interface UseSignupReturn {
  submitRegister: (input: unknown) => void
  fieldErrors: RegisterFieldErrors
  registerErrorMessage: string | null
  isRegistering: boolean
}

export function useSignup(): UseSignupReturn {
  const { t, locale } = useI18n()
  const router = useRouter()
  const tRef = useRef(t)
  tRef.current = t

  const setSession = useSessionStore((s) => s.setSession)

  const registerSchema = useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(1, t("auth.validation.fullNameRequired")),
        email: z.string().trim().email(t("auth.validation.emailInvalid")),
        password: z.string().min(8, t("auth.validation.passwordMin8")),
      }),
    [t]
  )

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [registerErrorMessage, setRegisterErrorMessage] = useState<string | null>(null)

  const registerMutation = useMutation({
    mutationFn: (dto: RegisterDto) => authApi.register(dto),
    onSuccess: (data: RegisterResponse) => {
      setFieldErrors({})
      setRegisterErrorMessage(null)
      if (isAuthLoginResponse(data)) {
        setSession(data.token, data.user)
        router.replace(localePath(locale, "/workspace"))
        return
      }
      router.replace(localePath(locale, "/login"))
    },
    onError: (error: unknown) => {
      if (isApiAxiosError(error)) {
        const msg = error.response?.data?.message ?? error.message
        setRegisterErrorMessage(
          typeof msg === "string" ? msg : tRef.current("auth.errors.signUpFailed")
        )
        return
      }
      setRegisterErrorMessage(tRef.current("auth.errors.signUpFailed"))
    },
  })

  const submitRegister = useCallback(
    (input: unknown) => {
      setFieldErrors({})
      setRegisterErrorMessage(null)
      const parsed = registerSchema.safeParse(input)
      if (!parsed.success) {
        const next: RegisterFieldErrors = {}
        for (const issue of parsed.error.issues) {
          const key = issue.path[0]
          if (key === "fullName" || key === "email" || key === "password") {
            next[key] = issue.message
          }
        }
        setFieldErrors(next)
        return
      }
      registerMutation.mutate(parsed.data)
    },
    [registerMutation, registerSchema]
  )

  return {
    submitRegister,
    fieldErrors,
    registerErrorMessage,
    isRegistering: registerMutation.isPending,
  }
}
