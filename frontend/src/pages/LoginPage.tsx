import { useState } from "react"
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Tab,
  Tabs,
  TextField,
  Typography
} from "@mui/material"
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded"
import CheckRoundedIcon from "@mui/icons-material/CheckRounded"
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined"
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined"
import BrandMark from "@/components/BrandMark"
import { brand } from "@/theme"
import { getErrorMessage } from "@/utils/errors"

interface LoginPageProps {
  mode?: "login" | "register"
}

const BENEFITS = [
  "Un mapa claro para cada rama de tu familia",
  "Permisos para mirar, sugerir o editar",
  "Importación y exportación segura en JSON"
]

export default function LoginPage({ mode = "login" }: LoginPageProps) {
  const isLogin = mode === "login"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullname, setFullname] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const loginUser = useAuthStore((s) => s.loginUser)
  const registerUser = useAuthStore((s) => s.registerUser)

  const redirectAfterAuth =
    (location.state as { from?: string } | null)?.from &&
    !(location.state as { from?: string }).from?.startsWith("/login") &&
    !(location.state as { from?: string }).from?.startsWith("/register")
      ? (location.state as { from: string }).from
      : "/dashboard"

  const handleTabChange = (_: React.SyntheticEvent, value: number) => {
    setError("")
    navigate(value === 0 ? "/login" : "/register", {
      replace: true,
      state: location.state
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const trimmedEmail = email.trim()
    const trimmedName = fullname.trim()

    if (!trimmedEmail || !password) {
      setError("Introduce tu correo y tu contraseña.")
      return
    }
    if (!isLogin && !trimmedName) {
      setError("Introduce tu nombre completo.")
      return
    }
    if (!isLogin && password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.")
      return
    }

    setLoading(true)
    try {
      if (isLogin) {
        await loginUser({ email: trimmedEmail, password })
      } else {
        await registerUser({ fullname: trimmedName, email: trimmedEmail, password })
      }
      navigate(redirectAfterAuth, { replace: true })
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo completar el acceso. Inténtalo de nuevo."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        py: { xs: 2, sm: 4, md: 5 }
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: { xs: -180, md: -140 },
          right: { xs: -180, md: -100 },
          width: { xs: 380, md: 540 },
          height: { xs: 380, md: 540 },
          borderRadius: "50%",
          border: { xs: "46px solid rgba(29, 78, 137, 0.06)", md: "68px solid rgba(29, 78, 137, 0.06)" },
          pointerEvents: "none"
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          bottom: { xs: -240, md: -300 },
          left: { xs: -220, md: -180 },
          width: { xs: 420, md: 600 },
          height: { xs: 420, md: 600 },
          borderRadius: "50%",
          bgcolor: "rgba(220, 231, 244, 0.55)",
          pointerEvents: "none"
        }}
      />

      <Container maxWidth="md" sx={{ position: "relative", px: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            bgcolor: "background.paper",
            borderRadius: { xs: 3.5, md: 5 },
            border: "1px solid rgba(29, 78, 137, 0.12)",
            boxShadow: "0 28px 70px rgba(13, 47, 85, 0.14)",
            overflow: "hidden"
          }}
        >
          {/* Brand panel */}
          <Box
            sx={{
              width: { md: "42%" },
              flexShrink: 0,
              bgcolor: brand.blueDark,
              color: "#FFFDF8",
              p: { xs: 3, sm: 4, md: 5 },
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: { xs: 190, md: "auto" }
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                right: { xs: -110, md: -130 },
                bottom: { xs: -140, md: -100 },
                width: 300,
                height: 300,
                borderRadius: "50%",
                border: "40px solid rgba(224, 163, 62, 0.12)",
                pointerEvents: "none"
              }}
            />

            <Box sx={{ position: "relative" }}>
              <Link
                component={RouterLink}
                to="/"
                underline="none"
                sx={{ display: "inline-flex", color: "#FFFDF8" }}
              >
                <BrandMark size={40} tone="light" />
              </Link>

              <Typography
                variant="h3"
                component="h1"
                sx={{
                  color: "#FFFDF8",
                  mt: { xs: 3, md: 6 },
                  fontSize: { xs: "1.75rem", md: "2.35rem" },
                  lineHeight: 1.12
                }}
              >
                Cada nombre guarda una historia.
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 254, 250, 0.78)", mt: 2, fontSize: "0.98rem" }}
              >
                Reúne a tu familia en un árbol claro, colaborativo y fácil de cuidar.
              </Typography>
            </Box>

            <Box
              component="ul"
              sx={{
                listStyle: "none",
                p: 0,
                m: 0,
                mt: { xs: 3, md: 5 },
                display: { xs: "none", sm: "grid" },
                gap: 1.5,
                position: "relative"
              }}
            >
              {BENEFITS.map((benefit) => (
                <Box
                  component="li"
                  key={benefit}
                  sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}
                >
                  <Box
                    sx={{
                      width: 21,
                      height: 21,
                      borderRadius: "50%",
                      bgcolor: "rgba(224, 163, 62, 0.18)",
                      color: brand.gold,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      mt: 0.15
                    }}
                  >
                    <CheckRoundedIcon sx={{ fontSize: 14 }} />
                  </Box>
                  <Typography variant="body2" sx={{ color: "rgba(255, 254, 250, 0.82)" }}>
                    {benefit}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Form panel */}
          <Box
            sx={{
              flex: 1,
              p: { xs: 3, sm: 4.5, md: 5.5 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center"
            }}
          >
            <Link
              component={RouterLink}
              to="/"
              underline="none"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                alignSelf: "flex-start",
                color: "text.secondary",
                fontSize: "0.86rem",
                fontWeight: 600,
                mb: 2.5,
                "&:hover": { color: "primary.main" }
              }}
            >
              <ArrowBackRoundedIcon sx={{ fontSize: 17 }} />
              Volver al inicio
            </Link>

            <Typography variant="h4" component="h2" sx={{ mb: 0.75 }}>
              {isLogin ? "Iniciar sesión" : "Crear cuenta"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {isLogin
                ? "Entra para seguir cuidando tus árboles."
                : "Tarda menos de un minuto y empieza con tu primera persona."}
            </Typography>

            <Tabs
              value={isLogin ? 0 : 1}
              onChange={handleTabChange}
              variant="fullWidth"
              aria-label="Elegir iniciar sesión o crear cuenta"
              sx={{
                mb: 3,
                minHeight: 46,
                p: 0.5,
                bgcolor: "background.default",
                borderRadius: 2.5,
                "& .MuiTabs-indicator": { display: "none" },
                "& .MuiTab-root": {
                  minHeight: 38,
                  py: 0.75,
                  borderRadius: 2,
                  color: "text.secondary",
                  "&.Mui-selected": {
                    color: "primary.main",
                    bgcolor: "background.paper",
                    boxShadow: "0 2px 8px rgba(13, 47, 85, 0.08)"
                  }
                }
              }}
            >
              <Tab label="Iniciar sesión" />
              <Tab label="Crear cuenta" />
            </Tabs>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              {!isLogin && (
                <TextField
                  fullWidth
                  label="Nombre completo"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  margin="normal"
                  required
                  autoComplete="name"
                  autoFocus
                  disabled={loading}
                  sx={{ mt: 0 }}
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
                autoFocus={isLogin}
                disabled={loading}
                sx={{ mt: isLogin ? 0 : 2 }}
              />
              <TextField
                fullWidth
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
                autoComplete={isLogin ? "current-password" : "new-password"}
                helperText={!isLogin ? "Mínimo 8 caracteres." : undefined}
                disabled={loading}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          size="small"
                          disabled={loading}
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon fontSize="small" />
                          ) : (
                            <VisibilityOutlinedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3, py: 1.45 }}
                disabled={loading}
              >
                {loading ? "Un momento…" : isLogin ? "Entrar" : "Crear mi cuenta"}
              </Button>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: "center" }}>
              {isLogin ? "¿Aún no tienes cuenta? " : "¿Ya tienes cuenta? "}
              <Link
                component={RouterLink}
                to={isLogin ? "/register" : "/login"}
                state={location.state}
                underline="hover"
                sx={{ fontWeight: 700 }}
              >
                {isLogin ? "Crear una cuenta" : "Iniciar sesión"}
              </Link>
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
