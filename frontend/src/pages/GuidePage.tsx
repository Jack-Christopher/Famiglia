import { Box, Button, Container, Grid, Link, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded"
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded"
import CheckRoundedIcon from "@mui/icons-material/CheckRounded"
import PublicHeader from "@/components/PublicHeader"
import PublicFooter from "@/components/PublicFooter"
import { useAuthStore } from "@/store/authStore"
import { brand } from "@/theme"
import {
  ROLE_COLORS,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  ROLE_ORDER
} from "@/utils/roles"

const TOC = [
  { id: "primeros-pasos", label: "Primeros pasos" },
  { id: "roles", label: "Roles y permisos" },
  { id: "sugerencias", label: "Sugerencias" },
  { id: "mapa", label: "Mapa y layouts" },
  { id: "importar-exportar", label: "Importar y exportar" },
  { id: "cuenta", label: "Tu cuenta" }
]

const LAYOUTS = [
  {
    name: "Jerárquico",
    description:
      "Coloca las generaciones por niveles para leer el árbol de arriba abajo. Es el punto de partida recomendado."
  },
  {
    name: "Radial",
    description:
      "Distribuye las personas en anillos alrededor del centro. Útil para ver ramas amplias de un vistazo."
  },
  {
    name: "De fuerza",
    description:
      "Agrupa a las personas según sus conexiones. Funciona bien cuando el árbol todavía no tiene una jerarquía clara."
  }
]

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <Typography
      id={`${id}-title`}
      variant="h3"
      component="h2"
      sx={{ mb: 2, scrollMarginTop: 96 }}
    >
      {children}
    </Typography>
  )
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <Box component="li" sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}>
      <CheckRoundedIcon sx={{ fontSize: 18, color: "primary.main", mt: 0.35, flexShrink: 0 }} />
      <Typography variant="body1" color="text.secondary">
        {children}
      </Typography>
    </Box>
  )
}

export default function GuidePage() {
  const authUser = useAuthStore((s) => s.authUser)

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <PublicHeader />

      <Box component="main">
        <Box
          sx={{
            bgcolor: brand.blueDark,
            color: "#FFFDF8",
            py: { xs: 6, md: 8 },
            position: "relative",
            overflow: "hidden"
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              right: { xs: -170, md: -60 },
              top: { xs: -170, md: -190 },
              width: 420,
              height: 420,
              borderRadius: "50%",
              border: "56px solid rgba(224, 163, 62, 0.12)",
              pointerEvents: "none"
            }}
          />
          <Container maxWidth="lg" sx={{ position: "relative" }}>
            <Link
              component={RouterLink}
              to={authUser ? "/dashboard" : "/"}
              underline="none"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                color: brand.gold,
                fontWeight: 600,
                fontSize: "0.9rem",
                mb: 2.5
              }}
            >
              <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
              {authUser ? "Volver a mis árboles" : "Volver al inicio"}
            </Link>
            <Typography variant="h1" sx={{ color: "#FFFDF8", fontSize: { xs: "2.4rem", md: "3.4rem" } }}>
              Guía de uso
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: "rgba(255, 254, 250, 0.8)", mt: 2.5, maxWidth: 600, fontSize: "1.08rem" }}
            >
              Todo lo necesario para empezar, invitar a tu familia y cuidar el árbol sin perder
              el control de lo que cada persona puede hacer.
            </Typography>
          </Container>
        </Box>

        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
          <Grid container spacing={{ xs: 4, md: 7 }}>
            <Grid size={{ xs: 12, md: 3 }}>
              <Box
                component="nav"
                aria-label="Contenido de la guía"
                sx={{
                  position: { md: "sticky" },
                  top: { md: 96 },
                  p: { xs: 2, md: 0 },
                  bgcolor: { xs: "background.paper", md: "transparent" },
                  border: { xs: "1px solid rgba(29, 78, 137, 0.12)", md: "none" },
                  borderRadius: { xs: 3, md: 0 }
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                  En esta guía
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    listStyle: "none",
                    m: 0,
                    p: 0,
                    display: "flex",
                    flexDirection: { xs: "row", md: "column" },
                    flexWrap: "wrap",
                    gap: { xs: 0.5, md: 0.25 }
                  }}
                >
                  {TOC.map((item) => (
                    <Box component="li" key={item.id}>
                      <Link
                        href={`#${item.id}`}
                        underline="none"
                        sx={{
                          display: "block",
                          px: 1.25,
                          py: 0.9,
                          borderRadius: 2,
                          color: "text.secondary",
                          fontWeight: 500,
                          fontSize: "0.93rem",
                          "&:hover": { color: "primary.main", bgcolor: "rgba(29, 78, 137, 0.06)" }
                        }}
                      >
                        {item.label}
                      </Link>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 9 }}>
              <Box sx={{ display: "grid", gap: { xs: 7, md: 9 } }}>
                <Box component="section" id="primeros-pasos" aria-labelledby="primeros-pasos-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="primeros-pasos">Primeros pasos</SectionTitle>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5 }}>
                    Tu cuenta empieza sin árboles. Desde el panel principal puedes crear el
                    primero y ponerle el nombre de tu familia.
                  </Typography>
                  <Box component="ol" sx={{ m: 0, pl: 2.5, display: "grid", gap: 1.5 }}>
                    <Typography component="li" variant="body1" color="text.secondary">
                      Crea un árbol desde <strong>Mis árboles</strong> y ábrelo.
                    </Typography>
                    <Typography component="li" variant="body1" color="text.secondary">
                      Pulsa el botón <strong>+</strong> para añadir a las primeras personas con
                      su nombre, fechas, género y notas.
                    </Typography>
                    <Typography component="li" variant="body1" color="text.secondary">
                      Conecta dos personas arrastrando desde un lateral o el extremo de una
                      tarjeta hasta otra. Elige el tipo de relación: padre, madre, pareja,
                      hermano, tutor y más.
                    </Typography>
                    <Typography component="li" variant="body1" color="text.secondary">
                      Si unes a una pareja, aparece un nodo de unión entre ambos. Conéctalo con
                      una persona para añadirla como hija de los dos.
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      mt: 3.5,
                      p: 2.5,
                      borderRadius: 3,
                      bgcolor: brand.mist,
                      border: "1px solid rgba(29, 78, 137, 0.12)"
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      <strong>Consejo:</strong> no hace falta tenerlo todo desde el principio.
                      Empieza por ti y añade recuerdos o fechas cuando los vayas confirmando con
                      tu familia.
                    </Typography>
                  </Box>
                </Box>

                <Box component="section" id="roles" aria-labelledby="roles-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="roles">Roles y permisos</SectionTitle>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    El propietario del árbol puede invitar a otros usuarios por correo y asignar
                    un rol. Los permisos se pueden cambiar o retirar en cualquier momento desde
                    el botón de miembros.
                  </Typography>
                  <Box
                    sx={{
                      border: "1px solid rgba(29, 78, 137, 0.12)",
                      borderRadius: 3,
                      bgcolor: "background.paper",
                      overflow: "hidden"
                    }}
                  >
                    {ROLE_ORDER.map((role, index) => (
                      <Box
                        key={role}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
                          gap: { xs: 1, sm: 2 },
                          alignItems: { sm: "center" },
                          px: { xs: 2.5, sm: 3 },
                          py: 2.25,
                          borderTop: index === 0 ? "none" : "1px solid rgba(29, 78, 137, 0.10)"
                        }}
                      >
                        <Box>
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 999,
                              bgcolor: ROLE_COLORS[role].bg,
                              color: ROLE_COLORS[role].fg,
                              border: `1px solid ${ROLE_COLORS[role].border}`,
                              fontSize: "0.8rem",
                              fontWeight: 700
                            }}
                          >
                            {ROLE_LABELS[role]}
                          </Box>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {ROLE_DESCRIPTIONS[role]}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

                <Box component="section" id="sugerencias" aria-labelledby="sugerencias-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="sugerencias">Sugerencias</SectionTitle>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5 }}>
                    Los lectores solo consultan el árbol. Un sugestor puede proponer cambios sin
                    modificarlo directamente:
                  </Typography>
                  <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.25 }}>
                    <Bullet>Añadir una persona nueva.</Bullet>
                    <Bullet>Editar los datos de una persona existente.</Bullet>
                    <Bullet>Crear una relación entre dos personas.</Bullet>
                    <Bullet>Eliminar una persona o una relación.</Bullet>
                  </Box>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 2.5 }}>
                    Cada propuesta queda como <strong>pendiente</strong>. Un editor, administrador
                    o propietario puede aprobarla para aplicarla al árbol o rechazarla. Si dos
                    personas intentan aprobar la misma sugerencia, solo la primera se aplica; la
                    otra recibe un aviso de que ya fue revisada.
                  </Typography>
                </Box>

                <Box component="section" id="mapa" aria-labelledby="mapa-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="mapa">Mapa y layouts</SectionTitle>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Puedes arrastrar las personas libremente: la posición se guarda
                    automáticamente. Si prefieres reorganizar todo, elige uno de los layouts del
                    selector situado sobre el lienzo y pulsa recalcular.
                  </Typography>
                  <Box sx={{ display: "grid", gap: 1.5 }}>
                    {LAYOUTS.map((layout) => (
                      <Box
                        key={layout.name}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "150px 1fr" },
                          gap: { xs: 0.5, sm: 2 },
                          p: 2.5,
                          borderRadius: 3,
                          bgcolor: "background.paper",
                          border: "1px solid rgba(29, 78, 137, 0.12)"
                        }}
                      >
                        <Typography variant="subtitle2">{layout.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {layout.description}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

                <Box component="section" id="importar-exportar" aria-labelledby="importar-exportar-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="importar-exportar">Importar y exportar</SectionTitle>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5 }}>
                    El icono de descarga guarda todo el árbol en un archivo{" "}
                    <Box component="code" sx={{ px: 0.75, py: 0.25, borderRadius: 1, bgcolor: "rgba(29, 78, 137, 0.08)", fontSize: "0.85em" }}>
                      .json
                    </Box>{" "}
                    con formato <strong>famiglia-tree</strong>. Incluye personas, relaciones y
                    posiciones del mapa.
                  </Typography>
                  <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.25 }}>
                    <Bullet>Solo los editores o roles superiores pueden importar.</Bullet>
                    <Bullet>El archivo se valida completo antes de modificar el árbol.</Bullet>
                    <Bullet>
                      Si hay IDs duplicados, relaciones imposibles o ciclos de parentesco, no se
                      aplica ningún cambio.
                    </Bullet>
                    <Bullet>
                      Al confirmar se reemplazan las personas y relaciones actuales. Puedes
                      descargar una copia de seguridad desde el mismo diálogo.
                    </Bullet>
                  </Box>
                </Box>

                <Box component="section" id="cuenta" aria-labelledby="cuenta-title" sx={{ scrollMarginTop: 96 }}>
                  <SectionTitle id="cuenta">Tu cuenta</SectionTitle>
                  <Typography variant="body1" color="text.secondary">
                    Tu sesión se guarda en este navegador para que no tengas que iniciar sesión
                    cada vez. Al cerrar sesión desde el panel principal se borra la sesión del
                    dispositivo. Puedes pertenecer a varios árboles: los propios aparecen con la
                    etiqueta <strong>Propietario</strong> y los compartidos con el rol que te
                    hayan asignado.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 2,
                    p: { xs: 3, sm: 4 },
                    borderRadius: 4,
                    bgcolor: "background.paper",
                    border: "1px solid rgba(29, 78, 137, 0.12)"
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 240 }}>
                    <Typography variant="h5" component="h3" sx={{ mb: 0.75 }}>
                      ¿Listo para empezar?
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {authUser
                        ? "Vuelve a tus árboles y sigue construyendo la historia."
                        : "Crea tu cuenta y empieza con la primera persona de tu familia."}
                    </Typography>
                  </Box>
                  <Button
                    component={RouterLink}
                    to={authUser ? "/dashboard" : "/register"}
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                  >
                    {authUser ? "Ir a mis árboles" : "Crear mi árbol"}
                  </Button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <PublicFooter />
    </Box>
  )
}
