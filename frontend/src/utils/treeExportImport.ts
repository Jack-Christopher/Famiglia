/**
 * Formato JSON para exportar/importar un árbol genealógico.
 * - persons: datos de personas (con _id para mapear en importación).
 * - relationships: relaciones entre personas (from_person_id, to_person_id referencian _id de persons).
 * - node_positions: posiciones en canvas (claves = id de persona o "couple-id1-id2").
 */
export interface TreeExportPerson {
  _id: string
  first_name: string
  last_name?: string
  birth_date?: string
  death_date?: string
  gender?: string
  notes?: string
}

export interface TreeExportRelationship {
  type: string
  from_person_id: string
  to_person_id: string
  metadata?: { date?: string; location?: string; notes?: string }
}

export interface TreeExportNodePositions {
  [nodeId: string]: { x: number; y: number }
}

export interface TreeExportJSON {
  format: "famiglia-tree"
  version: number
  exported_at: string
  tree_name?: string
  persons: TreeExportPerson[]
  relationships: TreeExportRelationship[]
  node_positions: TreeExportNodePositions
}

const FORMAT_VERSION = 1

function isTreeExportJSON(data: unknown): data is TreeExportJSON {
  if (!data || typeof data !== "object") return false
  const d = data as Record<string, unknown>
  return (
    d.format === "famiglia-tree" &&
    typeof d.version === "number" &&
    Array.isArray(d.persons) &&
    Array.isArray(d.relationships) &&
    typeof d.node_positions === "object" &&
    d.node_positions !== null
  )
}

/**
 * Genera el JSON de exportación a partir del estado del árbol (persons, relationships, nodes).
 */
export function buildTreeExport(
  persons: Array<{
    _id: string
    first_name?: string
    last_name?: string
    birth_date?: string
    death_date?: string
    gender?: string
    notes?: string
  }>,
  relationships: Array<{
    type: string
    from_person_id?: string
    to_person_id?: string
    metadata?: { date?: string; location?: string; notes?: string }
  }>,
  nodePositions: TreeExportNodePositions,
  treeName?: string
): TreeExportJSON {
  const exported_at = new Date().toISOString()
  const personsExport: TreeExportPerson[] = persons.map((p) => ({
    _id: String(p._id),
    first_name: p.first_name ?? "",
    last_name: p.last_name,
    birth_date: p.birth_date,
    death_date: p.death_date,
    gender: p.gender,
    notes: p.notes
  }))
  const relationshipsExport: TreeExportRelationship[] = relationships.map((r) => ({
    type: r.type,
    from_person_id: String(r.from_person_id ?? ""),
    to_person_id: String(r.to_person_id ?? ""),
    metadata: r.metadata
  }))
  return {
    format: "famiglia-tree",
    version: FORMAT_VERSION,
    exported_at,
    tree_name: treeName,
    persons: personsExport,
    relationships: relationshipsExport,
    node_positions: { ...nodePositions }
  }
}

/**
 * Descarga el JSON del árbol como archivo.
 */
export function downloadTreeJSON(data: TreeExportJSON, filename?: string): void {
  const name = filename ?? `arbol-${data.exported_at.slice(0, 10)}.json`
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Parsea un archivo JSON y valida que sea un TreeExportJSON.
 */
export function parseTreeImportFile(file: File): Promise<TreeExportJSON> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const text = reader.result as string
        const data = JSON.parse(text) as unknown
        if (!isTreeExportJSON(data)) {
          reject(new Error("El archivo no tiene el formato esperado de árbol genealógico (famiglia-tree)."))
          return
        }
        resolve(data)
      } catch (e) {
        reject(e instanceof Error ? e : new Error("JSON inválido"))
      }
    }
    reader.onerror = () => reject(new Error("No se pudo leer el archivo"))
    reader.readAsText(file, "UTF-8")
  })
}

/**
 * Remapea node_positions usando un mapa oldId -> newId.
 * Las claves "couple-id1-id2" se convierten en "couple-newId1-newId2".
 */
export function remapNodePositions(
  nodePositions: TreeExportNodePositions,
  oldToNewId: Map<string, string>
): TreeExportNodePositions {
  const result: TreeExportNodePositions = {}
  const couplePrefix = "couple-"
  for (const [nodeId, pos] of Object.entries(nodePositions)) {
    if (nodeId.startsWith(couplePrefix)) {
      const rest = nodeId.slice(couplePrefix.length)
      const parts = rest.split("-")
      if (parts.length >= 2) {
        const id1 = parts[0]
        const id2 = parts.slice(1).join("-")
        const new1 = oldToNewId.get(id1)
        const new2 = oldToNewId.get(id2)
        if (new1 && new2) {
          const newKey = new1 < new2 ? `${couplePrefix}${new1}-${new2}` : `${couplePrefix}${new2}-${new1}`
          result[newKey] = pos
        }
      }
    } else {
      const newId = oldToNewId.get(nodeId)
      if (newId) result[newId] = pos
    }
  }
  return result
}

export { isTreeExportJSON }
