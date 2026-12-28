import { describe, it, expect } from "vitest"
import {
  applyTreeLayout,
  forceDirectedLayout,
  hierarchicalLayout,
  radialLayout
} from "./treeLayout"

const nodes = [
  { id: "a", position: { x: 0, y: 0 }, data: { label: "A" } },
  { id: "b", position: { x: 0, y: 0 }, data: { label: "B" } },
  { id: "c", position: { x: 0, y: 0 }, data: { label: "C" } },
  { id: "d", position: { x: 0, y: 0 }, data: { label: "D" } }
]

const edges = [
  { id: "e1", source: "a", target: "b", data: { relationshipType: "parent" } },
  { id: "e2", source: "a", target: "c", data: { relationshipType: "parent" } },
  { id: "e3", source: "b", target: "d", data: { relationshipType: "spouse" } }
]

function positionsOf(layoutNodes: Array<{ id: string; position: { x: number; y: number } }>) {
  return Object.fromEntries(layoutNodes.map((node) => [node.id, node.position]))
}

describe("deterministic layouts", () => {
  it("hierarchicalLayout is deterministic and positions all nodes with numbers", () => {
    const first = positionsOf(hierarchicalLayout(nodes, edges))
    const second = positionsOf(hierarchicalLayout(nodes, edges))
    expect(first).toEqual(second)
    for (const pos of Object.values(first)) {
      expect(Number.isFinite(pos.x)).toBe(true)
      expect(Number.isFinite(pos.y)).toBe(true)
    }
  })

  it("radialLayout is deterministic and positions all nodes", () => {
    const first = positionsOf(radialLayout(nodes, edges))
    const second = positionsOf(radialLayout(nodes, edges))
    expect(first).toEqual(second)
    expect(Object.keys(first).sort()).toEqual(["a", "b", "c", "d"])
  })

  it("forceDirectedLayout is deterministic and positions all nodes", () => {
    const first = positionsOf(forceDirectedLayout(nodes, edges))
    const second = positionsOf(forceDirectedLayout(nodes, edges))
    expect(first).toEqual(second)
    for (const pos of Object.values(first)) {
      expect(Number.isFinite(pos.x)).toBe(true)
      expect(Number.isFinite(pos.y)).toBe(true)
    }
  })

  it("applyTreeLayout dispatches to the requested layout", () => {
    expect(positionsOf(applyTreeLayout("radial", nodes, edges))).toEqual(
      positionsOf(radialLayout(nodes, edges))
    )
    expect(positionsOf(applyTreeLayout("hierarchical", nodes, edges))).toEqual(
      positionsOf(hierarchicalLayout(nodes, edges))
    )
  })

  it("hierarchicalLayout keeps spouses together in the child's generation and places descendants below", () => {
    const treeNodes = [
      { id: "elena", type: "person", position: { x: 0, y: 0 }, data: { label: "Elena" } },
      { id: "tomas", type: "person", position: { x: 0, y: 0 }, data: { label: "Tomás" } },
      { id: "maria", type: "person", position: { x: 0, y: 0 }, data: { label: "María" } },
      { id: "andres", type: "person", position: { x: 0, y: 0 }, data: { label: "Andrés" } },
      { id: "diego", type: "person", position: { x: 0, y: 0 }, data: { label: "Diego" } },
      { id: "lucia", type: "person", position: { x: 0, y: 0 }, data: { label: "Lucía" } },
      {
        id: "couple-elena-tomas",
        type: "spouseLabel",
        position: { x: 0, y: 0 },
        data: { label: "Esposos" }
      },
      {
        id: "couple-maria-andres",
        type: "spouseLabel",
        position: { x: 0, y: 0 },
        data: { label: "Esposos" }
      }
    ]
    const treeEdges = [
      { id: "s1", source: "elena", target: "couple-elena-tomas" },
      { id: "s2", source: "tomas", target: "couple-elena-tomas" },
      { id: "s3", source: "maria", target: "couple-maria-andres" },
      { id: "s4", source: "andres", target: "couple-maria-andres" },
      {
        id: "p1",
        source: "couple-elena-tomas",
        target: "maria",
        data: { relationshipType: "parent" }
      },
      {
        id: "p2",
        source: "couple-elena-tomas",
        target: "diego",
        data: { relationshipType: "parent" }
      },
      {
        id: "p3",
        source: "couple-maria-andres",
        target: "lucia",
        data: { relationshipType: "parent" }
      }
    ]

    const pos = positionsOf(hierarchicalLayout(treeNodes, treeEdges))

    // Elena, Tomás, María and Andrés are two generations above Lucía; María/Andrés form a couple
    // in the same generation as Diego, not at the root level.
    expect(pos.elena.y).toBe(pos.tomas.y)
    expect(pos.maria.y).toBe(pos.andres.y)
    expect(pos.maria.y).toBe(pos.diego.y)
    expect(pos.maria.y).toBeGreaterThan(pos.elena.y)
    expect(pos.lucia.y).toBeGreaterThan(pos.maria.y)
    expect(pos["couple-elena-tomas"].x).toBeGreaterThan(pos.elena.x)
    expect(pos["couple-elena-tomas"].x).toBeLessThan(pos.tomas.x)
    expect(pos["couple-maria-andres"].x).toBeGreaterThan(pos.maria.x)
    expect(pos["couple-maria-andres"].x).toBeLessThan(pos.andres.x)
    expect(new Set(Object.keys(pos)).size).toBe(treeNodes.length)
  })
})
