import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { login, register } from "@/services/api/auth"
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Tabs,
  Tab,
  Alert,
  useTheme,
  useMediaQuery
} from "@mui/material"
import FamilyRestroomRoundedIcon from "@mui/icons-material/FamilyRestroomRounded"

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullname, setFullname] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const loginUser = useAuthStore((s) => s.loginUser)
  const theme = useTheme()
  const isSm = useMediaQuery(theme.breakpoints.up("sm"))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      if (isLogin) {
        await loginUser({ email, password })
        navigate("/")
      } else {
        await register({ fullname, email, password })
        await loginUser({ email, password })
        navigate("/")
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err && err.response && typeof (err.response as { data?: { message?: string } }).data === "object"
          ? (err.response as { data?: { message?: string } }).data?.message
          : err instanceof Error
            ? err.message
            : "Ha ocurrido un error"
      setError(String(message))
    } finally {
      setLoading(false)
    }
  }

  const brandBlock = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        p: 4,
        background: "linear-gradient(145deg, #1e293b 0%, #0f172a 100%)",
        color: "#fff",
        borderRadius: isSm ? "14px 0 0 14px" : "14px 14px 0 0",
        minHeight: isSm ? 600 : 200
      }}
    >
      <FamilyRestroomRoundedIcon sx={{ fontSize: 56, mb: 2, opacity: 0.95 }} />
      <Typography variant="h4" fontWeight={700} sx={{ letterSpacing: "-0.02em", mb: 1 }}>
        Famiglia
      </Typography>
      <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 280 }}>
        Tu árbol genealógico, claro y al día
      </Typography>
    </Box>
  )

  const formBlock = (
    <Box sx={{ p: { xs: 3, sm: 4 }, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <Typography variant="h5" fontWeight={600} color="text.primary" sx={{ mb: 1 }}>
        {isLogin ? "Iniciar sesión" : "Crear cuenta"}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isLogin
          ? "Introduce tu correo y contraseña para continuar."
          : "Completa los datos para registrarte."}
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={isLogin ? 0 : 1} onChange={(_, v) => setIsLogin(v === 0)} variant="fullWidth">
          <Tab label="Iniciar sesión" />
          <Tab label="Registrarse" />
        </Tabs>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <TextField
            fullWidth
            label="Nombre completo"
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            margin="normal"
            required
            autoComplete="name"
          />
        )}
        <TextField
          fullWidth
          label="Correo electrónico"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          margin="normal"
          required
          autoComplete="email"
        />
        <TextField
          fullWidth
          label="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          margin="normal"
          required
          autoComplete={isLogin ? "current-password" : "new-password"}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          sx={{ mt: 3, mb: 2, py: 1.5 }}
          disabled={loading}
        >
          {loading ? "Un momento…" : isLogin ? "Entrar" : "Crear cuenta"}
        </Button>
      </form>
    </Box>
  )

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%)",
        py: 3
      }}
    >
      <Container maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            overflow: "hidden",
            borderRadius: 4,
            boxShadow: "0 24px 48px rgba(15, 23, 42, 0.12)"
          }}
        >
          {isSm ? (
            <Box sx={{ display: "flex", minHeight: 600 }}>
              <Box sx={{ width: 360, flexShrink: 0 }}>{brandBlock}</Box>
              <Box sx={{ flex: 1, bgcolor: "background.paper" }}>{formBlock}</Box>
            </Box>
          ) : (
            <>
              {brandBlock}
              <Box sx={{ bgcolor: "background.paper" }}>{formBlock}</Box>
            </>
          )}
        </Paper>
      </Container>
    </Box>
  )
}
