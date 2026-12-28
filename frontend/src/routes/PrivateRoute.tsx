import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const user = useAuthStore((s) => s.authUser)
  const authReady = useAuthStore((s) => s.authReady)
  const location = useLocation()
  if (!authReady) return null
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  return <>{children}</>
}
