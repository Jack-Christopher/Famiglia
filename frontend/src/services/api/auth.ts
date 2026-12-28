import api from "@/services/lib/axios"

export async function login(payload: { email: string; password: string }) {
  const res = await api.post("/api/auth/login", payload)
  return res.data
}

export async function register(payload: { fullname: string; email: string; password: string }) {
  const res = await api.post("/api/auth/register", payload)
  return res.data
}

export async function getProfile() {
  const res = await api.get("/api/auth/profile")
  return res.data
}

export async function logout() {
  const res = await api.post("/api/auth/logout")
  return res.data
}
