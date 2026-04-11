"use client"

import { useMutation } from "@tanstack/react-query"
import axios, { type AxiosError } from "axios"
import { useCallback, useMemo, useRef, useState } from "react"
import { z } from "zod"

import { authApi } from "@/lib/api/auth.api"
import type { ApiErrorBody } from "@/lib/types/api.types"
import type { LoginDto, User } from "@/lib/types/user.types"
import { useSessionStore } from "@/lib/stores/session.store"
import { useI18n } from "@/lib/i18n/provider"

export type LoginFieldErrors = Partial<Record<keyof LoginDto, string>>

function isApiAxiosError(error: unknown): error is AxiosError<ApiErrorBody> {
  return axios.isAxiosError(error)
}

export interface UseAuthReturn {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  submitLogin: (input: unknown) => void
  fieldErrors: LoginFieldErrors
  loginErrorMessage: string | null
  clearLoginFeedback: () => void
  isLoggingIn: boolean
  logout: () => void
}

export function useAuth(): UseAuthReturn {
  const { t } = useI18n()
  const tRef = useRef(t)
  tRef.current = t

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t("auth.validation.emailInvalid")),
        password: z.string().min(1, t("auth.validation.passwordRequired")),
      }),
    [t]
  )

  const token = useSessionStore((s) => s.token)
  const user = useSessionStore((s) => s.user)
  const setSession = useSessionStore((s) => s.setSession)
  const clearSession = useSessionStore((s) => s.clearSession)

  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [loginErrorMessage, setLoginErrorMessage] = useState<string | null>(null)

  const loginMutation = useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: (data) => {
      setFieldErrors({})
      setLoginErrorMessage(null)
      setSession(data.token, data.user)
    },
    onError: (error: unknown) => {
      if (isApiAxiosError(error)) {
        const msg = error.response?.data?.message ?? error.message
        setLoginErrorMessage(
          typeof msg === "string" ? msg : tRef.current("auth.errors.signInFailed")
        )
        return
      }
      setLoginErrorMessage(tRef.current("auth.errors.signInFailed"))
    },
  })

  const clearLoginFeedback = useCallback(() => {
    setFieldErrors({})
    setLoginErrorMessage(null)
    loginMutation.reset()
  }, [loginMutation])

  const submitLogin = useCallback(
    (input: unknown) => {
      setFieldErrors({})
      setLoginErrorMessage(null)
      const parsed = loginSchema.safeParse(input)
      if (!parsed.success) {
        const next: LoginFieldErrors = {}
        for (const issue of parsed.error.issues) {
          const key = issue.path[0]
          if (key === "email" || key === "password") {
            next[key] = issue.message
          }
        }
        setFieldErrors(next)
        return
      }
      loginMutation.mutate(parsed.data)
    },
    [loginMutation, loginSchema]
  )

  return {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    submitLogin,
    fieldErrors,
    loginErrorMessage,
    clearLoginFeedback,
    isLoggingIn: loginMutation.isPending,
    logout: clearSession,
  }
}
