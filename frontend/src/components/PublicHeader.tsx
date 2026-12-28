import { AppBar, Box, Button, Container, Link, Toolbar } from "@mui/material"
import { Link as RouterLink, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import BrandMark from "./BrandMark"

const SECTIONS = [
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "funciones", label: "Funciones" },
  { id: "preguntas", label: "Preguntas" }
]

export default function PublicHeader() {
  const authUser = useAuthStore((s) => s.authUser)
  const { pathname } = useLocation()
  const isLanding = pathname === "/"

  const handleSectionClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    if (!isLanding) return
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 254, 250, 0.96)",
        color: "text.primary",
        borderBottom: "1px solid rgba(29, 78, 137, 0.10)",
        backdropFilter: "blur(10px)"
      }}
    >
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{ minHeight: { xs: 64, sm: 72 }, gap: { xs: 1, sm: 2 } }}
        >
          <Box
            component={RouterLink}
            to="/"
            aria-label="Famiglia, ir al inicio"
            sx={{
              display: "inline-flex",
              flexShrink: 0,
              color: "primary.dark",
              textDecoration: "none"
            }}
          >
            <BrandMark size={38} />
          </Box>

          <Box
            component="nav"
            aria-label="Secciones principales"
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 0.5, ml: 3 }}
          >
            {SECTIONS.map((section) => (
              <Link
                key={section.id}
                component={RouterLink}
                to={`/#${section.id}`}
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) =>
                  handleSectionClick(event, section.id)
                }
                underline="none"
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  color: "text.secondary",
                  fontWeight: 500,
                  fontSize: "0.94rem",
                  transition: "color 0.15s ease, background-color 0.15s ease",
                  "&:hover": { color: "primary.main", bgcolor: "rgba(29, 78, 137, 0.06)" }
                }}
              >
                {section.label}
              </Link>
            ))}
            <Link
              component={RouterLink}
              to="/guide"
              underline="none"
              sx={{
                px: 1.5,
                py: 1,
                borderRadius: 2,
                color: "text.secondary",
                fontWeight: 500,
                fontSize: "0.94rem",
                "&:hover": { color: "primary.main", bgcolor: "rgba(29, 78, 137, 0.06)" }
              }}
            >
              Guía de uso
            </Link>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {authUser ? (
            <Button
              component={RouterLink}
              to="/dashboard"
              variant="contained"
              size="small"
              sx={{ px: 2.25, whiteSpace: "nowrap" }}
            >
              Mis árboles
            </Button>
          ) : (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1 },
                flexShrink: 0
              }}
            >
              <Button
                component={RouterLink}
                to="/login"
                color="inherit"
                size="small"
                sx={{
                  px: { xs: 1, sm: 2 },
                  minWidth: 0,
                  color: "primary.dark",
                  fontWeight: 600,
                  whiteSpace: "nowrap"
                }}
              >
                <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
                  Entrar
                </Box>
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  Iniciar sesión
                </Box>
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                size="small"
                sx={{
                  px: { xs: 1.25, sm: 2.25 },
                  fontSize: { xs: "0.8rem", sm: "0.875rem" },
                  whiteSpace: "nowrap"
                }}
              >
                Crear cuenta
              </Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}
