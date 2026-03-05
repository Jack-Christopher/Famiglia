import { create } from "zustand"
import { persist } from "zustand/middleware"
import { login, getProfile } from "@/services/api/auth"

interface AuthUser {
  id: string
  email: string
  fullname?: string
  role: string
  token: string
}

interface AuthState {
  authUser: AuthUser | null
  loginUser: (payload: { email: string; password: string }) => Promise<void>
  fetchProfile: () => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      authUser: null,
      loginUser: async (payload) => {
        const res = await login(payload)
        if (res.success && res.data) {
          set({ authUser: res.data.user })
        } else {
          throw new Error(res.message || "Login failed")
        }
      },
      fetchProfile: async () => {
        try {
          const res = await getProfile()
          if (res.success && res.data) {
            const user = res.data.user
            const token = res.data.token
            set({ authUser: user ? { ...user, token: token ?? get().authUser?.token } : null })
          }
        } catch (err: any) {
          if (err?.response?.status === 401) {
            set({ authUser: null })
          }
        }
      },
      logout: () => set({ authUser: null })
    }),
    { name: "auth-storage" }
  )
)
