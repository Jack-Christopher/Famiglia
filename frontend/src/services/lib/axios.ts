import axios from "axios"
import { useAuthStore } from "@/store/authStore"

// Same-origin relative /api/... — works with Vite proxy, Nginx, and Firebase Hosting rewrites.
// The session lives in an HttpOnly cookie managed by the API; JS never sees the JWT.
const instance = axios.create({
  baseURL: "",
  withCredentials: true
})

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = String(error.config?.url || "")
      const isAuthAttempt = url.includes("/api/auth/login") || url.includes("/api/auth/register")
      if (!isAuthAttempt) {
        useAuthStore.setState({ authUser: null })
      }
    }
    return Promise.reject(error)
  }
)

export default instance
