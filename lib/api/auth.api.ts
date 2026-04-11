import apiClient from "@/lib/api-client"
import type {
  AuthLoginResponse,
  LoginDto,
  RegisterDto,
  RegisterResponse,
  User,
} from "@/lib/types/user.types"

export const authApi = {
  login: (dto: LoginDto) =>
    apiClient.post<AuthLoginResponse>("/auth/login", dto).then((r) => r.data),

  register: (dto: RegisterDto) =>
    apiClient.post<RegisterResponse | undefined>("/auth/register", dto).then((r) => {
      const data = r.data
      if (data === undefined || data === null) {
        return { ok: true as const }
      }
      return data
    }),

  me: () => apiClient.get<User>("/auth/me").then((r) => r.data),
}
