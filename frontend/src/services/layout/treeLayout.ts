import { Node, Edge } from "@xyflow/react"

interface LayoutOptions {
  width?: number
  height?: number
  nodeWidth?: number
  nodeHeight?: number
  spacing?: { x: number; y: number }
}

export function hierarchicalLayout(
  nodes: Node[],
  edges: Edge[],
  options: LayoutOptions = {}
): Node[] {
  const {
    width = 1200,
    nodeWidth = 200,
    nodeHeight = 100,
    spacing = { x: 250, y: 150 }
  } = options

  const coupleNodeWidth = 24
  const siblingGap = Math.max(48, spacing.x * 0.6)
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  interface CoupleUnit {
    id: string
    members: [string, string]
  }

  // Detect canonical couples from "spouseLabel" nodes and their incoming edges.
  const coupleUnits: CoupleUnit[] = []
  const coupleMemberIds = new Set<string>()
  const canonicalCoupleNodeIds = new Set<string>()

  nodes.forEach((node) => {
    if (node.type !== "spouseLabel") return
    const members: string[] = []
    edges.forEach((edge) => {
      if (edge.target !== node.id) return
      const sourceId = String(edge.source)
      const sourceNode = nodeById.get(sourceId)
      if (!sourceNode || sourceNode.type === "spouseLabel") return
      if (!members.includes(sourceId)) members.push(sourceId)
    })
    if (members.length < 2) return
    const [a, b] = members
    if (coupleMemberIds.has(a) || coupleMemberIds.has(b)) return
    const unit: CoupleUnit = { id: node.id, members: [a, b] }
    coupleUnits.push(unit)
    canonicalCoupleNodeIds.add(node.id)
    coupleMemberIds.add(a)
    coupleMemberIds.add(b)
  })

  interface LayoutUnit {
    id: string
    kind: "single" | "couple"
    nodeId?: string
    couple?: CoupleUnit
  }

  const units = new Map<string, LayoutUnit>()
  const unitOrder: string[] = []
  const unitByPersonId = new Map<string, string>()

  const addUnit = (unit: LayoutUnit) => {
    if (units.has(unit.id)) return
    units.set(unit.id, unit)
    unitOrder.push(unit.id)
  }

  // Reserve canonical couple units first so members map to them regardless of node order.
  coupleUnits.forEach((couple) => {
    addUnit({ id: couple.id, kind: "couple", couple })
    couple.members.forEach((memberId) => unitByPersonId.set(memberId, couple.id))
  })

  nodes.forEach((node) => {
    if (node.type === "spouseLabel") {
      if (canonicalCoupleNodeIds.has(node.id)) return
      addUnit({ id: node.id, kind: "single", nodeId: node.id })
      return
    }
    const coupleUnitId = unitByPersonId.get(node.id)
    if (coupleUnitId) return
    addUnit({ id: node.id, kind: "single", nodeId: node.id })
  })

  const unitForNodeId = (nodeId: string): string | null => {
    const mapped = unitByPersonId.get(nodeId)
    if (mapped) return mapped
    return units.has(nodeId) ? nodeId : null
  }

  const parentChildren = new Map<string, Set<string>>()
  const childParents = new Map<string, Set<string>>()
  unitOrder.forEach((unitId) => {
    parentChildren.set(unitId, new Set())
    childParents.set(unitId, new Set())
  })

  edges.forEach((edge) => {
    const relType = (edge as any).data?.relationshipType
    const isParent = relType === "parent" || edge.label === "parent"
    const isChild = relType === "child" || edge.label === "child"
    if (!isParent && !isChild) return
    const parentNodeId = String(isParent ? edge.source : edge.target)
    const childNodeId = String(isParent ? edge.target : edge.source)
    const parentUnit = unitForNodeId(parentNodeId)
    const childUnit = unitForNodeId(childNodeId)
    if (!parentUnit || !childUnit || parentUnit === childUnit) return
    parentChildren.get(parentUnit)!.add(childUnit)
    childParents.get(childUnit)!.add(parentUnit)
  })

  const unitIndex = new Map(unitOrder.map((id, index) => [id, index]))
  const sortByUnitOrder = (ids: Iterable<string>) =>
    Array.from(ids).sort((a, b) => (unitIndex.get(a) ?? 0) - (unitIndex.get(b) ?? 0))

  // Longest-path generation assignment: spouses always share one generation.
  const levels = new Map<string, number>()
  const remainingParents = new Map<string, number>()
  unitOrder.forEach((id) => {
    levels.set(id, 0)
    remainingParents.set(id, childParents.get(id)?.size ?? 0)
  })

  const queue = unitOrder.filter((id) => (remainingParents.get(id) ?? 0) === 0)
  const processed = new Set<string>()
  let queueCursor = 0
  while (queueCursor < queue.length) {
    const current = queue[queueCursor++]
    processed.add(current)
    sortByUnitOrder(parentChildren.get(current) ?? []).forEach((childId) => {
      levels.set(childId, Math.max(levels.get(childId) ?? 0, (levels.get(current) ?? 0) + 1))
      const nextRemaining = (remainingParents.get(childId) ?? 1) - 1
      remainingParents.set(childId, nextRemaining)
      if (nextRemaining === 0) queue.push(childId)
    })
  }

  // Defensive handling of malformed cycles: never loop forever.
  let guard = 0
  while (processed.size < unitOrder.length && guard < unitOrder.length) {
    guard += 1
    let changed = false
    unitOrder.forEach((id) => {
      if (processed.has(id)) return
      const parents = childParents.get(id) ?? new Set<string>()
      if (parents.size === 0) {
        processed.add(id)
        return
      }
      const nextLevel =
        Math.max(...Array.from(parents, (parentId) => levels.get(parentId) ?? 0)) + 1
      if ((levels.get(id) ?? 0) < nextLevel) {
        levels.set(id, nextLevel)
        changed = true
      }
    })
    if (!changed) break
  }

  // Each unit belongs to one layout tree via its first parent to avoid duplicates.
  const layoutChildren = new Map<string, string[]>()
  const primaryParent = new Map<string, string>()
  unitOrder.forEach((parentId) => {
    sortByUnitOrder(parentChildren.get(parentId) ?? []).forEach((childId) => {
      if (primaryParent.has(childId)) return
      primaryParent.set(childId, parentId)
      if (!layoutChildren.has(parentId)) layoutChildren.set(parentId, [])
      layoutChildren.get(parentId)!.push(childId)
    })
  })

  const roots = unitOrder.filter((id) => !primaryParent.has(id))

  const ownWidth = (unit: LayoutUnit): number => {
    if (unit.kind === "couple") return nodeWidth * 2 + spacing.x + coupleNodeWidth
    const node = unit.nodeId ? nodeById.get(unit.nodeId) : undefined
    if (node?.type === "spouseLabel") return coupleNodeWidth
    return nodeWidth
  }

  const subtreeWidths = new Map<string, number>()
  const subtreeWidth = (unitId: string): number => {
    const cached = subtreeWidths.get(unitId)
    if (cached != null) return cached
    const unit = units.get(unitId)
    if (!unit) return 0
    const children = layoutChildren.get(unitId) ?? []
    let total = ownWidth(unit)
    if (children.length > 0) {
      const childrenTotal =
        children.reduce((sum, childId) => sum + subtreeWidth(childId), 0) +
        siblingGap * (children.length - 1)
      total = Math.max(total, childrenTotal)
    }
    subtreeWidths.set(unitId, total)
    return total
  }

  const positions = new Map<string, { x: number; y: number }>()

  const place = (unitId: string, spanStart: number, spanWidth: number) => {
    const unit = units.get(unitId)
    if (!unit) return
    const level = levels.get(unitId) ?? 0
    const y = 100 + level * spacing.y
    const widthOfUnit = ownWidth(unit)
    const x = spanStart + (spanWidth - widthOfUnit) / 2

    if (unit.kind === "couple" && unit.couple) {
      const [firstId, secondId] = unit.couple.members
      if (nodeById.has(firstId)) positions.set(firstId, { x, y })
      if (nodeById.has(unit.couple.id)) {
        positions.set(unit.couple.id, {
          x: x + nodeWidth + spacing.x / 2,
          y: y + Math.max(0, nodeHeight / 2 - 10)
        })
      }
      if (nodeById.has(secondId)) {
        positions.set(secondId, {
          x: x + nodeWidth + spacing.x + coupleNodeWidth,
          y
        })
      }
    } else if (unit.nodeId) {
      positions.set(unit.nodeId, { x, y })
    }

    const children = layoutChildren.get(unitId) ?? []
    if (children.length === 0) return
    const childrenTotal =
      children.reduce((sum, childId) => sum + subtreeWidth(childId), 0) +
      siblingGap * (children.length - 1)
    let cursor = spanStart + (spanWidth - childrenTotal) / 2
    children.forEach((childId) => {
      const childWidth = subtreeWidth(childId)
      place(childId, cursor, childWidth)
      cursor += childWidth + siblingGap
    })
  }

  const totalRootWidth =
    roots.reduce((sum, rootId) => sum + subtreeWidth(rootId), 0) +
    siblingGap * Math.max(0, roots.length - 1)
  let cursor = totalRootWidth < width ? (width - totalRootWidth) / 2 : 0
  roots.forEach((rootId) => {
    const rootWidth = subtreeWidth(rootId)
    place(rootId, cursor, rootWidth)
    cursor += rootWidth + siblingGap
  })

  return nodes.map((node, index) => ({
    ...node,
    position:
      positions.get(node.id) ?? {
        x: 60 + (index % 4) * spacing.x,
        y: 100 + ((levels.get(node.id) ?? 0) + 1) * spacing.y
      }
  }))
}

export function radialLayout(
  nodes: Node[],
  edges: Edge[],
  options: LayoutOptions = {}
): Node[] {
  const {
    width = 1200,
    height = 800,
    spacing = { x: 200, y: 200 }
  } = options

  // Find center node (node with most connections or first node)
  const connectionCount = new Map<string, number>()
  nodes.forEach((node) => connectionCount.set(node.id, 0))
  edges.forEach((edge) => {
    connectionCount.set(edge.source, (connectionCount.get(edge.source) || 0) + 1)
    connectionCount.set(edge.target, (connectionCount.get(edge.target) || 0) + 1)
  })

  const centerNodeId =
    Array.from(connectionCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    nodes[0]?.id

  const centerX = width / 2
  const centerY = height / 2

  // Build adjacency list
  const adjacency = new Map<string, string[]>()
  edges.forEach((edge) => {
    if (!adjacency.has(edge.source)) {
      adjacency.set(edge.source, [])
    }
    if (!adjacency.has(edge.target)) {
      adjacency.set(edge.target, [])
    }
    adjacency.get(edge.source)!.push(edge.target)
    adjacency.get(edge.target)!.push(edge.source)
  })

  const positioned = new Set<string>()
  const result: Node[] = []

  // Position center node
  const centerNode = nodes.find((n) => n.id === centerNodeId)
  if (centerNode) {
    result.push({
      ...centerNode,
      position: { x: centerX, y: centerY }
    })
    positioned.add(centerNodeId)
  }

  // Position nodes in rings around center
  let currentLevel = [centerNodeId]
  let level = 1

  while (currentLevel.length > 0 && positioned.size < nodes.length) {
    const nextLevel: string[] = []
    const nodesInLevel: string[] = []

    currentLevel.forEach((nodeId) => {
      const neighbors = adjacency.get(nodeId) || []
      neighbors.forEach((neighborId) => {
        if (!positioned.has(neighborId) && !nodesInLevel.includes(neighborId)) {
          nodesInLevel.push(neighborId)
          nextLevel.push(neighborId)
        }
      })
    })

    const angleStep = (2 * Math.PI) / nodesInLevel.length
    nodesInLevel.forEach((nodeId, index) => {
      const node = nodes.find((n) => n.id === nodeId)
      if (node) {
        const angle = index * angleStep
        const radius = level * spacing.x
        const x = centerX + radius * Math.cos(angle)
        const y = centerY + radius * Math.sin(angle)

        result.push({
          ...node,
          position: { x, y }
        })
        positioned.add(nodeId)
      }
    })

    currentLevel = nextLevel
    level++
  }

  // Position remaining nodes deterministically around the next ring.
  const remaining = nodes.filter((node) => !positioned.has(node.id))
  remaining.forEach((node, index) => {
    const angle = (index / Math.max(1, remaining.length)) * 2 * Math.PI
    const radius = level * spacing.x
    result.push({
      ...node,
      position: {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      }
    })
  })

  return result
}

export function forceDirectedLayout(
  nodes: Node[],
  edges: Edge[],
  options: LayoutOptions = {}
): Node[] {
  if (nodes.length === 0) return []

  const {
    width = 1200,
    height = 800,
    spacing = { x: 200, y: 200 }
  } = options

  // Initialize positions deterministically on a golden-angle spiral.
  const positions = new Map<string, { x: number; y: number }>()
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const baseRadius = Math.min(width, height) / 2.6
  const maxRadius = Math.min(width, height) / 2.2
  nodes.forEach((node, index) => {
    const ratio = nodes.length > 1 ? index / (nodes.length - 1) : 0
    const radius = baseRadius * Math.sqrt(ratio)
    const angle = index * goldenAngle
    positions.set(node.id, {
      x: width / 2 + radius * Math.cos(angle) + (ratio * maxRadius) / 4,
      y: height / 2 + radius * Math.sin(angle)
    })
  })

  // Simple force-directed simulation
  const iterations = 100
  const k = Math.sqrt((width * height) / nodes.length)
  const repulsion = k * 2
  const attraction = k

  for (let iter = 0; iter < iterations; iter++) {
    const forces = new Map<string, { x: number; y: number }>()
    nodes.forEach((node) => {
      forces.set(node.id, { x: 0, y: 0 })
    })

    // Repulsion between all nodes
    nodes.forEach((node1) => {
      nodes.forEach((node2) => {
        if (node1.id === node2.id) return

        const pos1 = positions.get(node1.id)!
        const pos2 = positions.get(node2.id)!
        const dx = pos1.x - pos2.x
        const dy = pos1.y - pos2.y
        const distance = Math.sqrt(dx * dx + dy * dy) || 1

        const force = repulsion / (distance * distance)
        const fx = (dx / distance) * force
        const fy = (dy / distance) * force

        const f1 = forces.get(node1.id)!
        f1.x += fx
        f1.y += fy
      })
    })

    // Attraction along edges
    edges.forEach((edge) => {
      const pos1 = positions.get(edge.source)!
      const pos2 = positions.get(edge.target)!
      const dx = pos2.x - pos1.x
      const dy = pos2.y - pos1.y
      const distance = Math.sqrt(dx * dx + dy * dy) || 1

      const force = (distance - spacing.x) * attraction
      const fx = (dx / distance) * force
      const fy = (dy / distance) * force

      const f1 = forces.get(edge.source)!
      const f2 = forces.get(edge.target)!
      f1.x += fx
      f1.y += fy
      f2.x -= fx
      f2.y -= fy
    })

    // Update positions
    const damping = 0.9
    nodes.forEach((node) => {
      const pos = positions.get(node.id)!
      const force = forces.get(node.id)!
      pos.x += force.x * damping
      pos.y += force.y * damping

      // Keep within bounds
      pos.x = Math.max(0, Math.min(width, pos.x))
      pos.y = Math.max(0, Math.min(height, pos.y))
    })
  }

  return nodes.map((node) => ({
    ...node,
    position: positions.get(node.id) || { x: 0, y: 0 }
  }))
}

export type LayoutType = "hierarchical" | "radial" | "force"

export function applyTreeLayout(type: LayoutType, nodes: Node[], edges: Edge[]): Node[] {
  if (type === "radial") return radialLayout(nodes, edges)
  if (type === "force") return forceDirectedLayout(nodes, edges)
  return hierarchicalLayout(nodes, edges)
}
