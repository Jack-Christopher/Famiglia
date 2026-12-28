import { describe, it, expect } from "vitest"
import {
  buildTreeExport,
  remapNodePositions,
  validateTreeImportJSON
} from "./treeExportImport"

function basePayload() {
  return {
    format: "famiglia-tree",
    version: 1,
    exported_at: "2026-01-01T00:00:00.000Z",
    persons: [
      { _id: "p1", first_name: "Ana", last_name: "García", gender: "female" },
      { _id: "p2", first_name: "Luis", gender: "male" }
    ],
    relationships: [{ type: "parent", from_person_id: "p1", to_person_id: "p2" }],
    node_positions: { p1: { x: 1, y: 2 }, "couple-p1-p2": { x: 3, y: 4 } }
  }
}

describe("validateTreeImportJSON", () => {
  it("accepts a valid export payload", () => {
    const result = validateTreeImportJSON(basePayload())
    expect(result.persons).toHaveLength(2)
    expect(result.relationships).toHaveLength(1)
    expect(result.node_positions.p1).toEqual({ x: 1, y: 2 })
  })

  it("rejects unsupported versions and malformed base shape", () => {
    expect(() => validateTreeImportJSON({ ...basePayload(), version: 99 })).toThrow(
      /Versión/
    )
    expect(() => validateTreeImportJSON({ nope: true })).toThrow(/formato esperado/)
  })

  it("rejects duplicate person ids, missing names and invalid dates", () => {
    const payload = basePayload()
    payload.persons.push({ _id: "p1", first_name: "Otra", gender: "female" })
    expect(() => validateTreeImportJSON(payload)).toThrow(/duplicada/)

    const noName = basePayload()
    ;(noName.persons[0] as any).first_name = ""
    expect(() => validateTreeImportJSON(noName)).toThrow(/no tiene nombre/)

    const badDates = basePayload()
    ;(badDates.persons[0] as any).birth_date = "2020-01-01T00:00:00.000Z"
    ;(badDates.persons[0] as any).death_date = "2010-01-01T00:00:00.000Z"
    expect(() => validateTreeImportJSON(badDates)).toThrow(/anterior al nacimiento/)
  })

  it("rejects relationships with unknown persons, self-reference, invalid type or duplicates", () => {
    const unknown = basePayload()
    unknown.relationships[0].to_person_id = "missing"
    expect(() => validateTreeImportJSON(unknown)).toThrow(/no existe/)

    const self = basePayload()
    self.relationships[0].to_person_id = "p1"
    expect(() => validateTreeImportJSON(self)).toThrow(/misma persona/)

    const badType = basePayload()
    ;(badType.relationships[0] as any).type = "enemy"
    expect(() => validateTreeImportJSON(badType)).toThrow(/Tipo de relación inválido/)

    const duplicate = basePayload()
    duplicate.relationships.push({ ...duplicate.relationships[0] })
    expect(() => validateTreeImportJSON(duplicate)).toThrow(/duplicada/)
  })

  it("rejects invalid node positions", () => {
    const payload = basePayload()
    ;(payload.node_positions as any).p1 = { x: "left", y: 2 }
    expect(() => validateTreeImportJSON(payload)).toThrow(/Posición inválida/)
  })
})

describe("export helpers", () => {
  it("builds an export payload and remaps ids/positions", () => {
    const exported = buildTreeExport(
      [
        { _id: "a", first_name: "Ana", birth_date: "1990-01-01T00:00:00.000Z" },
        { _id: "b", first_name: "Luis" }
      ],
      [{ type: "parent", from_person_id: "a", to_person_id: "b" }],
      { a: { x: 1, y: 2 }, "couple-a-b": { x: 3, y: 4 } },
      "Familia"
    )
    expect(exported.format).toBe("famiglia-tree")
    expect(exported.persons).toHaveLength(2)
    expect(exported.tree_name).toBe("Familia")
    expect(validateTreeImportJSON(exported)).toBeTruthy()

    const remapped = remapNodePositions(exported.node_positions, new Map([
      ["a", "newA"],
      ["b", "newB"]
    ]))
    expect(remapped).toEqual({
      newA: { x: 1, y: 2 },
      "couple-newA-newB": { x: 3, y: 4 }
    })
  })
})
