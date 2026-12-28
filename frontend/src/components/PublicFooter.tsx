import { Box, Container, Link, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import BrandMark from "./BrandMark"

export default function PublicFooter() {
  const year = new Date().getFullYear()
  return (
    <Box component="footer" sx={{ borderTop: "1px solid rgba(29, 78, 137, 0.12)", bgcolor: "background.paper" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 5 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            gap: 3
          }}
        >
          <Box sx={{ maxWidth: 320 }}>
            <Box component={RouterLink} to="/" sx={{ display: "inline-flex", color: "primary.dark", textDecoration: "none" }}>
              <BrandMark size={34} />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Un lugar tranquilo para reunir la historia de tu familia y decidir juntos cómo contarla.
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: { xs: 4, sm: 7 }, flexWrap: "wrap" }}>
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Descubre
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Link component={RouterLink} to="/#como-funciona" color="text.secondary" underline="hover" variant="body2">
                  Cómo funciona
                </Link>
                <Link component={RouterLink} to="/#funciones" color="text.secondary" underline="hover" variant="body2">
                  Funciones
                </Link>
                <Link component={RouterLink} to="/#preguntas" color="text.secondary" underline="hover" variant="body2">
                  Preguntas frecuentes
                </Link>
              </Box>
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Empieza
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Link component={RouterLink} to="/guide" color="text.secondary" underline="hover" variant="body2">
                  Guía de uso
                </Link>
                <Link component={RouterLink} to="/register" color="text.secondary" underline="hover" variant="body2">
                  Crear una cuenta
                </Link>
                <Link component={RouterLink} to="/login" color="text.secondary" underline="hover" variant="body2">
                  Iniciar sesión
                </Link>
              </Box>
            </Box>
          </Box>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 4 }}>
          © {year} Famiglia. Tu árbol, tus datos.
        </Typography>
      </Container>
    </Box>
  )
}
