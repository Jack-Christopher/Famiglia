import { createContext, useCallback, useContext, useState } from "react"
import { Snackbar, Alert, AlertColor } from "@mui/material"

interface SnackbarContextValue {
  showMessage: (message: string, severity?: AlertColor) => void
  showError: (message: string) => void
  showSuccess: (message: string) => void
}

export const SnackbarContext = createContext<SnackbarContextValue | null>(null)

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [severity, setSeverity] = useState<AlertColor>("info")

  const showMessage = useCallback((msg: string, sev: AlertColor = "info") => {
    setMessage(msg)
    setSeverity(sev)
    setOpen(true)
  }, [])

  const showError = useCallback((msg: string) => showMessage(msg, "error"), [showMessage])
  const showSuccess = useCallback((msg: string) => showMessage(msg, "success"), [showMessage])

  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <SnackbarContext.Provider value={{ showMessage, showError, showSuccess }}>
      {children}
      <Snackbar open={open} autoHideDuration={6000} onClose={handleClose} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={handleClose} severity={severity} variant="filled" sx={{ width: "100%", borderRadius: 2 }}>
          {message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  )
}

export function useSnackbar(): SnackbarContextValue {
  const ctx = useContext(SnackbarContext)
  if (!ctx) throw new Error("useSnackbar must be used within SnackbarProvider")
  return ctx
}
