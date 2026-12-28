import { useEffect, useCallback, useState, useRef } from "react"
import { useParams } from "react-router-dom"
import { useTreeStore } from "@/store/treeStore"
import { useAuthStore } from "@/store/authStore"
import TreeCanvas, { type GetViewCenterInFlow } from "@/components/TreeCanvas/TreeCanvas"
import PersonForm from "@/components/PersonForm"
import TreeSidebar from "@/components/TreeSidebar"
import RelationshipForm from "@/components/RelationshipForm"
import MembersDialog from "@/components/MembersDialog"
import SuggestionsDialog from "@/components/SuggestionsDialog"
import ConfirmDialog from "@/components/ConfirmDialog"
import { Node, Edge, Connection, applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange } from "@xyflow/react"
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Paper,
  Badge,
  Chip,
  Tooltip,
  useMediaQuery,
  useTheme,
  ListItemIcon,
  ListItemText
} from "@mui/material"
import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import MenuIcon from "@mui/icons-material/Menu"
import AddIcon from "@mui/icons-material/Add"
import FileDownloadIcon from "@mui/icons-material/FileDownload"
import FileUploadIcon from "@mui/icons-material/FileUpload"
import PeopleIcon from "@mui/icons-material/People"
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined"
import RefreshIcon from "@mui/icons-material/Refresh"
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded"
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded"
import { Link as RouterLink, useNavigate } from "react-router-dom"
import { deletePerson } from "@/services/api/person"
import { deleteRelationship, createRelationship } from "@/services/api/relationship"
import { getCouplePersonIds } from "@/store/coupleGraphTransform"
import { getTree, importTree, saveTreeLayout, type TreeSummary } from "@/services/api/tree"
import {
  createSuggestion,
  getSuggestions
} from "@/services/api/suggestion"
import type { TreeRole } from "@/services/api/treeMember"
import { applyTreeLayout, type LayoutType } from "@/services/layout/treeLayout"
import { useSnackbar } from "@/contexts/SnackbarContext"
import {
  buildTreeExport,
  downloadTreeJSON,
  parseTreeImportFile
} from "@/utils/treeExportImport"
import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  canEditRole,
  canManageRole,
  canSuggestRole
} from "@/utils/roles"
import { getErrorMessage } from "@/utils/errors"

export default function TreeDesignerPage() {
  const { treeId } = useParams<{ treeId: string }>()
  const navigate = useNavigate()
  const theme = useTheme()
  const isCompactToolbar = useMediaQuery(theme.breakpoints.down("md"))
  const [personasDrawerOpen, setPersonasDrawerOpen] = useState(false)
  const [personFormOpen, setPersonFormOpen] = useState(false)
  const [personSuggestionMode, setPersonSuggestionMode] = useState(false)
  const [relationshipFormOpen, setRelationshipFormOpen] = useState(false)
  const [relationshipSuggestionMode, setRelationshipSuggestionMode] = useState(false)
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null)
  const [selectedPersonId, setSelectedPersonId] = useState<string | undefined>()
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState<null | HTMLElement>(null)
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null)
  const [edgeMenuPosition, setEdgeMenuPosition] = useState<{ top: number; left: number } | null>(null)
  const [pendingCoupleChild, setPendingCoupleChild] = useState<{
    parentIds: [string, string]
    childId: string
  } | null>(null)
  const [importConfirmOpen, setImportConfirmOpen] = useState(false)
  const [pendingImportData, setPendingImportData] = useState<Awaited<ReturnType<typeof parseTreeImportFile>> | null>(null)
  const [importing, setImporting] = useState(false)
  const [treeMeta, setTreeMeta] = useState<TreeSummary | null>(null)
  const [membersOpen, setMembersOpen] = useState(false)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [pendingSuggestionsCount, setPendingSuggestionsCount] = useState(0)
  const [layoutType, setLayoutType] = useState<LayoutType>("hierarchical")
  const [confirmAction, setConfirmAction] = useState<
    | { kind: "deleteRelationship"; relationshipId: string }
    | { kind: "suggestDeleteRelationship"; relationshipId: string }
    | { kind: "deletePerson"; personId: string }
    | { kind: "suggestDeletePerson"; personId: string }
    | null
  >(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const authUser = useAuthStore((s) => s.authUser)
  const {
    nodes,
    edges,
    persons,
    relationships,
    loadTree,
    loading: treeLoading,
    error: treeError,
    clearTreeError,
    updateNodes,
    updateEdges,
    setSelectedNode,
    setInitialPositionForNewNode
  } = useTreeStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const getViewCenterRef = useRef<GetViewCenterInFlow | null>(null)
  const fitViewRef = useRef<(() => void) | null>(null)
  const { showSuccess, showError } = useSnackbar()
  const saveLayoutTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const role: TreeRole = treeMeta?.my_role ?? "viewer"
  const canEdit = canEditRole(role)
  const canSuggest = canSuggestRole(role)
  const canManageMembers = canManageRole(role)

  const persistLayout = useCallback(
    (nodeList: Node[]) => {
      if (!treeId || !canEdit) return
      const positions = Object.fromEntries(nodeList.map((n) => [n.id, { x: n.position.x, y: n.position.y }]))
      saveTreeLayout(treeId, positions).catch((error) => {
        console.error("Failed to save layout", error)
        showError(error?.response?.data?.message || "No se pudo guardar la posición del árbol")
      })
    },
    [treeId, canEdit, showError]
  )

  const loadTreeMeta = useCallback(async () => {
    if (!treeId) return
    try {
      const res = await getTree(treeId)
      if (res.success) setTreeMeta(res.data)
    } catch (error: any) {
      console.error("Failed to load tree metadata", error)
    }
  }, [treeId])

  const refreshPendingSuggestionsCount = useCallback(async () => {
    if (!treeId) return
    try {
      const res = await getSuggestions(treeId, "pending")
      setPendingSuggestionsCount(res.success ? (res.data?.length ?? 0) : 0)
    } catch {
      // El contador es informativo; los errores reales se muestran al abrir el panel.
    }
  }, [treeId])

  useEffect(() => {
    return () => {
      if (saveLayoutTimeoutRef.current) clearTimeout(saveLayoutTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (!treeId) return
    loadTree(treeId)
    loadTreeMeta()
    refreshPendingSuggestionsCount()
  }, [treeId, loadTree, loadTreeMeta, refreshPendingSuggestionsCount])

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const updatedNodes = applyNodeChanges(changes, nodes)
      updateNodes(updatedNodes)
      if (!canEdit) return
      if (changes.some((c: any) => c.type === "position")) {
        if (saveLayoutTimeoutRef.current) clearTimeout(saveLayoutTimeoutRef.current)
        saveLayoutTimeoutRef.current = setTimeout(() => persistLayout(updatedNodes), 800)
      }
    },
    [nodes, updateNodes, persistLayout, canEdit]
  )

  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    const updatedEdges = applyEdgeChanges(changes, edges)
    updateEdges(updatedEdges)
  }, [edges, updateEdges])

  const handleConnect = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target || !treeId) return
    if (!canEdit && !canSuggest) return
    const source = String(connection.source)
    const target = String(connection.target)

    // Conexión desde el nodo de unión (pareja) → persona: añadir como hijo de la pareja
    const parentIds = getCouplePersonIds(source)
    if (parentIds) {
      setPendingCoupleChild({ parentIds, childId: target })
      return
    }

    // Conexión entre dos personas: formulario de relación
    setRelationshipSuggestionMode(!canEdit)
    setPendingConnection(connection)
    setRelationshipFormOpen(true)
  }, [treeId, canEdit, canSuggest])

  const handleConfirmCoupleChild = useCallback(async () => {
    if (!pendingCoupleChild || !treeId) return
    const [id1, id2] = pendingCoupleChild.parentIds
    const childId = pendingCoupleChild.childId
    try {
      if (canEdit) {
        await createRelationship({
          tree_id: treeId,
          type: "parent",
          from_person_id: id1,
          to_person_id: childId
        })
        await createRelationship({
          tree_id: treeId,
          type: "parent",
          from_person_id: id2,
          to_person_id: childId
        })
        await loadTree(treeId)
        showSuccess("Hijo/a añadido a la pareja correctamente")
      } else if (canSuggest) {
        await createSuggestion({
          tree_id: treeId,
          type: "create",
          entity: "relationship",
          data: { type: "parent", from_person_id: id1, to_person_id: childId }
        })
        await createSuggestion({
          tree_id: treeId,
          type: "create",
          entity: "relationship",
          data: { type: "parent", from_person_id: id2, to_person_id: childId }
        })
        refreshPendingSuggestionsCount()
        showSuccess("Se enviaron 2 sugerencias para revisión")
      }
      setPendingCoupleChild(null)
    } catch (error: any) {
      console.error("Failed to add child to couple", error)
      setPendingCoupleChild(null)
      showError(error.response?.data?.message || "Error al añadir hijo/a a la pareja")
    }
  }, [pendingCoupleChild, treeId, canEdit, canSuggest, loadTree, showSuccess, showError, refreshPendingSuggestionsCount])

  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
    setSelectedPersonId(node.id)
    setSelectedEdge(null)
    setEdgeMenuPosition(null)
    if (canEdit || canSuggest) {
      setMenuAnchor(event.currentTarget as HTMLElement)
    } else {
      setMenuAnchor(null)
    }
  }, [setSelectedNode, canEdit, canSuggest])

  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    setSelectedEdge(edge)
    if (canEdit || canSuggest) {
      setEdgeMenuPosition({ left: event.clientX, top: event.clientY })
    } else {
      setEdgeMenuPosition(null)
    }
    setMenuAnchor(null)
  }, [canEdit, canSuggest])

  const relationshipIdToDelete =
    selectedEdge?.data && "relationshipId" in selectedEdge.data
      ? (selectedEdge.data as { relationshipId?: string }).relationshipId
      : selectedEdge && !String(selectedEdge.id).startsWith("edge-")
        ? selectedEdge.id
        : null
  const canDeleteEdge = selectedEdge && relationshipIdToDelete != null

  const handleDeleteRelationship = useCallback(async (relationshipId: string) => {
    if (!canEdit || !treeId) return
    try {
      await deleteRelationship(relationshipId)
      await loadTree(treeId)
      setSelectedEdge(null)
      setEdgeMenuPosition(null)
      showSuccess("Relación eliminada")
    } catch (error: any) {
      console.error("Failed to delete relationship", error)
      showError(error.response?.data?.message || "Error al eliminar la relación")
    }
  }, [canEdit, treeId, loadTree, showSuccess, showError])

  const handleSuggestDeleteRelationship = useCallback(async (relationshipId: string) => {
    if (!canSuggest || !treeId) return
    try {
      await createSuggestion({
        tree_id: treeId,
        type: "delete",
        entity: "relationship",
        relationship_id: relationshipId,
        data: {}
      })
      setSelectedEdge(null)
      setEdgeMenuPosition(null)
      refreshPendingSuggestionsCount()
      showSuccess("Sugerencia enviada para revisión")
    } catch (error: any) {
      console.error("Failed to suggest relationship deletion", error)
      showError(error.response?.data?.message || "Error al enviar la sugerencia")
    }
  }, [canSuggest, treeId, refreshPendingSuggestionsCount, showSuccess, showError])

  const handleAddPerson = useCallback(() => {
    if (!canEdit && !canSuggest) return
    const center = getViewCenterRef.current?.()
    if (center) setInitialPositionForNewNode(center)
    setSelectedPersonId(undefined)
    setPersonSuggestionMode(!canEdit)
    setPersonFormOpen(true)
  }, [canEdit, canSuggest, setInitialPositionForNewNode])

  const handleExport = useCallback(() => {
    const nodePositions = Object.fromEntries(
      nodes.map((n) => [n.id, { x: n.position.x, y: n.position.y }])
    )
    const data = buildTreeExport(persons, relationships, nodePositions, treeMeta?.name)
    downloadTreeJSON(data)
    showSuccess("Árbol exportado")
  }, [persons, relationships, nodes, treeMeta?.name, showSuccess])

  const handleImportFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file || !treeId) return
      parseTreeImportFile(file)
        .then((data) => {
          setPendingImportData(data)
          setImportConfirmOpen(true)
        })
        .catch((err) => {
          showError(err instanceof Error ? err.message : "Error al leer el archivo")
        })
      e.target.value = ""
    },
    [treeId, showError]
  )

  const handleImportConfirm = useCallback(async () => {
    if (!treeId || !pendingImportData || !canEdit) return
    setImporting(true)
    try {
      const res = await importTree(treeId, pendingImportData)
      await loadTree(treeId)
      setImportConfirmOpen(false)
      setPendingImportData(null)
      showSuccess(
        `Árbol importado: ${res.data?.persons_created ?? 0} personas y ${res.data?.relationships_created ?? 0} relaciones`
      )
    } catch (err: unknown) {
      console.error("Import failed", err)
      showError(getErrorMessage(err, "Error al importar el árbol"))
    } finally {
      setImporting(false)
    }
  }, [treeId, pendingImportData, canEdit, loadTree, showSuccess, showError])

  const handleEditPerson = useCallback(() => {
    if (!selectedPersonId) return
    setPersonSuggestionMode(!canEdit)
    setPersonFormOpen(true)
    setMenuAnchor(null)
  }, [selectedPersonId, canEdit])

  const handleDeletePerson = useCallback(async (personId: string) => {
    if (!canEdit || !treeId) return
    try {
      await deletePerson(personId)
      await loadTree(treeId)
      setSelectedPersonId(undefined)
      setMenuAnchor(null)
      showSuccess("Persona eliminada")
    } catch (error: any) {
      console.error("Failed to delete person", error)
      showError(error.response?.data?.message || "Error al eliminar la persona")
    }
  }, [canEdit, treeId, loadTree, showSuccess, showError])

  const handleSuggestDeletePerson = useCallback(async (personId: string) => {
    if (!canSuggest || !treeId) return
    try {
      await createSuggestion({
        tree_id: treeId,
        type: "delete",
        entity: "person",
        person_id: personId,
        data: {}
      })
      setMenuAnchor(null)
      refreshPendingSuggestionsCount()
      showSuccess("Sugerencia enviada para revisión")
    } catch (error: any) {
      console.error("Failed to suggest person deletion", error)
      showError(error.response?.data?.message || "Error al enviar la sugerencia")
    }
  }, [canSuggest, treeId, refreshPendingSuggestionsCount, showSuccess, showError])

  const handlePersonClick = useCallback((personId: string) => {
    const node = nodes.find(n => n.id === personId)
    if (node) {
      setSelectedNode(node)
      setSelectedPersonId(personId)
    }
  }, [nodes, setSelectedNode])

  const handleApplyLayout = useCallback(async (type: LayoutType) => {
    if (!treeId || !canEdit) return
    const laidOutNodes = applyTreeLayout(type, nodes, edges)
    updateNodes(laidOutNodes)
    const positions = Object.fromEntries(
      laidOutNodes.map((n) => [n.id, { x: n.position.x, y: n.position.y }])
    )
    try {
      await saveTreeLayout(treeId, positions)
      showSuccess("Layout actualizado")
      window.setTimeout(() => fitViewRef.current?.(), 120)
    } catch (error: any) {
      console.error("Failed to save layout", error)
      showError(error?.response?.data?.message || "No se pudo guardar el layout")
    }
  }, [treeId, canEdit, nodes, edges, updateNodes, showSuccess, showError])

  const confirmCopy = (() => {
    if (!confirmAction) return null
    switch (confirmAction.kind) {
      case "deleteRelationship":
        return {
          title: "¿Eliminar esta relación?",
          description: "La conexión entre estas personas se borrará del árbol. Esta acción no se puede deshacer.",
          confirmLabel: "Eliminar relación",
          destructive: true
        }
      case "suggestDeleteRelationship":
        return {
          title: "¿Sugerir eliminar esta relación?",
          description: "Los propietarios y editores del árbol revisarán la propuesta antes de aplicar el cambio.",
          confirmLabel: "Enviar sugerencia",
          destructive: false
        }
      case "deletePerson":
        return {
          title: "¿Eliminar esta persona?",
          description: "También se eliminarán sus relaciones. Esta acción no se puede deshacer.",
          confirmLabel: "Eliminar persona",
          destructive: true
        }
      case "suggestDeletePerson":
        return {
          title: "¿Sugerir eliminar esta persona?",
          description: "También se propondrá eliminar sus relaciones. Los propietarios y editores revisarán la propuesta.",
          confirmLabel: "Enviar sugerencia",
          destructive: false
        }
    }
  })()

  const handleConfirmAction = useCallback(async () => {
    if (!confirmAction) return
    setConfirmBusy(true)
    try {
      if (confirmAction.kind === "deleteRelationship") {
        await handleDeleteRelationship(confirmAction.relationshipId)
      } else if (confirmAction.kind === "suggestDeleteRelationship") {
        await handleSuggestDeleteRelationship(confirmAction.relationshipId)
      } else if (confirmAction.kind === "deletePerson") {
        await handleDeletePerson(confirmAction.personId)
      } else if (confirmAction.kind === "suggestDeletePerson") {
        await handleSuggestDeletePerson(confirmAction.personId)
      }
    } finally {
      setConfirmBusy(false)
      setConfirmAction(null)
    }
  }, [confirmAction, handleDeleteRelationship, handleSuggestDeleteRelationship, handleDeletePerson, handleSuggestDeletePerson])

  const handleLayoutSelectChange = useCallback((next: LayoutType) => {
    setLayoutType(next)
    handleApplyLayout(next)
  }, [handleApplyLayout])

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar sx={{ gap: { xs: 0.25, sm: 0.5 } }}>
          <Tooltip title="Volver a mis árboles">
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => navigate("/dashboard")}
              aria-label="Volver a mis árboles"
            >
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Personas del árbol">
            <IconButton
              color="inherit"
              onClick={() => setPersonasDrawerOpen(true)}
              sx={{ mr: { xs: 0.5, sm: 1 } }}
              aria-label="Abrir lista de personas"
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }} noWrap>
            {treeMeta?.name || "Árbol genealógico"}
          </Typography>
          {treeMeta?.my_role && (
            <Tooltip title={ROLE_DESCRIPTIONS[role]} arrow>
              <Chip
                size="small"
                label={ROLE_LABELS[role]}
                sx={{
                  mr: { xs: 0.5, md: 1 },
                  color: "#FFFDF8",
                  bgcolor: "rgba(255,255,255,0.14)",
                  border: "1px solid rgba(255,255,255,0.2)"
                }}
              />
            </Tooltip>
          )}

          {!isCompactToolbar && (
            <>
              <Tooltip title="Exportar árbol (JSON)">
                <IconButton color="inherit" onClick={handleExport} aria-label="Exportar árbol (JSON)">
                  <FileDownloadIcon />
                </IconButton>
              </Tooltip>
              {canEdit && (
                <Tooltip title="Importar árbol (JSON)">
                  <IconButton
                    color="inherit"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Importar árbol (JSON)"
                  >
                    <FileUploadIcon />
                  </IconButton>
                </Tooltip>
              )}
              {canSuggest && (
                <Tooltip title={canEdit ? "Añadir persona" : "Sugerir persona"}>
                  <IconButton
                    color="inherit"
                    onClick={handleAddPerson}
                    aria-label={canEdit ? "Añadir persona" : "Sugerir persona"}
                  >
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Sugerencias">
                <IconButton
                  color="inherit"
                  onClick={() => setSuggestionsOpen(true)}
                  aria-label="Ver sugerencias"
                >
                  <Badge badgeContent={pendingSuggestionsCount} color="error">
                    <LightbulbOutlinedIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Tooltip title="Miembros del árbol">
                <IconButton
                  color="inherit"
                  onClick={() => setMembersOpen(true)}
                  aria-label="Gestionar miembros"
                >
                  <PeopleIcon />
                </IconButton>
              </Tooltip>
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
            </>
          )}

          {isCompactToolbar && (
            <>
              {canSuggest && (
                <IconButton
                  color="inherit"
                  onClick={handleAddPerson}
                  aria-label={canEdit ? "Añadir persona" : "Sugerir persona"}
                >
                  <AddIcon />
                </IconButton>
              )}
              <IconButton
                color="inherit"
                onClick={(e) => setMobileMenuAnchor(e.currentTarget)}
                aria-label="Más acciones"
                aria-haspopup="menu"
                aria-expanded={Boolean(mobileMenuAnchor)}
              >
                <MoreVertRoundedIcon />
              </IconButton>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleImportFileChange}
          />
        </Toolbar>
      </AppBar>
      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={() => setMobileMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null)
            handleExport()
          }}
        >
          <ListItemIcon>
            <FileDownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Exportar árbol</ListItemText>
        </MenuItem>
        {canEdit && (
          <MenuItem
            onClick={() => {
              setMobileMenuAnchor(null)
              fileInputRef.current?.click()
            }}
          >
            <ListItemIcon>
              <FileUploadIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Importar árbol</ListItemText>
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null)
            setSuggestionsOpen(true)
          }}
        >
          <ListItemIcon>
            <LightbulbOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {pendingSuggestionsCount > 0
              ? `Sugerencias (${pendingSuggestionsCount} pendientes)`
              : "Sugerencias"}
          </ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null)
            setMembersOpen(true)
          }}
        >
          <ListItemIcon>
            <PeopleIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Miembros del árbol</ListItemText>
        </MenuItem>
        <MenuItem
          component={RouterLink}
          to="/guide"
          onClick={() => setMobileMenuAnchor(null)}
        >
          <ListItemIcon>
            <HelpOutlineRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Guía de uso</ListItemText>
        </MenuItem>
      </Menu>
      <TreeSidebar
        open={personasDrawerOpen}
        onClose={() => setPersonasDrawerOpen(false)}
        treeId={treeId || ""}
        onAddPerson={handleAddPerson}
        onPersonClick={handlePersonClick}
        canAddPerson={canSuggest}
        addLabel={canEdit ? "Añadir persona" : "Sugerir persona"}
      />
      <Box sx={{ flex: 1, position: "relative", minHeight: 0, display: "flex", flexDirection: "column" }}>
        {treeLoading && (
          <Box sx={{ position: "absolute", inset: 0, zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "rgba(255,255,255,0.6)" }}>
            <CircularProgress />
          </Box>
        )}
        {treeError && (
          <Alert severity="error" sx={{ m: 1 }} onClose={clearTreeError}>
            {treeError}
          </Alert>
        )}
        {canEdit && persons.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              position: "absolute",
              top: { xs: 10, sm: 16 },
              left: { xs: 10, sm: 16 },
              zIndex: 1000,
              px: { xs: 0.75, sm: 1.5 },
              py: { xs: 0.5, sm: 0.75 },
              display: "flex",
              alignItems: "center",
              gap: { xs: 0.25, sm: 0.75 },
              border: "1px solid rgba(29, 78, 137, 0.14)",
              bgcolor: "rgba(255, 254, 250, 0.96)",
              boxShadow: "0 8px 24px rgba(13, 47, 85, 0.1)"
            }}
          >
            <FormControl size="small" sx={{ minWidth: { xs: 96, sm: 150 } }}>
              <InputLabel id="layout-select-label">Layout</InputLabel>
              <Select
                labelId="layout-select-label"
                label="Layout"
                value={layoutType}
                onChange={(e) => handleLayoutSelectChange(e.target.value as LayoutType)}
              >
                <MenuItem value="hierarchical">Jerárquico</MenuItem>
                <MenuItem value="radial">Radial</MenuItem>
                <MenuItem value="force">Fuerza</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Recalcular layout">
              <span>
                <IconButton
                  aria-label="Recalcular layout"
                  size={isCompactToolbar ? "small" : "medium"}
                  onClick={() => handleApplyLayout(layoutType)}
                  disabled={nodes.length === 0}
                >
                  <RefreshIcon fontSize={isCompactToolbar ? "small" : "medium"} />
                </IconButton>
              </span>
            </Tooltip>
          </Paper>
        )}
        <TreeCanvas
          treeId={treeId || ""}
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={handleConnect}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onRegisterGetViewCenter={(fn) => {
            getViewCenterRef.current = fn
          }}
          onRegisterFitView={(fn) => {
            fitViewRef.current = fn
          }}
          readOnly={!canEdit}
          canConnect={canEdit || canSuggest}
        />
        {treeMeta && persons.length === 0 && !treeLoading && !treeError && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              px: 2,
              pointerEvents: "none"
            }}
          >
            <Paper
              elevation={0}
              sx={{
                pointerEvents: "auto",
                maxWidth: 410,
                width: "100%",
                textAlign: "center",
                p: { xs: 3, sm: 4 },
                bgcolor: "rgba(255, 254, 250, 0.96)",
                border: "1px solid rgba(29, 78, 137, 0.14)",
                borderRadius: 4,
                boxShadow: "0 18px 44px rgba(13, 47, 85, 0.12)"
              }}
            >
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                Tu árbol empieza aquí
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: canSuggest ? 3 : 0 }}>
                {canSuggest
                  ? "Añade a la primera persona para empezar a construir la historia. Después podrás conectar relaciones y organizar el mapa."
                  : "Este árbol todavía no tiene personas. Cuando un editor añada la primera, aparecerá en este lienzo."}
              </Typography>
              {canSuggest && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleAddPerson}
                >
                  {canEdit ? "Añadir primera persona" : "Sugerir primera persona"}
                </Button>
              )}
            </Paper>
          </Box>
        )}
      </Box>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        {canEdit && <MenuItem onClick={handleEditPerson}>Editar</MenuItem>}
        {canEdit && (
          <MenuItem
            onClick={() => {
              if (selectedPersonId) {
                setConfirmAction({ kind: "deletePerson", personId: selectedPersonId })
                setMenuAnchor(null)
              }
            }}
          >
            Eliminar
          </MenuItem>
        )}
        {!canEdit && canSuggest && (
          <MenuItem onClick={handleEditPerson}>Sugerir edición</MenuItem>
        )}
        {!canEdit && canSuggest && (
          <MenuItem
            onClick={() => {
              if (selectedPersonId) {
                setConfirmAction({ kind: "suggestDeletePerson", personId: selectedPersonId })
                setMenuAnchor(null)
              }
            }}
          >
            Sugerir eliminación
          </MenuItem>
        )}
      </Menu>
      <Menu
        anchorReference="anchorPosition"
        anchorPosition={
          edgeMenuPosition ? { top: edgeMenuPosition.top, left: edgeMenuPosition.left } : undefined
        }
        open={Boolean(edgeMenuPosition && selectedEdge && canDeleteEdge && (canEdit || canSuggest))}
        onClose={() => {
          setEdgeMenuPosition(null)
          setSelectedEdge(null)
        }}
      >
        {canEdit && (
          <MenuItem
            onClick={() => {
              if (relationshipIdToDelete != null) {
                setConfirmAction({
                  kind: "deleteRelationship",
                  relationshipId: String(relationshipIdToDelete)
                })
                setEdgeMenuPosition(null)
                setSelectedEdge(null)
              }
            }}
          >
            Eliminar relación
          </MenuItem>
        )}
        {!canEdit && canSuggest && (
          <MenuItem
            onClick={() => {
              if (relationshipIdToDelete != null) {
                setConfirmAction({
                  kind: "suggestDeleteRelationship",
                  relationshipId: String(relationshipIdToDelete)
                })
                setEdgeMenuPosition(null)
                setSelectedEdge(null)
              }
            }}
          >
            Sugerir eliminar relación
          </MenuItem>
        )}
      </Menu>
      <PersonForm
        open={personFormOpen}
        onClose={() => {
          setPersonFormOpen(false)
          setSelectedPersonId(undefined)
        }}
        personId={selectedPersonId}
        treeId={treeId || ""}
        suggestionMode={personSuggestionMode}
      />
      {pendingConnection && (
        <RelationshipForm
          open={relationshipFormOpen}
          onClose={() => {
            setRelationshipFormOpen(false)
            setPendingConnection(null)
          }}
          treeId={treeId || ""}
          fromPersonId={pendingConnection.source || ""}
          toPersonId={pendingConnection.target || ""}
          suggestionMode={relationshipSuggestionMode}
        />
      )}
      <Dialog open={Boolean(pendingCoupleChild)} onClose={() => setPendingCoupleChild(null)}>
        <DialogTitle>
          {canEdit ? "Añadir como hijo/a de la pareja" : "Sugerir hijo/a de la pareja"}
        </DialogTitle>
        <DialogContent>
          {canEdit
            ? "Se crearán las relaciones de progenitor desde ambos padres hacia esta persona."
            : "Se enviarán dos sugerencias para crear las relaciones de progenitor desde ambos padres hacia esta persona."}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPendingCoupleChild(null)}>Cancelar</Button>
          <Button variant="contained" onClick={() => handleConfirmCoupleChild()}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={importConfirmOpen}
        onClose={() => {
          if (!importing) {
            setImportConfirmOpen(false)
            setPendingImportData(null)
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Importar árbol</DialogTitle>
        <DialogContent>
          <Typography variant="body2" gutterBottom>
            El archivo se validará completo en el servidor antes de modificar el árbol actual.
            Si algo falla, tus datos actuales se conservan.
          </Typography>
          {pendingImportData && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Contenido: {pendingImportData.persons.length} personas y{" "}
              {pendingImportData.relationships.length} relaciones.
            </Typography>
          )}
          <Typography variant="body2" color="warning.main">
            Al confirmar, se reemplazarán todas las personas y relaciones actuales del árbol.
            Puedes descargar una copia de seguridad antes de continuar.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ flexWrap: "wrap", gap: 1 }}>
          <Button onClick={handleExport} disabled={importing} startIcon={<FileDownloadIcon />}>
            Descargar copia actual
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            onClick={() => {
              setImportConfirmOpen(false)
              setPendingImportData(null)
            }}
            disabled={importing}
          >
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleImportConfirm} disabled={importing}>
            {importing ? "Importando…" : "Importar y reemplazar"}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={Boolean(confirmCopy)}
        title={confirmCopy?.title ?? ""}
        description={confirmCopy?.description ?? ""}
        confirmLabel={confirmCopy?.confirmLabel}
        destructive={confirmCopy?.destructive}
        loading={confirmBusy}
        onConfirm={handleConfirmAction}
        onClose={() => !confirmBusy && setConfirmAction(null)}
      />
      <MembersDialog
        open={membersOpen}
        onClose={() => setMembersOpen(false)}
        treeId={treeId || ""}
        canManage={canManageMembers}
        currentUserId={authUser?.id}
        onRoleChanged={loadTreeMeta}
      />
      <SuggestionsDialog
        open={suggestionsOpen}
        onClose={() => {
          setSuggestionsOpen(false)
          refreshPendingSuggestionsCount()
        }}
        treeId={treeId || ""}
        role={role}
        currentUserId={authUser?.id}
        persons={persons}
        onApplied={() => {
          if (treeId) loadTree(treeId)
          refreshPendingSuggestionsCount()
        }}
      />
    </Box>
  )
}
