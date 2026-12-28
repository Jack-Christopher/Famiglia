import { describe, it, expect } from "vitest"
import { Node, Edge } from "@xyflow/react"
import {
  transformGraphForCouples,
  isCoupleNodeId,
  getCouplePersonIds,
} from "./coupleGraphTransform"

describe("coupleGraphTransform", () => {
  it("detects couple node ids", () => {
    expect(isCoupleNodeId("couple-aaa-bbb")).toBe(true)
    expect(isCoupleNodeId("person-1")).toBe(false)
    expect(getCouplePersonIds("couple-aaa-bbb")).toEqual(["aaa", "bbb"])
  })

  it("inserts spouse label node for spouse relationships", () => {
    const nodes: Node[] = [
      { id: "p1", position: { x: 0, y: 0 }, data: { label: "A" }, type: "person" },
      { id: "p2", position: { x: 100, y: 0 }, data: { label: "B" }, type: "person" },
    ]
    const edges: Edge[] = [
      {
        id: "r1",
        source: "p1",
        target: "p2",
        data: { relationshipType: "spouse" },
      },
    ]
    const relationships = [
      {
        _id: "r1",
        type: "spouse",
        from_person_id: "p1",
        to_person_id: "p2",
      },
    ]

    const { nodes: outNodes, edges: outEdges } = transformGraphForCouples(
      nodes,
      edges,
      relationships
    )

    const couple = outNodes.find((n) => isCoupleNodeId(n.id))
    expect(couple).toBeTruthy()
    expect(outEdges.some((e) => e.data && (e.data as any).relationshipId === "r1")).toBe(true)
  })
})
