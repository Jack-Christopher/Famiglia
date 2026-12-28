import { Component, type ErrorInfo, type ReactNode } from "react"
import { Box, Button, Typography } from "@mui/material"

type Props = { children: ReactNode }
type State = { hasError: boolean; message: string }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Error inesperado" }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary", error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: "60vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            p: 3,
            textAlign: "center",
          }}
        >
          <Typography variant="h5">Algo salió mal</Typography>
          <Typography color="text.secondary">{this.state.message}</Typography>
          <Button variant="contained" onClick={() => window.location.assign("/")}>
            Volver al inicio
          </Button>
        </Box>
      )
    }
    return this.props.children
  }
}
