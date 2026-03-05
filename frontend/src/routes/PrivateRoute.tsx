import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const user = useAuthStore((s) => s.authUser)
  if (!user) return <Navigate to="/login" />
  return <>{children}</>
}
