import { BrowserRouter } from "react-router-dom"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { SnackbarProvider } from "./contexts/SnackbarContext"
import AppRoutes from "./routes/AppRoutes"
import { useAuthStore } from "./store/authStore"
import { useEffect, useState } from "react"
import { CircularProgress, Box } from "@mui/material"
import { appTheme } from "./theme"

function App() {
  const [hasHydrated, setHasHydrated] = useState(false)
  const fetchProfile = useAuthStore((s) => s.fetchProfile)
  const authUser = useAuthStore((s) => s.authUser)

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setHasHydrated(true)
    })
    if (useAuthStore.persist.hasHydrated()) {
      setHasHydrated(true)
    }
    return unsub
  }, [])

  useEffect(() => {
    if (hasHydrated && authUser?.token) {
      fetchProfile()
    }
  }, [hasHydrated, authUser?.token, fetchProfile])

  if (!hasHydrated) {
    return (
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh"
          }}
        >
          <CircularProgress color="primary" size={40} />
        </Box>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <SnackbarProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  )
}

export default App
