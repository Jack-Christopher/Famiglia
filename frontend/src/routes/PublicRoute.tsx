import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const user = useAuthStore((s) => s.authUser)
  const authReady = useAuthStore((s) => s.authReady)
  if (!authReady) return null
  if (user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
