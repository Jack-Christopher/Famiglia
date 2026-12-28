import { useCallback, useEffect, useMemo, useState } from "react"
import { Link as RouterLink, useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { getTrees, createTree, updateTree, deleteTree, type TreeSummary } from "@/services/api/tree"
import type { TreeRole } from "@/services/api/treeMember"
import { useSnackbar } from "@/contexts/SnackbarContext"
import BrandMark from "@/components/BrandMark"
import ConfirmDialog from "@/components/ConfirmDialog"
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Skeleton,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Tooltip,
  Typography
} from "@mui/material"
import AddIcon from "@mui/icons-material/Add"
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded"
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded"
import EditOutlinedIcon from "@mui/icons-material/EditRounded"
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded"
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded"
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded"
import SearchRoundedIcon from "@mui/icons-material/SearchRounded"
import { brand } from "@/theme"
import { getErrorMessage } from "@/utils/errors"
import { ROLE_COLORS, ROLE_LABELS } from "@/utils/roles"

type TreeFilter = "all" | "owned" | "shared"

function formatDate(value?: string): string {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date)
}

function initialsOf(name?: string): string {
  if (!name) return "?"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

export default function DashboardPage() {
  const [trees, setTrees] = useState<TreeSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<TreeFilter>("all")
  const [createOpen, setCreateOpen] = useState(false)
  const [newTreeName, setNewTreeName] = useState("")
  const [newTreeDescription, setNewTreeDescription] = useState("")
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState("")
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuTree, setMenuTree] = useState<TreeSummary | null>(null)
  const [editTree, setEditTree] = useState<TreeSummary | null>(null)
  const [editName, setEditName] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editError, setEditError] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleteTreeTarget, setDeleteTreeTarget] = useState<TreeSummary | null>(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const { authUser, logout } = useAuthStore()
  const { showSuccess, showError } = useSnackbar()

  const loadTrees = useCallback(async () => {
    setLoading(true)
    setLoadError("")
    try {
      const res = await getTrees()
      if (res.success) {
        setTrees(res.data || [])
      }
    } catch (err: unknown) {
      const message = getErrorMessage(err, "No se pudieron cargar los árboles")
      setLoadError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTrees()
  }, [loadTrees])

  const ownedCount = useMemo(
    () => trees.filter((tree) => (tree.my_role ?? "owner") === "owner").length,
    [trees]
  )
  const sharedCount = trees.length - ownedCount

  const visibleTrees = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return trees
      .filter((tree) => {
        const isOwner = (tree.my_role ?? "owner") === "owner"
        if (filter === "owned" && !isOwner) return false
        if (filter === "shared" && isOwner) return false
        if (!normalized) return true
        return (
          tree.name.toLowerCase().includes(normalized) ||
          (tree.description || "").toLowerCase().includes(normalized)
        )
      })
      .sort((a, b) => {
        const aDate = new Date(a.updated_at || a.updatedAt || a.created_at || a.createdAt || 0).getTime()
        const bDate = new Date(b.updated_at || b.updatedAt || b.created_at || b.createdAt || 0).getTime()
        return bDate - aDate
      })
  }, [trees, query, filter])

  const handleOpenCreate = () => {
    setNewTreeName("")
    setNewTreeDescription("")
    setCreateError("")
    setCreateOpen(true)
  }

  const handleCreateTree = async () => {
    const name = newTreeName.trim()
    if (!name) return
    setCreating(true)
    setCreateError("")
    try {
      const res = await createTree({
        name,
        description: newTreeDescription.trim() || undefined
      })
      if (res.success && res.data?._id) {
        setCreateOpen(false)
        setNewTreeName("")
        setNewTreeDescription("")
        showSuccess("Árbol creado")
        navigate(`/tree/${res.data._id}`)
      }
    } catch (err: unknown) {
      setCreateError(getErrorMessage(err, "No se pudo crear el árbol"))
    } finally {
      setCreating(false)
    }
  }

  const openCardMenu = (event: React.MouseEvent<HTMLElement>, tree: TreeSummary) => {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
    setMenuTree(tree)
  }

  const closeCardMenu = () => {
    setMenuAnchor(null)
    setMenuTree(null)
  }

  const openEditDialog = (tree: TreeSummary) => {
    setEditTree(tree)
    setEditName(tree.name)
    setEditDescription(tree.description || "")
    setEditError("")
    closeCardMenu()
  }

  const handleSaveEdit = async () => {
    if (!editTree) return
    const name = editName.trim()
    if (!name) {
      setEditError("El nombre del árbol es obligatorio.")
      return
    }
    setSavingEdit(true)
    setEditError("")
    try {
      const res = await updateTree(editTree._id, {
        name,
        description: editDescription.trim()
      })
      if (res.success) {
        setTrees((prev) =>
          prev.map((tree) =>
            tree._id === editTree._id
              ? { ...tree, name: res.data?.name ?? name, description: editDescription.trim() }
              : tree
          )
        )
        showSuccess("Árbol actualizado")
        setEditTree(null)
      }
    } catch (err: unknown) {
      setEditError(getErrorMessage(err, "No se pudo actualizar el árbol"))
    } finally {
      setSavingEdit(false)
    }
  }

  const requestDeleteTree = (tree: TreeSummary) => {
    closeCardMenu()
    setDeleteTreeTarget(tree)
  }

  const handleDeleteTree = async () => {
    if (!deleteTreeTarget) return
    setDeleting(true)
    try {
      await deleteTree(deleteTreeTarget._id)
      setTrees((prev) => prev.filter((item) => item._id !== deleteTreeTarget._id))
      showSuccess("Árbol eliminado")
      setDeleteTreeTarget(null)
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo eliminar el árbol"))
    } finally {
      setDeleting(false)
    }
  }

  const userLabel = authUser?.fullname || authUser?.email || "Usuario"

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1.5, minHeight: 64 }}>
          <Box
            component={RouterLink}
            to="/dashboard"
            aria-label="Famiglia, mis árboles"
            sx={{ display: "inline-flex", color: "#FFFDF8", textDecoration: "none" }}
          >
            <BrandMark size={36} tone="light" withWordmark={false} />
            <Typography
              component="span"
              sx={{
                display: { xs: "none", sm: "inline" },
                ml: 1.25,
                fontFamily: '"Bricolage Grotesque", sans-serif',
                fontWeight: 700,
                fontSize: "1.25rem",
                letterSpacing: "-0.03em"
              }}
            >
              Famiglia
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title="Guía de uso">
            <IconButton
              component={RouterLink}
              to="/guide"
              color="inherit"
              aria-label="Abrir guía de uso"
            >
              <HelpOutlineRoundedIcon />
            </IconButton>
          </Tooltip>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: "0.78rem",
                fontWeight: 700,
                bgcolor: "rgba(224, 163, 62, 0.22)",
                color: brand.gold
              }}
              aria-hidden="true"
            >
              {initialsOf(authUser?.fullname || authUser?.email)}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ display: { xs: "none", sm: "block" }, color: "rgba(255, 254, 250, 0.9)", fontWeight: 500 }}
            >
              {userLabel}
            </Typography>
          </Box>

          <Tooltip title="Cerrar sesión">
            <IconButton
              color="inherit"
              onClick={() => {
                void logout()
              }}
              aria-label="Cerrar sesión"
            >
              <LogoutRoundedIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box sx={{ position: "relative", overflow: "hidden", py: { xs: 4, md: 6 }, minHeight: "calc(100vh - 64px)" }}>
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            top: -190,
            right: -160,
            width: 420,
            height: 420,
            borderRadius: "50%",
            border: "52px solid rgba(29, 78, 137, 0.05)",
            pointerEvents: "none"
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative" }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
              mb: 4
            }}
          >
            <Box>
              <Typography variant="h4" component="h1" sx={{ mb: 0.75 }}>
                Tus árboles
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Crea un árbol nuevo o continúa donde lo dejaste con tu familia.
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{ flexShrink: 0 }}
            >
              Crear árbol nuevo
            </Button>
          </Box>

          {loading ? (
            <Box>
              <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
                <Skeleton variant="rounded" width={270} height={44} />
                <Skeleton variant="rounded" width={260} height={44} />
              </Box>
              <Grid container spacing={3}>
                {[0, 1, 2].map((item) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item}>
                    <Skeleton variant="rounded" height={190} sx={{ borderRadius: 3 }} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : loadError && trees.length === 0 ? (
            <Box
              sx={{
                p: { xs: 3, md: 5 },
                borderRadius: 4,
                bgcolor: "background.paper",
                border: "1px solid rgba(29, 78, 137, 0.12)",
                textAlign: "center"
              }}
            >
              <Typography variant="h5" sx={{ mb: 1 }}>
                No pudimos cargar tus árboles
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                {loadError}
              </Typography>
              <Button variant="contained" onClick={loadTrees}>
                Reintentar
              </Button>
            </Box>
          ) : trees.length === 0 ? (
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                textAlign: "center",
                py: { xs: 6, md: 8 },
                px: { xs: 2.5, sm: 4 },
                borderRadius: 4,
                bgcolor: "background.paper",
                border: "1px dashed rgba(29, 78, 137, 0.28)"
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  position: "absolute",
                  right: -110,
                  top: -110,
                  width: 260,
                  height: 260,
                  borderRadius: "50%",
                  border: "34px solid rgba(29, 78, 137, 0.05)",
                  pointerEvents: "none"
                }}
              />
              <Box
                sx={{
                  width: 68,
                  height: 68,
                  mx: "auto",
                  mb: 2.5,
                  borderRadius: "50%",
                  bgcolor: brand.mist,
                  color: brand.blueDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative"
                }}
              >
                <BrandMark size={44} withWordmark={false} />
              </Box>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                Aún no tienes árboles
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ maxWidth: 420, mx: "auto", mb: 3.5 }}
              >
                Empieza por una persona y ve sumando recuerdos, relaciones y familiares a tu
                alrededor.
              </Typography>
              <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap" }}>
                <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={handleOpenCreate}>
                  Crear mi primer árbol
                </Button>
                <Button
                  component={RouterLink}
                  to="/guide"
                  variant="outlined"
                  size="large"
                >
                  Ver guía de uso
                </Button>
              </Box>
            </Box>
          ) : (
            <>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { xs: "stretch", md: "center" },
                  gap: 2,
                  mb: 3
                }}
              >
                <TextField
                  size="small"
                  placeholder="Buscar por nombre o descripción"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  sx={{ width: { xs: "100%", md: 320 } }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRoundedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                        </InputAdornment>
                      )
                    },
                    htmlInput: { "aria-label": "Buscar árboles" }
                  }}
                />
                <Tabs
                  value={filter}
                  onChange={(_, value: TreeFilter) => setFilter(value)}
                  aria-label="Filtrar árboles"
                  sx={{ minHeight: 40, "& .MuiTab-root": { minHeight: 40, px: 2 } }}
                >
                  <Tab value="all" label={`Todos (${trees.length})`} />
                  <Tab value="owned" label={`Propios (${ownedCount})`} />
                  <Tab value="shared" label={`Compartidos (${sharedCount})`} />
                </Tabs>
              </Box>

              {loadError && (
                <Alert
                  severity="warning"
                  sx={{ mb: 3 }}
                  action={
                    <Button color="inherit" size="small" onClick={loadTrees}>
                      Reintentar
                    </Button>
                  }
                >
                  {loadError}
                </Alert>
              )}

              {visibleTrees.length === 0 ? (
                <Box
                  sx={{
                    py: 6,
                    px: 3,
                    textAlign: "center",
                    borderRadius: 3,
                    bgcolor: "background.paper",
                    border: "1px solid rgba(29, 78, 137, 0.12)"
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Ningún árbol coincide con tu búsqueda
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Prueba con otro nombre o cambia el filtro.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setQuery("")
                      setFilter("all")
                    }}
                  >
                    Limpiar filtros
                  </Button>
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {visibleTrees.map((tree) => {
                    const role: TreeRole = tree.my_role ?? "owner"
                    const isOwner = role === "owner"
                    const roleColors = ROLE_COLORS[role]
                    const dateLabel = formatDate(
                      tree.updated_at || tree.updatedAt || tree.created_at || tree.createdAt
                    )
                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={tree._id}>
                        <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                          <CardContent sx={{ p: 2.75, pb: 2, flex: 1, display: "flex", flexDirection: "column" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                              <Chip
                                size="small"
                                label={ROLE_LABELS[role]}
                                sx={{
                                  bgcolor: roleColors.bg,
                                  color: roleColors.fg,
                                  border: `1px solid ${roleColors.border}`,
                                  height: 26
                                }}
                              />
                              <Box sx={{ flexGrow: 1 }} />
                              {isOwner && (
                                <Tooltip title="Opciones del árbol">
                                  <IconButton
                                    aria-label={`Opciones de ${tree.name}`}
                                    size="small"
                                    onClick={(e) => openCardMenu(e, tree)}
                                    sx={{ mr: -0.75, mt: -0.5 }}
                                  >
                                    <MoreVertRoundedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>

                            <Typography
                              variant="h5"
                              component="h2"
                              sx={{
                                mb: 1,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                              }}
                            >
                              {tree.name}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 2.5,
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                minHeight: 48
                              }}
                            >
                              {tree.description || "Sin descripción todavía."}
                            </Typography>

                            <Box
                              sx={{
                                mt: "auto",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1
                              }}
                            >
                              <Typography variant="caption" color="text.secondary">
                                {dateLabel ? `Actualizado ${dateLabel}` : "Listo para editar"}
                              </Typography>
                              <Button
                                component={RouterLink}
                                to={`/tree/${tree._id}`}
                                size="small"
                                endIcon={<ArrowForwardRoundedIcon />}
                                sx={{ flexShrink: 0 }}
                              >
                                Abrir
                              </Button>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    )
                  })}
                </Grid>
              )}
            </>
          )}
        </Container>
      </Box>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeCardMenu}>
        <MenuItem onClick={() => menuTree && openEditDialog(menuTree)}>
          <EditOutlinedIcon fontSize="small" sx={{ mr: 1.25 }} />
          Editar árbol
        </MenuItem>
        <MenuItem
          onClick={() => menuTree && requestDeleteTree(menuTree)}
          sx={{ color: "error.main" }}
        >
          <DeleteOutlineRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          Eliminar árbol
        </MenuItem>
      </Menu>

      <Dialog open={createOpen} onClose={() => !creating && setCreateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Nuevo árbol genealógico</DialogTitle>
        <DialogContent dividers>
          {createError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {createError}
            </Alert>
          )}
          <TextField
            autoFocus
            fullWidth
            label="Nombre del árbol"
            value={newTreeName}
            onChange={(e) => setNewTreeName(e.target.value)}
            margin="normal"
            placeholder="Ej. Familia García"
            disabled={creating}
            required
            sx={{ mt: 0 }}
          />
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descripción (opcional)"
            value={newTreeDescription}
            onChange={(e) => setNewTreeDescription(e.target.value)}
            margin="normal"
            disabled={creating}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2.25 }}>
          <Button onClick={() => setCreateOpen(false)} disabled={creating}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateTree}
            disabled={!newTreeName.trim() || creating}
          >
            {creating ? "Creando…" : "Crear árbol"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(editTree)}
        onClose={() => !savingEdit && setEditTree(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Editar árbol</DialogTitle>
        <DialogContent dividers>
          {editError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {editError}
            </Alert>
          )}
          <TextField
            autoFocus
            fullWidth
            label="Nombre del árbol"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            margin="normal"
            disabled={savingEdit}
            required
            sx={{ mt: 0 }}
          />
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Descripción (opcional)"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            margin="normal"
            disabled={savingEdit}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2.25 }}>
          <Button onClick={() => setEditTree(null)} disabled={savingEdit}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={!editName.trim() || savingEdit}
          >
            {savingEdit ? "Guardando…" : "Guardar cambios"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTreeTarget)}
        title={`¿Eliminar "${deleteTreeTarget?.name ?? ""}"?`}
        description="Se borrarán todas sus personas, relaciones, sugerencias y miembros. Esta acción no se puede deshacer."
        confirmLabel="Eliminar árbol"
        destructive
        loading={deleting}
        onConfirm={handleDeleteTree}
        onClose={() => setDeleteTreeTarget(null)}
      />
    </Box>
  )
}
