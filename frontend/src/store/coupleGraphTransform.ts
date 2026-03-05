import { Node, Edge } from "@xyflow/react"

const COUPLE_NODE_PREFIX = "couple-"

/**
 * Genera un id estable para el nodo de pareja (orden alfabético de ids).
 */
function coupleNodeId(id1: string, id2: string): string {
  return id1 < id2 ? `${COUPLE_NODE_PREFIX}${id1}-${id2}` : `${COUPLE_NODE_PREFIX}${id2}-${id1}`
}

export function isCoupleNodeId(id: string): boolean {
  return id.startsWith(COUPLE_NODE_PREFIX)
}

/**
 * Extrae los ids de los dos cónyuges del id del nodo de pareja.
 * Formato: couple-<id1>-<id2> (ObjectIds no contienen guiones).
 */
export function getCouplePersonIds(coupleNodeId: string): [string, string] | null {
  if (!isCoupleNodeId(coupleNodeId)) return null
  const rest = coupleNodeId.slice(COUPLE_NODE_PREFIX.length)
  const parts = rest.split("-")
  if (parts.length >= 2 && parts[0] && parts[1]) return [parts[0], parts[1]]
  return null
}

/**
 * Transforma el grafo para visualizar parejas como:
 * [Esposo] --- [nodo "Esposos"] --- [Esposa]
 *                    |
 *              (hijos debajo)
 * Los datos de relaciones no cambian; solo la representación en nodos/edges.
 */
export function transformGraphForCouples(
  personNodes: Node[],
  edges: Edge[],
  relationships: Array<{ type: string; from_person_id?: string; to_person_id?: string; _id?: string }>
): { nodes: Node[]; edges: Edge[] } {
  const nodeIds = new Set(personNodes.map((n) => n.id))
  const coupleNodes: Node[] = []
  const newEdges: Edge[] = []
  const spousePairs = new Map<string, { id1: string; id2: string; relationshipId: string }>()
  const coupleChildren = new Map<string, Set<string>>() // coupleId -> Set<childId>

  // Recoger parejas (spouse) — una persona puede estar en varias parejas
  relationships.forEach((rel) => {
    if (rel.type !== "spouse") return
    const a = String(rel.from_person_id ?? "")
    const b = String(rel.to_person_id ?? "")
    if (!a || !b || !nodeIds.has(a) || !nodeIds.has(b)) return
    const cid = coupleNodeId(a, b)
    if (spousePairs.has(cid)) return
    const id1 = a < b ? a : b
    const id2 = a < b ? b : a
    spousePairs.set(cid, { id1, id2, relationshipId: String(rel._id ?? "") })
    coupleChildren.set(cid, new Set())
  })

  // Hijos por progenitor: cada persona puede tener hijos con distintas parejas
  const childrenByParent = new Map<string, Set<string>>()
  relationships.forEach((rel) => {
    if (rel.type !== "parent") return
    const parentId = String(rel.from_person_id ?? "")
    const childId = String(rel.to_person_id ?? "")
    if (!parentId || !childId || !nodeIds.has(childId)) return
    if (!childrenByParent.has(parentId)) childrenByParent.set(parentId, new Set())
    childrenByParent.get(parentId)!.add(childId)
  })

  // Un hijo pertenece a una pareja solo si AMBOS son progenitores de ese hijo (intersección)
  spousePairs.forEach(({ id1, id2 }, cid) => {
    const children1 = childrenByParent.get(id1) ?? new Set()
    const children2 = childrenByParent.get(id2) ?? new Set()
    const common = new Set<string>()
    children1.forEach((c) => {
      if (children2.has(c)) common.add(c)
    })
    coupleChildren.set(cid, common)
  })

  // Crear nodos "Esposos"
  spousePairs.forEach(({ id1, id2 }, cid) => {
    coupleNodes.push({
      id: cid,
      type: "spouseLabel",
      position: { x: 0, y: 0 },
      data: { label: "Esposos" }
    })
  })

  // Edges a conservar: excluir spouse y parent que salen de miembros de pareja hacia sus hijos comunes
  // Marcar tipo de relación en cada edge para filtrar después
  relationships.forEach((rel) => {
    const from = String(rel.from_person_id ?? "")
    const to = String(rel.to_person_id ?? "")
    const e = edges.find(
      (x) => String(x.source) === from && String(x.target) === to
    )
    if (e) (e as any).data = { ...(e as any).data, relationshipType: rel.type }
  })

  const skipEdge = (e: Edge): boolean => {
    const src = String(e.source)
    const tgt = String(e.target)
    if ((e as any).data?.relationshipType === "spouse") return true
    for (const [, { id1, id2 }] of spousePairs) {
      const children = coupleChildren.get(coupleNodeId(id1, id2))
      if (children && (src === id1 || src === id2) && children.has(tgt)) return true
    }
    return false
  }

  edges.forEach((e) => {
    if (skipEdge(e)) return
    newEdges.push(e)
  })

  // Conectar cada miembro de la pareja al nodo Esposos (horizontal); data.relationshipId para poder borrar desde la UI
  spousePairs.forEach(({ id1, id2, relationshipId }, cid) => {
    const spouseEdgeData = { relationshipId }
    newEdges.push({
      id: `edge-${id1}-${cid}`,
      source: id1,
      target: cid,
      sourceHandle: "right",
      targetHandle: "left",
      type: "straight",
      data: spouseEdgeData,
      style: { stroke: "#d32f2f" }
    })
    newEdges.push({
      id: `edge-${id2}-${cid}`,
      source: id2,
      target: cid,
      sourceHandle: "left",
      targetHandle: "right",
      type: "straight",
      data: spouseEdgeData,
      style: { stroke: "#d32f2f" }
    })
    const children = coupleChildren.get(cid)
    children?.forEach((childId) => {
      const childNode = personNodes.find((n) => n.id === childId)
      const gender = (childNode?.data as any)?.gender
      const childLabel =
        gender === "female" ? "Hija" : gender === "male" ? "Hijo" : "Hijo/a"
      newEdges.push({
        id: `edge-${cid}-${childId}`,
        source: cid,
        target: childId,
        sourceHandle: "bottom",
        targetHandle: "top",
        type: "smoothstep",
        label: childLabel,
        data: { relationshipType: "parent" },
        style: { stroke: "#1976d2" }
      })
    })
  })

  return {
    nodes: [...personNodes, ...coupleNodes],
    edges: newEdges
  }
}
