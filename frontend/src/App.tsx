import { BrowserRouter } from "react-router-dom"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { SnackbarProvider } from "./contexts/SnackbarContext"
import AppRoutes from "./routes/AppRoutes"
import ErrorBoundary from "./components/ErrorBoundary"
import { useAuthStore } from "./store/authStore"
import { useEffect } from "react"
import { CircularProgress, Box } from "@mui/material"
import { appTheme } from "./theme"

function App() {
  const authReady = useAuthStore((s) => s.authReady)
  const fetchProfile = useAuthStore((s) => s.fetchProfile)

  useEffect(() => {
    // Limpia sesiones antiguas que guardaban el JWT en localStorage.
    try {
      localStorage.removeItem("auth-storage")
    } catch {
      // localStorage puede no estar disponible en contextos restringidos.
    }
    void fetchProfile()
  }, [fetchProfile])

  if (!authReady) {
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
        <ErrorBoundary>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ErrorBoundary>
      </SnackbarProvider>
    </ThemeProvider>
  )
}

export default App
