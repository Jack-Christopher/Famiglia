import { Box, Button, Container, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded"
import BrandMark from "@/components/BrandMark"
import { useAuthStore } from "@/store/authStore"
import { brand } from "@/theme"

export default function NotFoundPage() {
  const authUser = useAuthStore((s) => s.authUser)
  const primaryTo = authUser ? "/dashboard" : "/"
  const primaryLabel = authUser ? "Ir a mis árboles" : "Volver al inicio"

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        px: 2
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: -180,
          right: -140,
          width: 460,
          height: 460,
          borderRadius: "50%",
          border: "56px solid rgba(29, 78, 137, 0.06)"
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          bottom: -260,
          left: -180,
          width: 520,
          height: 520,
          borderRadius: "50%",
          bgcolor: "rgba(220, 231, 244, 0.55)"
        }}
      />

      <Container maxWidth="sm" sx={{ position: "relative", textAlign: "center" }}>
        <Box sx={{ display: "inline-flex", color: "primary.dark", mb: 3 }}>
          <BrandMark size={44} />
        </Box>
        <Typography
          sx={{
            fontFamily: '"Bricolage Grotesque", sans-serif',
            fontWeight: 700,
            fontSize: "clamp(4.5rem, 16vw, 7.5rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.04em",
            color: brand.blue
          }}
        >
          404
        </Typography>
        <Typography variant="h4" component="h1" sx={{ mt: 2, mb: 1.5 }}>
          Esta rama todavía no existe
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          La página que buscas no está disponible o ha cambiado de sitio. Puedes volver al
          inicio y seguir explorando.
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            component={RouterLink}
            to={primaryTo}
            variant="contained"
            size="large"
            startIcon={<ArrowBackRoundedIcon />}
          >
            {primaryLabel}
          </Button>
          <Button component={RouterLink} to="/guide" variant="outlined" size="large">
            Ver guía de uso
          </Button>
        </Box>
      </Container>
    </Box>
  )
}
