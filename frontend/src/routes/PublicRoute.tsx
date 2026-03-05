import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const user = useAuthStore((s) => s.authUser)
  if (user) return <Navigate to="/" />
  return <>{children}</>
}
