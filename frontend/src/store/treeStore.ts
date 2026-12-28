import { create } from "zustand"
import { Node, Edge } from "@xyflow/react"
import { getPersons } from "@/services/api/person"
import { getRelationships as getRelationshipsAPI } from "@/services/api/relationship"
import { getTreeLayout, saveTreeLayout, type NodePositions } from "@/services/api/tree"
import { hierarchicalLayout, forceDirectedLayout } from "@/services/layout/treeLayout"
import {
  transformGraphForCouples,
  isCoupleNodeId,
  getCouplePersonIds
} from "@/store/coupleGraphTransform"
import { getRelationshipLabelEs } from "@/utils/relationshipLabels"

function nodePositionsFromNodes(nodes: Node[]): NodePositions {
  const pos: NodePositions = {}
  nodes.forEach((n) => {
    pos[n.id] = { x: n.position.x, y: n.position.y }
  })
  return pos
}

interface TreeState {
  treeId: string | null
  persons: any[]
  relationships: any[]
  nodes: Node[]
  edges: Edge[]
  selectedNode: Node | null
  loading: boolean
  error: string | null
  /** Centro de la vista actual (coords flow); si está definido, el próximo nodo nuevo se coloca aquí */
  initialPositionForNewNode: { x: number; y: number } | null
  setTreeId: (id: string | null) => void
  loadTree: (treeId: string) => Promise<void>
  setSelectedNode: (node: Node | null) => void
  setInitialPositionForNewNode: (pos: { x: number; y: number } | null) => void
  clearTreeError: () => void
  updateNodes: (nodes: Node[]) => void
  updateEdges: (edges: Edge[]) => void
}

export const useTreeStore = create<TreeState>((set, get) => ({
  treeId: null,
  persons: [],
  relationships: [],
  nodes: [],
  edges: [],
  selectedNode: null,
  loading: false,
  error: null,
  initialPositionForNewNode: null,
  setTreeId: (id) => set({ treeId: id }),
  setInitialPositionForNewNode: (pos) => set({ initialPositionForNewNode: pos }),
  clearTreeError: () => set({ error: null }),
  loadTree: async (treeId: string) => {
    set({ loading: true, error: null })
    try {
      const [personsRes, relationshipsRes, layoutRes] = await Promise.all([
        getPersons(treeId),
        getRelationshipsAPI(treeId),
        getTreeLayout(treeId).catch(() => ({ success: false, data: {} }))
      ])

      const persons = personsRes.success ? personsRes.data : []
      const relationships = relationshipsRes.success ? relationshipsRes.data : []
      const savedPositions: NodePositions = layoutRes.success && layoutRes.data ? layoutRes.data : {}

      // Convert persons to nodes (posición inicial desde BD o desde layout guardado)
      const nodes: Node[] = persons.map((person: any) => {
        const id = String(person._id ?? person.id ?? "")
        const pos = savedPositions[id] ?? person.position ?? { x: 0, y: 0 }
        return {
          id,
          type: "person",
          position: pos,
          data: {
            label: `${person.first_name} ${person.last_name || ""}`.trim(),
            firstName: person.first_name,
            lastName: person.last_name,
            birthDate: person.birth_date,
            deathDate: person.death_date,
            photo: person.photos?.[0],
            gender: person.gender
          }
        }
      })

      // Convert relationships to edges (IDs string, etiqueta en español)
      const rawEdges: Edge[] = relationships.map((rel: any) => ({
        id: String(rel._id ?? rel.id ?? ""),
        source: String(rel.from_person_id ?? rel.from_person ?? ""),
        target: String(rel.to_person_id ?? rel.to_person ?? ""),
        type: "smoothstep",
        label: getRelationshipLabelEs(rel.type),
        data: { relationshipType: rel.type },
        style: { stroke: getEdgeColor(rel.type) }
      }))

      // Visualización de parejas: nodo "Esposos" entre esposo y esposa; hijos salen de ese nodo
      const { nodes: graphNodes, edges: graphEdges } = transformGraphForCouples(
        nodes,
        rawEdges,
        relationships
      )

      const hasAllPositions =
        Object.keys(savedPositions).length > 0 &&
        graphNodes.every((n) => savedPositions[n.id] != null)

      const hasSomePositions = Object.keys(savedPositions).length > 0

      let finalNodes: Node[]
      if (hasAllPositions) {
        finalNodes = graphNodes.map((n) => ({
          ...n,
          position: savedPositions[n.id] ?? n.position
        }))
      } else if (hasSomePositions) {
        // Mantener posiciones guardadas; nodos nuevos (solo personas) en zona libre; nodos unión entre cónyuges
        const nodesWithPosition = graphNodes.filter((n) => savedPositions[n.id] != null)
        const nodesWithoutPosition = graphNodes.filter((n) => savedPositions[n.id] == null)
        const personsWithoutPosition = nodesWithoutPosition.filter((n) => !isCoupleNodeId(n.id))

        let minX = 0,
          minY = 0,
          maxX = 400,
          maxY = 400
        if (nodesWithPosition.length > 0) {
          const positions = nodesWithPosition.map((n) => savedPositions[n.id]!)
          minX = Math.min(...positions.map((p) => p.x))
          minY = Math.min(...positions.map((p) => p.y))
          maxX = Math.max(...positions.map((p) => p.x))
          maxY = Math.max(...positions.map((p) => p.y))
        }

        const spacing = 280
        const startX = maxX + spacing
        const startY = minY

        // Si hay un solo nodo nuevo y tenemos centro de vista guardado, colocarlo ahí (dentro de la vista)
        const viewCenter = get().initialPositionForNewNode
        const useViewCenter =
          viewCenter != null &&
          personsWithoutPosition.length === 1

        // Primera pasada: guardados → guardado; personas sin posición → vista o zona vacía; nodos unión sin posición → temporal (0,0)
        finalNodes = graphNodes.map((n) => {
          const saved = savedPositions[n.id]
          if (saved != null) {
            return { ...n, position: saved }
          }
          if (isCoupleNodeId(n.id)) {
            return { ...n, position: { x: 0, y: 0 } }
          }
          const index = personsWithoutPosition.findIndex((node) => node.id === n.id)
          let position: { x: number; y: number }
          if (useViewCenter && index === 0) {
            position = { x: viewCenter!.x, y: viewCenter!.y }
          } else {
            position = {
              x: startX,
              y: startY + index * 140
            }
          }
          return { ...n, position }
        })
        if (useViewCenter) set({ initialPositionForNewNode: null })

        // Map id → posición para calcular puntos medios
        const posMap = new Map(finalNodes.map((n) => [n.id, n.position]))

        // Segunda pasada: nodos unión sin posición guardada → punto medio entre los dos cónyuges
        finalNodes = finalNodes.map((n) => {
          if (savedPositions[n.id] != null || !isCoupleNodeId(n.id)) return n
          const ids = getCouplePersonIds(n.id)
          if (!ids) return n
          const p1 = posMap.get(ids[0])
          const p2 = posMap.get(ids[1])
          if (p1 && p2) {
            return {
              ...n,
              position: {
                x: (p1.x + p2.x) / 2,
                y: (p1.y + p2.y) / 2
              }
            }
          }
          return n
        })
        saveTreeLayout(treeId, nodePositionsFromNodes(finalNodes)).catch(console.error)
      } else {
        finalNodes =
          graphEdges.length > 0
            ? hierarchicalLayout(graphNodes, graphEdges)
            : forceDirectedLayout(graphNodes, graphEdges)
        saveTreeLayout(treeId, nodePositionsFromNodes(finalNodes)).catch(console.error)
      }

      set({
        treeId,
        persons,
        relationships,
        nodes: finalNodes,
        edges: graphEdges,
        loading: false,
        error: null,
      })
    } catch (error: any) {
      console.error("Failed to load tree", error)
      set({
        loading: false,
        error: error.response?.data?.message || error.message || "Error al cargar el árbol",
      })
    }
  },
  setSelectedNode: (node) => set({ selectedNode: node }),
  updateNodes: (nodes) => set({ nodes }),
  updateEdges: (edges) => set({ edges })
}))

function getEdgeColor(type: string): string {
  const colors: Record<string, string> = {
    parent: "#3B6FA8",
    child: "#3B6FA8",
    spouse: "#A35B0B",
    sibling: "#5B7FA6",
    adopted_parent: "#6B5B95",
    adopted_child: "#6B5B95",
    step_parent: "#B8731A",
    step_child: "#B8731A",
    guardian: "#2C6E8F",
    ward: "#2C6E8F"
  }
  return colors[type] || "#78889B"
}
