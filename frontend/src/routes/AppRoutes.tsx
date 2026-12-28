import { Routes, Route } from "react-router-dom"
import { PrivateRoute } from "./PrivateRoute"
import { PublicRoute } from "./PublicRoute"
import LandingPage from "@/pages/LandingPage"
import GuidePage from "@/pages/GuidePage"
import LoginPage from "@/pages/LoginPage"
import DashboardPage from "@/pages/DashboardPage"
import TreeDesignerPage from "@/pages/TreeDesignerPage"
import NotFoundPage from "@/pages/NotFoundPage"

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/guide" element={<GuidePage />} />
      <Route path="/login" element={<PublicRoute><LoginPage mode="login" /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><LoginPage mode="register" /></PublicRoute>} />
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/tree/:treeId" element={<PrivateRoute><TreeDesignerPage /></PrivateRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
