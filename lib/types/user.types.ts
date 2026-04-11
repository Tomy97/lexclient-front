export type UserRole = "owner" | "abogado" | "pasante"

export type PlanType = "free" | "pro" | "premium"

export interface Studio {
  id: string
  planType: PlanType
}

export interface User {
  id: string
  email: string
  name: string | null
  role: UserRole
  studioId: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  fullName: string
  email: string
  password: string
}

/** Respuesta esperada de POST /auth/login (ajustar si el backend usa otros nombres). */
export interface AuthLoginResponse {
  token: string
  user: User
}

/** Registro: solo confirmación, o misma forma que login si el backend devuelve sesión. */
export type RegisterResponse = { ok: true } | AuthLoginResponse
