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

const RELATIONSHIP_TYPES = new Set([
  "parent",
  "child",
  "spouse",
  "sibling",
  "adopted_parent",
  "adopted_child",
  "step_parent",
  "step_child",
  "guardian",
  "ward"
])
const GENDERS = new Set(["male", "female", "other", "unknown"])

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
 * Valida completamente un JSON de importación antes de enviarlo al backend.
 * Lanza un Error con un mensaje legible si algo no es válido.
 */
export function validateTreeImportJSON(data: unknown): TreeExportJSON {
  if (!isTreeExportJSON(data)) {
    throw new Error(
      "El archivo no tiene el formato esperado de árbol genealógico (famiglia-tree)."
    )
  }
  if (data.version !== FORMAT_VERSION) {
    throw new Error(`Versión de archivo no soportada: ${data.version}`)
  }

  const personIds = new Set<string>()
  const persons: TreeExportPerson[] = data.persons.map((raw, index) => {
    if (!raw || typeof raw !== "object") {
      throw new Error(`Persona #${index + 1} inválida`)
    }
    const p = raw as unknown as Record<string, unknown>
    if (typeof p._id !== "string" || !p._id.trim()) {
      throw new Error(`Persona #${index + 1} sin _id`)
    }
    if (personIds.has(p._id)) {
      throw new Error(`Persona duplicada en el archivo: ${p._id}`)
    }
    personIds.add(p._id)
    if (typeof p.first_name !== "string" || !p.first_name.trim()) {
      throw new Error(`La persona #${index + 1} no tiene nombre`)
    }
    for (const field of ["last_name", "birth_date", "death_date", "gender", "notes"]) {
      if (p[field] !== undefined && p[field] !== null && typeof p[field] !== "string") {
        throw new Error(`Campo ${field} inválido en la persona #${index + 1}`)
      }
    }
    if (p.gender && !GENDERS.has(String(p.gender))) {
      throw new Error(`Género inválido en la persona #${index + 1}`)
    }
    for (const field of ["birth_date", "death_date"]) {
      const value = p[field]
      if (typeof value === "string" && value && Number.isNaN(new Date(value).getTime())) {
        throw new Error(`Fecha ${field} inválida en la persona #${index + 1}`)
      }
    }
    if (
      typeof p.birth_date === "string" &&
      p.birth_date &&
      typeof p.death_date === "string" &&
      p.death_date &&
      new Date(p.death_date) < new Date(p.birth_date)
    ) {
      throw new Error(
        `La fecha de fallecimiento es anterior al nacimiento en la persona #${index + 1}`
      )
    }
    const person: TreeExportPerson = {
      _id: p._id,
      first_name: p.first_name,
      last_name: p.last_name as string | undefined,
      birth_date: p.birth_date as string | undefined,
      death_date: p.death_date as string | undefined,
      gender: p.gender as string | undefined,
      notes: p.notes as string | undefined
    }
    if (p.photos !== undefined) {
      if (!Array.isArray(p.photos) || p.photos.some((x) => typeof x !== "string")) {
        throw new Error(`Fotos inválidas en la persona #${index + 1}`)
      }
      ;(person as unknown as Record<string, unknown>).photos = p.photos
    }
    if (p.metadata !== undefined) {
      if (!p.metadata || typeof p.metadata !== "object" || Array.isArray(p.metadata)) {
        throw new Error(`Metadatos inválidos en la persona #${index + 1}`)
      }
      ;(person as unknown as Record<string, unknown>).metadata = p.metadata
    }
    return person
  })

  const relationshipKeys = new Set<string>()
  const relationships: TreeExportRelationship[] = data.relationships.map((raw, index) => {
    if (!raw || typeof raw !== "object") {
      throw new Error(`Relación #${index + 1} inválida`)
    }
    const r = raw as unknown as Record<string, unknown>
    if (typeof r.type !== "string" || !RELATIONSHIP_TYPES.has(r.type)) {
      throw new Error(`Tipo de relación inválido en la relación #${index + 1}: ${String(r.type)}`)
    }
    if (
      typeof r.from_person_id !== "string" ||
      typeof r.to_person_id !== "string" ||
      !personIds.has(r.from_person_id) ||
      !personIds.has(r.to_person_id)
    ) {
      throw new Error(
        `La relación #${index + 1} referencia una persona que no existe en el archivo`
      )
    }
    if (r.from_person_id === r.to_person_id) {
      throw new Error(`La relación #${index + 1} referencia a la misma persona`)
    }
    const key = `${r.type}:${r.from_person_id}:${r.to_person_id}`
    if (relationshipKeys.has(key)) {
      throw new Error(`Relación duplicada en el archivo (#${index + 1})`)
    }
    relationshipKeys.add(key)
    if (r.metadata !== undefined && (typeof r.metadata !== "object" || r.metadata === null || Array.isArray(r.metadata))) {
      throw new Error(`Metadatos inválidos en la relación #${index + 1}`)
    }
    return {
      type: r.type,
      from_person_id: r.from_person_id,
      to_person_id: r.to_person_id,
      metadata: r.metadata as TreeExportRelationship["metadata"]
    }
  })

  const positionsRaw = data.node_positions as unknown
  if (!positionsRaw || typeof positionsRaw !== "object" || Array.isArray(positionsRaw)) {
    throw new Error("node_positions inválido")
  }
  const node_positions: TreeExportNodePositions = {}
  for (const [key, value] of Object.entries(positionsRaw as Record<string, unknown>)) {
    if (
      !value ||
      typeof value !== "object" ||
      typeof (value as Record<string, unknown>).x !== "number" ||
      typeof (value as Record<string, unknown>).y !== "number" ||
      !Number.isFinite((value as Record<string, unknown>).x as number) ||
      !Number.isFinite((value as Record<string, unknown>).y as number)
    ) {
      throw new Error(`Posición inválida para el nodo ${key}`)
    }
    node_positions[key] = {
      x: (value as { x: number }).x,
      y: (value as { y: number }).y
    }
  }

  return {
    format: "famiglia-tree",
    version: FORMAT_VERSION,
    exported_at: data.exported_at,
    tree_name: data.tree_name,
    persons,
    relationships,
    node_positions
  }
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
        resolve(validateTreeImportJSON(data))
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
      let mapped = false
      for (
        let index = rest.indexOf("-");
        index !== -1;
        index = rest.indexOf("-", index + 1)
      ) {
        const id1 = rest.slice(0, index)
        const id2 = rest.slice(index + 1)
        const new1 = oldToNewId.get(id1)
        const new2 = oldToNewId.get(id2)
        if (new1 && new2) {
          const newKey =
            new1 < new2
              ? `${couplePrefix}${new1}-${new2}`
              : `${couplePrefix}${new2}-${new1}`
          result[newKey] = pos
          mapped = true
          break
        }
      }
      if (!mapped) continue
    } else {
      const newId = oldToNewId.get(nodeId)
      if (newId) result[newId] = pos
    }
  }
  return result
}

export { isTreeExportJSON }
