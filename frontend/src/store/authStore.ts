import { create } from "zustand"
import {
  login,
  register,
  getProfile,
  logout as logoutRequest
} from "@/services/api/auth"

interface AuthUser {
  id: string
  email: string
  fullname?: string
  role: string
}

interface AuthState {
  authUser: AuthUser | null
  authReady: boolean
  loginUser: (payload: { email: string; password: string }) => Promise<void>
  registerUser: (payload: { fullname: string; email: string; password: string }) => Promise<void>
  fetchProfile: () => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  authUser: null,
  authReady: false,
  loginUser: async (payload) => {
    const res = await login(payload)
    if (res.success && res.data?.user) {
      set({ authUser: res.data.user, authReady: true })
    } else {
      throw new Error(res.message || "No se pudo iniciar sesión")
    }
  },
  registerUser: async (payload) => {
    const res = await register(payload)
    if (res.success && res.data?.user) {
      set({ authUser: res.data.user, authReady: true })
    } else {
      throw new Error(res.message || "No se pudo crear la cuenta")
    }
  },
  fetchProfile: async () => {
    try {
      const res = await getProfile()
      if (res.success && res.data?.user) {
        set({ authUser: res.data.user })
      } else {
        set({ authUser: null })
      }
    } catch {
      set({ authUser: null })
    } finally {
      set({ authReady: true })
    }
  },
  logout: async () => {
    try {
      await logoutRequest()
    } catch {
      // La cookie se limpia en el servidor; aunque falle la red, limpiamos el estado local.
    } finally {
      set({ authUser: null })
    }
  }
}))
