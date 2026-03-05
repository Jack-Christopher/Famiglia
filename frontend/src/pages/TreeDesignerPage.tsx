import { useEffect, useCallback, useState, useRef } from "react"
import { useParams } from "react-router-dom"
import { useTreeStore } from "@/store/treeStore"
import { useAuthStore } from "@/store/authStore"
import TreeCanvas, { type GetViewCenterInFlow } from "@/components/TreeCanvas/TreeCanvas"
import PersonForm from "@/components/PersonForm"
import TreeSidebar from "@/components/TreeSidebar"
import RelationshipForm from "@/components/RelationshipForm"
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
  Button
} from "@mui/material"
import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import MenuIcon from "@mui/icons-material/Menu"
import AddIcon from "@mui/icons-material/Add"
import { useNavigate } from "react-router-dom"
import { deletePerson, createPerson } from "@/services/api/person"
import { deleteRelationship, createRelationship } from "@/services/api/relationship"
import { getCouplePersonIds } from "@/store/coupleGraphTransform"
import { saveTreeLayout } from "@/services/api/tree"
import { useSnackbar } from "@/contexts/SnackbarContext"
import {
  buildTreeExport,
  downloadTreeJSON,
  parseTreeImportFile,
  remapNodePositions
} from "@/utils/treeExportImport"
import FileDownloadIcon from "@mui/icons-material/FileDownload"
import FileUploadIcon from "@mui/icons-material/FileUpload"

export default function TreeDesignerPage() {
  const { treeId } = useParams<{ treeId: string }>()
  const navigate = useNavigate()
  const [personasDrawerOpen, setPersonasDrawerOpen] = useState(false)
  const [personFormOpen, setPersonFormOpen] = useState(false)
  const [relationshipFormOpen, setRelationshipFormOpen] = useState(false)
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null)
  const [selectedPersonId, setSelectedPersonId] = useState<string | undefined>()
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null)
  const [edgeMenuPosition, setEdgeMenuPosition] = useState<{ top: number; left: number } | null>(null)
  const [pendingCoupleChild, setPendingCoupleChild] = useState<{
    parentIds: [string, string]
    childId: string
  } | null>(null)
  const [importConfirmOpen, setImportConfirmOpen] = useState(false)
  const [pendingImportData, setPendingImportData] = useState<Awaited<ReturnType<typeof parseTreeImportFile>> | null>(null)
  const [importing, setImporting] = useState(false)
  const authUser = useAuthStore((s) => s.authUser)
  const {
    nodes,
    edges,
    persons,
    relationships,
    loadTree,
    updateNodes,
    updateEdges,
    setSelectedNode,
    setInitialPositionForNewNode,
    selectedNode
  } = useTreeStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const getViewCenterRef = useRef<GetViewCenterInFlow | null>(null)
  const { showSuccess, showError } = useSnackbar()
  const saveLayoutTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const persistLayout = useCallback(
    (nodeList: Node[]) => {
      if (!treeId) return
      const positions = Object.fromEntries(nodeList.map((n) => [n.id, { x: n.position.x, y: n.position.y }]))
      saveTreeLayout(treeId, positions).catch(console.error)
    },
    [treeId]
  )

  useEffect(() => {
    return () => {
      if (saveLayoutTimeoutRef.current) clearTimeout(saveLayoutTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (treeId && authUser?.token) {
      loadTree(treeId)
    }
  }, [treeId, authUser?.token, loadTree])

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const updatedNodes = applyNodeChanges(changes, nodes)
      updateNodes(updatedNodes)
      if (changes.some((c: any) => c.type === "position")) {
        if (saveLayoutTimeoutRef.current) clearTimeout(saveLayoutTimeoutRef.current)
        saveLayoutTimeoutRef.current = setTimeout(() => persistLayout(updatedNodes), 800)
      }
    },
    [nodes, updateNodes, persistLayout]
  )

  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    const updatedEdges = applyEdgeChanges(changes, edges)
    updateEdges(updatedEdges)
  }, [edges, updateEdges])

  const handleConnect = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target || !treeId) return
    const source = String(connection.source)
    const target = String(connection.target)

    // Conexión desde el nodo de unión (pareja) → persona: añadir como hijo de la pareja
    const parentIds = getCouplePersonIds(source)
    if (parentIds) {
      setPendingCoupleChild({ parentIds, childId: target })
      return
    }

    // Conexión entre dos personas: formulario de relación
    setPendingConnection(connection)
    setRelationshipFormOpen(true)
  }, [treeId])

  const handleConfirmCoupleChild = useCallback(async () => {
    if (!pendingCoupleChild || !treeId) return
    const [id1, id2] = pendingCoupleChild.parentIds
    const childId = pendingCoupleChild.childId
    try {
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
      setPendingCoupleChild(null)
      showSuccess("Hijo/a añadido a la pareja correctamente")
    } catch (error: any) {
      console.error("Failed to add child to couple", error)
      setPendingCoupleChild(null)
      showError(error.response?.data?.message || "Error al añadir hijo/a a la pareja")
    }
  }, [pendingCoupleChild, treeId, loadTree, showSuccess, showError])

  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
    setSelectedPersonId(node.id)
    setMenuAnchor(event.currentTarget as HTMLElement)
    setSelectedEdge(null)
    setEdgeMenuPosition(null)
  }, [setSelectedNode])

  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    setSelectedEdge(edge)
    setEdgeMenuPosition({ left: event.clientX, top: event.clientY })
    setMenuAnchor(null)
  }, [])

  const relationshipIdToDelete =
    selectedEdge?.data && "relationshipId" in selectedEdge.data
      ? (selectedEdge.data as { relationshipId?: string }).relationshipId
      : selectedEdge && !String(selectedEdge.id).startsWith("edge-")
        ? selectedEdge.id
        : null
  const canDeleteEdge = selectedEdge && relationshipIdToDelete != null

  const handleDeleteRelationship = useCallback(async () => {
    if (!selectedEdge || !treeId || relationshipIdToDelete == null) return
    try {
      await deleteRelationship(relationshipIdToDelete)
      await loadTree(treeId)
      setSelectedEdge(null)
      setEdgeMenuPosition(null)
      showSuccess("Relación eliminada")
    } catch (error: any) {
      console.error("Failed to delete relationship", error)
      showError(error.response?.data?.message || "Error al eliminar la relación")
    }
  }, [selectedEdge, treeId, relationshipIdToDelete, loadTree, showSuccess, showError])

  const handleAddPerson = useCallback(() => {
    const center = getViewCenterRef.current?.()
    if (center) setInitialPositionForNewNode(center)
    setSelectedPersonId(undefined)
    setPersonFormOpen(true)
  }, [setInitialPositionForNewNode])

  const handleExport = useCallback(() => {
    const nodePositions = Object.fromEntries(
      nodes.map((n) => [n.id, { x: n.position.x, y: n.position.y }])
    )
    const data = buildTreeExport(persons, relationships, nodePositions)
    downloadTreeJSON(data)
    showSuccess("Árbol exportado")
  }, [persons, relationships, nodes, showSuccess])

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
    if (!treeId || !pendingImportData) return
    setImporting(true)
    try {
      const { persons: importPersons, relationships: importRels, node_positions } = pendingImportData
      const currentPersons = persons
      const currentRels = relationships
      for (const rel of currentRels) {
        const id = (rel as { _id?: string })._id
        if (id) await deleteRelationship(id)
      }
      for (const p of currentPersons) {
        const id = (p as { _id?: string })._id
        if (id) await deletePerson(id)
      }
      const oldToNewId = new Map<string, string>()
      for (const p of importPersons) {
        const payload: Record<string, unknown> = {
          tree_id: treeId,
          first_name: p.first_name,
          last_name: p.last_name ?? "",
          gender: p.gender ?? "unknown",
          notes: p.notes ?? ""
        }
        if (p.birth_date) payload.birth_date = p.birth_date
        if (p.death_date) payload.death_date = p.death_date
        const res = await createPerson(payload)
        const created = (res as { data?: { _id?: string } }).data
        const newId = created?._id ?? (res as { _id?: string })._id
        if (newId) oldToNewId.set(p._id, String(newId))
      }
      for (const r of importRels) {
        const fromId = oldToNewId.get(r.from_person_id)
        const toId = oldToNewId.get(r.to_person_id)
        if (fromId && toId)
          await createRelationship({
            tree_id: treeId,
            type: r.type,
            from_person_id: fromId,
            to_person_id: toId,
            metadata: r.metadata
          })
      }
      const newPositions = remapNodePositions(node_positions, oldToNewId)
      await saveTreeLayout(treeId, newPositions)
      await loadTree(treeId)
      setImportConfirmOpen(false)
      setPendingImportData(null)
      showSuccess("Árbol importado correctamente")
    } catch (err: unknown) {
      console.error("Import failed", err)
      showError(err instanceof Error ? err.message : "Error al importar el árbol")
    } finally {
      setImporting(false)
    }
  }, [treeId, pendingImportData, persons, relationships, loadTree, showSuccess, showError])

  const handleEditPerson = useCallback(() => {
    if (selectedPersonId) {
      setPersonFormOpen(true)
      setMenuAnchor(null)
    }
  }, [selectedPersonId])

  const handleDeletePerson = useCallback(async () => {
    if (selectedPersonId && treeId) {
      try {
        await deletePerson(selectedPersonId)
        await loadTree(treeId)
        setSelectedPersonId(undefined)
        setMenuAnchor(null)
      } catch (error) {
        console.error("Failed to delete person", error)
      }
    }
  }, [selectedPersonId, treeId, loadTree])

  const handlePersonClick = useCallback((personId: string) => {
    const node = nodes.find(n => n.id === personId)
    if (node) {
      setSelectedNode(node)
      setSelectedPersonId(personId)
    }
  }, [nodes, setSelectedNode])


  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => navigate("/")}
            sx={{ mr: 1 }}
            aria-label="Volver"
          >
            <ArrowBackIcon />
          </IconButton>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => setPersonasDrawerOpen(true)}
            sx={{ mr: 1 }}
            aria-label="Abrir personas"
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Árbol genealógico
          </Typography>
          <IconButton color="inherit" onClick={handleExport} aria-label="Exportar árbol (JSON)">
            <FileDownloadIcon />
          </IconButton>
          <IconButton
            color="inherit"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Importar árbol (JSON)"
          >
            <FileUploadIcon />
          </IconButton>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleImportFileChange}
          />
          <IconButton color="inherit" onClick={handleAddPerson} aria-label="Añadir persona">
            <AddIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <TreeSidebar
        open={personasDrawerOpen}
        onClose={() => setPersonasDrawerOpen(false)}
        treeId={treeId || ""}
        onAddPerson={handleAddPerson}
        onPersonClick={handlePersonClick}
      />
      <Box sx={{ flex: 1, position: "relative" }}>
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
        />
      </Box>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={handleEditPerson}>Editar</MenuItem>
        <MenuItem onClick={handleDeletePerson}>Eliminar</MenuItem>
      </Menu>
      <Menu
        anchorReference="anchorPosition"
        anchorPosition={
          edgeMenuPosition ? { top: edgeMenuPosition.top, left: edgeMenuPosition.left } : undefined
        }
        open={Boolean(edgeMenuPosition && selectedEdge && canDeleteEdge)}
        onClose={() => {
          setEdgeMenuPosition(null)
          setSelectedEdge(null)
        }}
      >
        <MenuItem onClick={handleDeleteRelationship}>Eliminar relación</MenuItem>
      </Menu>
      <PersonForm
        open={personFormOpen}
        onClose={() => {
          setPersonFormOpen(false)
          setSelectedPersonId(undefined)
        }}
        personId={selectedPersonId}
        treeId={treeId || ""}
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
        />
      )}
      <Dialog open={Boolean(pendingCoupleChild)} onClose={() => setPendingCoupleChild(null)}>
        <DialogTitle>Añadir como hijo/a de la pareja</DialogTitle>
        <DialogContent>
          Se crearán las relaciones de progenitor desde ambos padres hacia esta persona.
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
      >
        <DialogTitle>Importar árbol</DialogTitle>
        <DialogContent>
          Esto reemplazará todas las personas y relaciones del árbol actual con el contenido del
          archivo. ¿Continuar?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportConfirmOpen(false)} disabled={importing}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleImportConfirm} disabled={importing}>
            {importing ? "Importando…" : "Importar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
