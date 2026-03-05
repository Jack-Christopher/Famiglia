import { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { getTrees, createTree } from "@/services/api/tree"
import {
  Container,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  CardActionArea,
  Grid,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from "@mui/material"
import LogoutIcon from "@mui/icons-material/Logout"
import AddIcon from "@mui/icons-material/Add"
import FamilyRestroomRoundedIcon from "@mui/icons-material/FamilyRestroomRounded"
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded"

interface Tree {
  _id: string
  name: string
  description?: string
  is_public: boolean
}

export default function DashboardPage() {
  const [trees, setTrees] = useState<Tree[]>([])
  const [loading, setLoading] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [newTreeName, setNewTreeName] = useState("")
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const { authUser, logout } = useAuthStore()

  const loadTrees = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getTrees()
      if (res.success) {
        setTrees(res.data || [])
      }
    } catch (err) {
      console.error("Failed to load trees", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (authUser?.token) {
      loadTrees()
    }
  }, [authUser?.token, loadTrees])

  const handleOpenCreate = () => {
    setNewTreeName("")
    setCreateOpen(true)
  }

  const handleCreateTree = async () => {
    const name = newTreeName.trim()
    if (!name) return
    setCreating(true)
    try {
      const res = await createTree({ name })
      if (res.success) {
        setCreateOpen(false)
        setNewTreeName("")
        navigate(`/tree/${res.data._id}`)
      }
    } catch (err) {
      console.error("Failed to create tree", err)
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <FamilyRestroomRoundedIcon sx={{ fontSize: 28, opacity: 0.95 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Famiglia
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {authUser?.fullname || authUser?.email}
            </Typography>
            <IconButton color="inherit" size="small" onClick={logout} aria-label="Cerrar sesión">
              <LogoutIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          background: "linear-gradient(180deg, #f1f5f9 0%, #f8fafc 50%)",
          minHeight: "calc(100vh - 64px)",
          py: 4
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} color="text.primary" sx={{ letterSpacing: "-0.02em" }}>
                Tus árboles
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Crea y edita tus árboles genealógicos
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{ borderRadius: 2 }}
            >
              Crear árbol nuevo
            </Button>
          </Box>

          {loading ? (
            <Typography color="text.secondary">Cargando…</Typography>
          ) : trees.length === 0 ? (
            <Card
              sx={{
                textAlign: "center",
                py: 6,
                px: 3,
                borderRadius: 3,
                border: "2px dashed",
                borderColor: "divider",
                bgcolor: "background.paper"
              }}
            >
              <FamilyRestroomRoundedIcon sx={{ fontSize: 64, color: "action.hover", mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Aún no tienes árboles
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 360, mx: "auto" }}>
                Crea tu primer árbol genealógico y empieza a añadir personas y relaciones.
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
                Crear mi primer árbol
              </Button>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {trees.map((tree) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={tree._id}>
                  <Card sx={{ height: "100%", borderRadius: 2 }}>
                    <CardActionArea
                      onClick={() => navigate(`/tree/${tree._id}`)}
                      sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", p: 2 }}
                    >
                      <CardContent sx={{ flex: 1, "&:last-child": { pb: 2 } }}>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                          {tree.name}
                        </Typography>
                        {tree.description && (
                          <Typography variant="body2" color="text.secondary">
                            {tree.description}
                          </Typography>
                        )}
                      </CardContent>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", pr: 1, pb: 1 }}>
                        <Button size="small" endIcon={<OpenInNewRoundedIcon />} color="primary">
                          Abrir
                        </Button>
                      </Box>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      <Dialog open={createOpen} onClose={() => !creating && setCreateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Nuevo árbol genealógico</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Nombre del árbol"
            value={newTreeName}
            onChange={(e) => setNewTreeName(e.target.value)}
            margin="normal"
            placeholder="Ej. Familia García"
            disabled={creating}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateOpen(false)} disabled={creating}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleCreateTree} disabled={!newTreeName.trim() || creating}>
            {creating ? "Creando…" : "Crear"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
