import axios from "axios"
import { useAuthStore } from "@/store/authStore"

// Same-origin relative /api/... — works with Vite proxy, Nginx, and Firebase Hosting rewrites.
const instance = axios.create({
  baseURL: "",
})

instance.interceptors.request.use((config: any) => {
  const token = useAuthStore.getState().authUser?.token
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hadToken = !!error.config?.headers?.Authorization
      if (hadToken) {
        useAuthStore.getState().logout()
      }
    }
    return Promise.reject(error)
  }
)

export default instance
