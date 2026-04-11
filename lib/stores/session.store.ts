import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { User } from "@/lib/types/user.types"

interface SessionState {
  token: string | null
  user: User | null
}

interface SessionActions {
  setSession: (token: string, user: User) => void
  clearSession: () => void
}

const initialState: SessionState = {
  token: null,
  user: null,
}

export const useSessionStore = create<SessionState & SessionActions>()(
  persist(
    (set) => ({
      ...initialState,
      setSession: (token, user) => set({ token, user }),
      clearSession: () => set(initialState),
    }),
    {
      name: "lexclient-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
)
