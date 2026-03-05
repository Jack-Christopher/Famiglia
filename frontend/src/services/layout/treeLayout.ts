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
    height = 800,
    nodeWidth = 200,
    nodeHeight = 100,
    spacing = { x: 250, y: 150 }
  } = options

  // Build parent-child map
  const childrenMap = new Map<string, string[]>()
  const parentMap = new Map<string, string>()
  const rootNodes: string[] = []

  edges.forEach((edge) => {
    const relType = (edge as any).data?.relationshipType
    const isParent = relType === "parent" || edge.label === "parent"
    const isChild = relType === "child" || edge.label === "child"
    if (isParent || isChild) {
      const parentId = isParent ? edge.source : edge.target
      const childId = isParent ? edge.target : edge.source

      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, [])
      }
      childrenMap.get(parentId)!.push(childId)
      parentMap.set(childId, parentId)
    }
  })

  // Parejas: nodo "Esposos" tiene dos entradas (los dos cónyuges)
  const coupleToSpouses = new Map<string, [string, string]>()
  edges.forEach((edge) => {
    const targetNode = nodes.find((n) => n.id === edge.target)
    if (targetNode?.type === "spouseLabel") {
      const src = String(edge.source)
      if (!coupleToSpouses.has(edge.target)) {
        coupleToSpouses.set(edge.target, [src, ""])
      } else {
        const pair = coupleToSpouses.get(edge.target)!
        if (pair[1] === "") pair[1] = src
      }
    }
  })

  // Raíces: nodos sin padre en el mapa parent-child
  nodes.forEach((node) => {
    if (!parentMap.has(node.id)) {
      rootNodes.push(node.id)
    }
  })

  if (rootNodes.length === 0 && nodes.length > 0) {
    rootNodes.push(nodes[0].id)
  }

  const positioned = new Set<string>()
  const result: Node[] = []

  // Unidades de nivel 0: solos o grupo (esposo, nodo Esposos, esposa)
  type LevelUnit = { type: "single"; id: string } | { type: "couple"; coupleId: string; ids: [string, string, string] }
  const level0Units: LevelUnit[] = []
  const inCouple = new Set<string>()
  coupleToSpouses.forEach(([id1, id2], coupleId) => {
    if (!id2) return
    inCouple.add(id1)
    inCouple.add(id2)
    inCouple.add(coupleId)
    level0Units.push({ type: "couple", coupleId, ids: [id1, coupleId, id2] })
  })
  rootNodes.forEach((id) => {
    if (!inCouple.has(id)) level0Units.push({ type: "single", id })
  })

  const coupleNodeWidth = 24

  function positionNode(
    nodeId: string,
    level: number,
    index: number,
    totalInLevel: number,
    slotStart?: number,
    slotEnd?: number
  ) {
    if (positioned.has(nodeId)) return
    const node = nodes.find((n) => n.id === nodeId)
    if (!node) return
    const y = level * spacing.y + 100
    let x: number
    if (slotStart != null && slotEnd != null && slotEnd > slotStart) {
      const slotWidth = slotEnd - slotStart
      x = slotStart + (slotWidth / (totalInLevel + 1)) * (index + 1) - nodeWidth / 2
    } else {
      x = (width / (totalInLevel + 1)) * (index + 1) - nodeWidth / 2
    }
    result.push({ ...node, position: { x, y } })
    positioned.add(nodeId)
    const children = childrenMap.get(nodeId) || []
    const childSlotStart = slotStart ?? 0
    const childSlotEnd = slotEnd ?? width
    children.forEach((childId, childIndex) => {
      positionNode(childId, level + 1, childIndex, children.length, childSlotStart, childSlotEnd)
    })
  }

  function placeLevel0() {
    const totalUnits = level0Units.length
    level0Units.forEach((unit, unitIndex) => {
      const y = 100
      if (unit.type === "single") {
        const node = nodes.find((n) => n.id === unit.id)
        if (node && !positioned.has(unit.id)) {
          const x = (width / (totalUnits + 1)) * (unitIndex + 1) - nodeWidth / 2
          const slotStart = x
          const slotEnd = x + nodeWidth
          result.push({ ...node, position: { x, y } })
          positioned.add(unit.id)
          const children = childrenMap.get(unit.id) || []
          children.forEach((childId, childIndex) => {
            positionNode(childId, 1, childIndex, children.length, slotStart, slotEnd)
          })
        }
      } else {
        const [id1, coupleId, id2] = unit.ids
        const n1 = nodes.find((n) => n.id === id1)
        const n2 = nodes.find((n) => n.id === id2)
        const nc = nodes.find((n) => n.id === coupleId)
        const unitWidth = nodeWidth * 2 + spacing.x + coupleNodeWidth
        const baseX = (width / (totalUnits + 1)) * (unitIndex + 1) - unitWidth / 2
        const slotStart = baseX
        const slotEnd = baseX + unitWidth
        if (n1 && !positioned.has(id1)) {
          result.push({ ...n1, position: { x: baseX, y } })
          positioned.add(id1)
        }
        if (nc && !positioned.has(coupleId)) {
          result.push({ ...nc, position: { x: baseX + nodeWidth + spacing.x / 2, y } })
          positioned.add(coupleId)
        }
        if (n2 && !positioned.has(id2)) {
          result.push({ ...n2, position: { x: baseX + nodeWidth + spacing.x + coupleNodeWidth, y } })
          positioned.add(id2)
        }
        const children = childrenMap.get(coupleId) || []
        children.forEach((childId, childIndex) => {
          positionNode(childId, 1, childIndex, children.length, slotStart, slotEnd)
        })
      }
    })
  }

  placeLevel0()

  // Position remaining nodes (not in tree structure)
  nodes.forEach((node) => {
    if (!positioned.has(node.id)) {
      result.push({
        ...node,
        position: {
          x: Math.random() * (width - nodeWidth),
          y: Math.random() * (height - nodeHeight)
        }
      })
    }
  })

  return result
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

  // Position remaining nodes
  nodes.forEach((node) => {
    if (!positioned.has(node.id)) {
      const angle = Math.random() * 2 * Math.PI
      const radius = level * spacing.x
      result.push({
        ...node,
        position: {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle)
        }
      })
    }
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

  // Initialize positions randomly
  const positions = new Map<string, { x: number; y: number }>()
  nodes.forEach((node) => {
    positions.set(node.id, {
      x: Math.random() * width,
      y: Math.random() * height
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
