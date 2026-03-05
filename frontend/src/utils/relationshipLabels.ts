/**
 * Traducción de tipos de relación (API en inglés) a etiquetas en español para la UI.
 * Los datos en backend siguen en inglés.
 */
export const RELATIONSHIP_LABELS_ES: Record<string, string> = {
  parent: "Progenitor",
  child: "Hijo/a",
  spouse: "Esposos",
  sibling: "Hermano/a",
  adopted_parent: "Padre adoptivo",
  adopted_child: "Hijo adoptivo",
  step_parent: "Padrastro/Madrastra",
  step_child: "Hijastro/Hijastra",
  guardian: "Tutor",
  ward: "Pupilo"
}

export function getRelationshipLabelEs(type: string): string {
  return RELATIONSHIP_LABELS_ES[type] ?? type
}
