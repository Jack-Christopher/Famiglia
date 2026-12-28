import { useEffect, useState } from "react"
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Typography
} from "@mui/material"
import { Link as RouterLink, useLocation } from "react-router-dom"
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded"
import CheckRoundedIcon from "@mui/icons-material/CheckRounded"
import LockOutlinedIcon from "@mui/icons-material/LockOutlined"
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined"
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined"
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded"
import PublicHeader from "@/components/PublicHeader"
import PublicFooter from "@/components/PublicFooter"
import FamilyTreePreview from "@/components/landing/FamilyTreePreview"
import { useAuthStore } from "@/store/authStore"
import { brand } from "@/theme"
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_ORDER } from "@/utils/roles"

const STEPS = [
  {
    title: "Crea tu árbol y empieza por ti",
    description:
      "Añade a las primeras personas con sus fechas, notas y fotos. Si ya tenías un árbol en otro sitio, puedes importarlo desde un archivo JSON."
  },
  {
    title: "Conecta las relaciones",
    description:
      "Padres, hijos, parejas, hermanos y más. Famiglia organiza el mapa por ti con layouts jerárquicos, radiales o de fuerza que puedes recalcular cuando quieras."
  },
  {
    title: "Invita a tu familia",
    description:
      "Decide quién solo mira, quién propone cambios y quién edita. Las sugerencias quedan pendientes hasta que alguien con permisos las aprueba."
  }
]

const FAQS = [
  {
    question: "¿Famiglia es gratis?",
    answer:
      "Sí. Crear tu cuenta, construir tus árboles e invitar a tu familia no tiene coste."
  },
  {
    question: "¿Quién puede ver o cambiar mi árbol?",
    answer:
      "Solo las personas que invites. Cada miembro tiene un rol claro: lector, sugestor, editor o administrador. El propietario conserva el control total y puede cambiar o retirar permisos."
  },
  {
    question: "¿Cómo funcionan las sugerencias?",
    answer:
      "Un sugestor puede proponer nuevas personas, relaciones o cambios sobre lo que ya existe. La propuesta no se aplica directamente: un editor, administrador o propietario la revisa y decide si la aprueba o la rechaza."
  },
  {
    question: "¿Puedo llevarme mi árbol o recuperarlo?",
    answer:
      "Puedes exportar tu árbol completo a un archivo JSON en cualquier momento. Antes de una importación que reemplaza datos puedes descargar una copia, y si la validación falla el árbol anterior se conserva intacto."
  },
  {
    question: "¿Necesito instalar algo?",
    answer:
      "No. Famiglia funciona en el navegador y se adapta a móvil, tableta y escritorio."
  }
]

const TRUST_POINTS = [
  "Empieza gratis, sin tarjeta",
  "Permisos claros para cada persona",
  "Exporta tu árbol en JSON cuando quieras"
]

export default function LandingPage() {
  const authUser = useAuthStore((s) => s.authUser)
  const { hash } = useLocation()
  const [expandedFaq, setExpandedFaq] = useState<string | false>("panel-0")
  const primaryHref = authUser ? "/dashboard" : "/register"
  const primaryLabel = authUser ? "Ir a mis árboles" : "Crear mi árbol"

  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [hash])

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", overflowX: "hidden" }}>
      <PublicHeader />

      <Box component="main">
        {/* Hero */}
        <Box
          sx={{
            position: "relative",
            pt: { xs: 6, sm: 8, md: 10 },
            pb: { xs: 7, sm: 8, md: 11 },
            overflow: "hidden"
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: { xs: -130, md: -180 },
              right: { xs: -160, md: -120 },
              width: { xs: 380, md: 560 },
              height: { xs: 380, md: 560 },
              borderRadius: "50%",
              border: { xs: "48px solid rgba(29, 78, 137, 0.06)", md: "72px solid rgba(29, 78, 137, 0.06)" },
              pointerEvents: "none"
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              bottom: { xs: -180, md: -260 },
              left: { xs: -200, md: -150 },
              width: { xs: 420, md: 620 },
              height: { xs: 420, md: 620 },
              borderRadius: "50%",
              bgcolor: "rgba(220, 231, 244, 0.55)",
              pointerEvents: "none"
            }}
          />

          <Container maxWidth="lg" sx={{ position: "relative" }}>
            <Grid container spacing={{ xs: 6, md: 5 }} alignItems="center">
              <Grid size={{ xs: 12, md: 6.2 }}>
                <Box className="landing-enter">
                  <Typography variant="h1" sx={{ maxWidth: 620 }}>
                    El árbol que crece con toda tu familia.
                  </Typography>
                </Box>
                <Typography
                  className="landing-enter landing-enter-delay-1"
                  variant="body1"
                  color="text.secondary"
                  sx={{ mt: 3, fontSize: { xs: "1.04rem", md: "1.15rem" }, maxWidth: 540 }}
                >
                  Famiglia reúne nombres, fechas, fotos y recuerdos en un árbol genealógico
                  colaborativo. Invita a quienes comparten la historia, revisa sus aportes y
                  conserva todo para las próximas generaciones.
                </Typography>

                <Box
                  className="landing-enter landing-enter-delay-2"
                  sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mt: 4 }}
                >
                  <Button
                    component={RouterLink}
                    to={primaryHref}
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{ px: 3, py: 1.4 }}
                  >
                    {primaryLabel}
                  </Button>
                  <Button
                    component={RouterLink}
                    to={authUser ? "/guide" : "/login"}
                    variant="outlined"
                    size="large"
                    color="primary"
                    sx={{ px: 3, py: 1.4, bgcolor: "rgba(255, 254, 250, 0.5)" }}
                  >
                    {authUser ? "Ver guía de uso" : "Ya tengo cuenta"}
                  </Button>
                </Box>

                <Box
                  className="landing-enter landing-enter-delay-3"
                  component="ul"
                  sx={{ listStyle: "none", p: 0, m: 0, mt: 4, display: "grid", gap: 1.2 }}
                >
                  {TRUST_POINTS.map((point) => (
                    <Box
                      component="li"
                      key={point}
                      sx={{ display: "flex", alignItems: "center", gap: 1.2 }}
                    >
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          bgcolor: brand.mist,
                          color: brand.blue,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0
                        }}
                      >
                        <CheckRoundedIcon sx={{ fontSize: 15 }} />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                        {point}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Grid>

              <Grid size={{ xs: 12, md: 5.8 }}>
                <FamilyTreePreview />
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* How it works */}
        <Box
          component="section"
          id="como-funciona"
          sx={{
            py: { xs: 8, md: 11 },
            bgcolor: "background.paper",
            borderTop: "1px solid rgba(29, 78, 137, 0.10)",
            borderBottom: "1px solid rgba(29, 78, 137, 0.10)",
            scrollMarginTop: 80
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={{ xs: 5, md: 8 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Typography variant="h2">De una foto antigua a un árbol vivo.</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 2.5, maxWidth: 400 }}>
                  No necesitas saber genealogía ni manejar hojas de cálculo. Empieza con lo que
                  recuerdas y ve sumando piezas con tu familia.
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, md: 8 }}>
                <Box sx={{ position: "relative" }}>
                  {STEPS.map((step, index) => {
                    const isLast = index === STEPS.length - 1
                    return (
                      <Box
                        key={step.title}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "44px 1fr",
                          columnGap: 2.5,
                          pb: isLast ? 0 : 4.5,
                          position: "relative"
                        }}
                      >
                        {!isLast && (
                          <Box
                            aria-hidden="true"
                            sx={{
                              position: "absolute",
                              left: 21,
                              top: 44,
                              bottom: 0,
                              width: "2px",
                              bgcolor: "rgba(29, 78, 137, 0.16)"
                            }}
                          />
                        )}
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: '"Bricolage Grotesque", sans-serif',
                            fontWeight: 700,
                            fontSize: "0.95rem",
                            bgcolor: index === 1 ? "#F6E7CF" : brand.mist,
                            color: index === 1 ? brand.amberDark : brand.blueDark,
                            position: "relative",
                            zIndex: 1
                          }}
                        >
                          0{index + 1}
                        </Box>
                        <Box sx={{ pt: 0.25 }}>
                          <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                            {step.title}
                          </Typography>
                          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560 }}>
                            {step.description}
                          </Typography>
                        </Box>
                      </Box>
                    )
                  })}
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Features */}
        <Box
          component="section"
          id="funciones"
          sx={{ py: { xs: 8, md: 11 }, scrollMarginTop: 80 }}
        >
          <Container maxWidth="lg">
            <Box sx={{ maxWidth: 700, mb: { xs: 5, md: 7 } }}>
              <Typography variant="h2">Colaborar sin pisar la historia de nadie.</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 2.5, fontSize: "1.08rem" }}>
                Invita a tu familia sin perder el control. Cada aporte tiene un camino claro y
                tus datos siempre se quedan contigo.
              </Typography>
            </Box>

            {/* Permissions feature */}
            <Box
              sx={{
                bgcolor: brand.blueDark,
                color: "#FFFDF8",
                borderRadius: { xs: 3, md: 5 },
                p: { xs: 3, sm: 4.5, md: 6 },
                position: "relative",
                overflow: "hidden"
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  position: "absolute",
                  right: { xs: -120, md: -60 },
                  top: { xs: -120, md: -150 },
                  width: 360,
                  height: 360,
                  borderRadius: "50%",
                  border: "44px solid rgba(224, 163, 62, 0.10)",
                  pointerEvents: "none"
                }}
              />
              <Grid container spacing={{ xs: 4, md: 6 }} sx={{ position: "relative" }}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "rgba(255, 255, 255, 0.10)",
                      color: brand.gold,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2.5
                    }}
                  >
                    <LockOutlinedIcon />
                  </Box>
                  <Typography variant="h3" component="h3" sx={{ color: "#FFFDF8" }}>
                    Permisos que se entienden de un vistazo.
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "rgba(255, 254, 250, 0.78)", mt: 2.5, maxWidth: 380 }}
                  >
                    Tú decides hasta dónde llega cada persona. Los roles son sencillos, visibles
                    en todo momento y se pueden cambiar desde el propio árbol.
                  </Typography>
                  <Button
                    component={RouterLink}
                    to="/guide"
                    variant="text"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{
                      mt: 2.5,
                      px: 0,
                      color: brand.gold,
                      "&:hover": { bgcolor: "transparent", color: "#FFFDF8" }
                    }}
                  >
                    Conocer los roles en detalle
                  </Button>
                </Grid>

                <Grid size={{ xs: 12, md: 7 }}>
                  <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {ROLE_ORDER.map((role) => (
                      <Box
                        component="li"
                        key={role}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "132px 1fr" },
                          gap: { xs: 0.5, sm: 2 },
                          py: 2,
                          borderTop: "1px solid rgba(255, 254, 250, 0.14)",
                          alignItems: "baseline"
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          sx={{
                            color: role === "owner" ? brand.gold : "#FFFDF8",
                            fontWeight: 700
                          }}
                        >
                          {ROLE_LABELS[role]}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "rgba(255, 254, 250, 0.76)" }}
                        >
                          {ROLE_DESCRIPTIONS[role]}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Grid>
              </Grid>
            </Box>

            {/* Suggestions + Data */}
            <Grid container spacing={3} sx={{ mt: { xs: 3, md: 4 } }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    height: "100%",
                    bgcolor: "background.paper",
                    border: "1px solid rgba(29, 78, 137, 0.12)",
                    borderRadius: 4,
                    p: { xs: 3, md: 4 }
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "#F6E7CF",
                      color: brand.amberDark,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2.5
                    }}
                  >
                    <LightbulbOutlinedIcon />
                  </Box>
                  <Typography variant="h4" component="h3">
                    Sugerencias antes de cambiar el árbol.
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
                    Quien acompaña la historia desde fuera puede proponer altas, ediciones o
                    bajas. Nada se aplica hasta que un editor lo revisa.
                  </Typography>

                  <Box
                    aria-hidden="true"
                    sx={{
                      mt: 3.5,
                      p: 2.25,
                      borderRadius: 3,
                      bgcolor: brand.linen,
                      border: "1px solid rgba(29, 78, 137, 0.12)"
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                      <Typography variant="subtitle2">Añadir a Sofía Vidal</Typography>
                      <Chip
                        label="Pendiente"
                        size="small"
                        sx={{ bgcolor: "#F6E7CF", color: brand.amberDark, height: 24 }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                      Sugerido por Marta · hija de Lucía y Mateo
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                      <Box
                        component="span"
                        sx={{
                          px: 1.5,
                          py: 0.6,
                          borderRadius: 2,
                          bgcolor: brand.blue,
                          color: "#FFFDF8",
                          fontSize: "0.78rem",
                          fontWeight: 700
                        }}
                      >
                        Aprobar
                      </Box>
                      <Box
                        component="span"
                        sx={{
                          px: 1.5,
                          py: 0.6,
                          borderRadius: 2,
                          border: "1px solid rgba(29, 78, 137, 0.22)",
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          fontWeight: 600
                        }}
                      >
                        Rechazar
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    height: "100%",
                    bgcolor: brand.mist,
                    border: "1px solid rgba(29, 78, 137, 0.12)",
                    borderRadius: 4,
                    p: { xs: 3, md: 4 }
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "rgba(255, 254, 250, 0.72)",
                      color: brand.blue,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2.5
                    }}
                  >
                    <FileDownloadOutlinedIcon />
                  </Box>
                  <Typography variant="h4" component="h3">
                    Tus datos viajan contigo.
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
                    Exporta todo el árbol a un archivo JSON legible. Al importar, validamos cada
                    persona y relación antes de tocar nada: si algo falla, tu árbol actual se
                    conserva.
                  </Typography>

                  <Box
                    aria-hidden="true"
                    sx={{
                      mt: 3.5,
                      p: 2.25,
                      borderRadius: 3,
                      bgcolor: "rgba(255, 254, 250, 0.78)",
                      border: "1px solid rgba(29, 78, 137, 0.12)"
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        fontFamily: 'ui-monospace, "Cascadia Code", monospace',
                        color: brand.blueDark,
                        fontWeight: 600,
                        mb: 1.5
                      }}
                    >
                      familia-vidal.famiglia.json
                    </Typography>
                    {["Personas y relaciones validadas", "Posiciones del mapa incluidas", "Copia previa antes de reemplazar"].map(
                      (item) => (
                        <Box
                          key={item}
                          sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.45 }}
                        >
                          <CheckRoundedIcon sx={{ fontSize: 17, color: brand.blue }} />
                          <Typography variant="body2" color="text.secondary">
                            {item}
                          </Typography>
                        </Box>
                      )
                    )}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* FAQ */}
        <Box
          component="section"
          id="preguntas"
          sx={{
            py: { xs: 8, md: 11 },
            bgcolor: "background.paper",
            borderTop: "1px solid rgba(29, 78, 137, 0.10)",
            borderBottom: "1px solid rgba(29, 78, 137, 0.10)",
            scrollMarginTop: 80
          }}
        >
          <Container maxWidth="md">
            <Typography variant="h2" sx={{ textAlign: "center" }}>
              Preguntas frecuentes
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: "center", mt: 2, mb: 5 }}>
              Lo esencial antes de empezar a construir tu árbol.
            </Typography>

            {FAQS.map((faq, index) => {
              const panelId = `panel-${index}`
              return (
                <Accordion
                  key={faq.question}
                  expanded={expandedFaq === panelId}
                  onChange={(_, isExpanded) => setExpandedFaq(isExpanded ? panelId : false)}
                  disableGutters
                  elevation={0}
                  sx={{
                    bgcolor: "transparent",
                    borderBottom: "1px solid rgba(29, 78, 137, 0.12)",
                    "&:before": { display: "none" },
                    "&.Mui-expanded": { m: 0 }
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreRoundedIcon />}
                    aria-controls={`${panelId}-content`}
                    id={`${panelId}-header`}
                    sx={{
                      px: 0,
                      minHeight: 64,
                      "& .MuiAccordionSummary-content": { my: 2 }
                    }}
                  >
                    <Typography variant="h6" component="h3" fontWeight={600}>
                      {faq.question}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 0, pb: 3 }}>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 640 }}>
                      {faq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              )
            })}
          </Container>
        </Box>

        {/* Final CTA */}
        <Box component="section" sx={{ py: { xs: 7, md: 10 } }}>
          <Container maxWidth="lg">
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                bgcolor: brand.blue,
                color: "#FFFDF8",
                borderRadius: { xs: 3, md: 5 },
                px: { xs: 3, sm: 5, md: 8 },
                py: { xs: 5, sm: 6, md: 8 },
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                gap: 4
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  position: "absolute",
                  right: { xs: -150, md: -80 },
                  top: { xs: -140, md: -160 },
                  width: 360,
                  height: 360,
                  borderRadius: "50%",
                  border: "50px solid rgba(255, 254, 250, 0.08)",
                  pointerEvents: "none"
                }}
              />
              <Box sx={{ position: "relative", maxWidth: 560 }}>
                <Typography variant="h2" sx={{ color: "#FFFDF8" }}>
                  Empieza por una persona. El resto vendrá.
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: "rgba(255, 254, 250, 0.8)", mt: 2, fontSize: "1.05rem" }}
                >
                  Crea tu árbol, invita a tu familia y deja que la historia se complete entre
                  todos.
                </Typography>
              </Box>
              <Box
                sx={{
                  position: "relative",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                  flexShrink: 0
                }}
              >
                <Button
                  component={RouterLink}
                  to={primaryHref}
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardRoundedIcon />}
                  sx={{
                    bgcolor: "#FFFDF8",
                    color: brand.blueDark,
                    px: 3,
                    py: 1.4,
                    "&:hover": { bgcolor: brand.mist }
                  }}
                >
                  {primaryLabel}
                </Button>
                {!authUser && (
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    size="large"
                    sx={{
                      color: "#FFFDF8",
                      borderColor: "rgba(255, 254, 250, 0.5)",
                      px: 3,
                      py: 1.4,
                      "&:hover": {
                        borderColor: "#FFFDF8",
                        bgcolor: "rgba(255, 254, 250, 0.08)"
                      }
                    }}
                  >
                    Iniciar sesión
                  </Button>
                )}
              </Box>
            </Box>
          </Container>
        </Box>
      </Box>

      <PublicFooter />
    </Box>
  )
}
