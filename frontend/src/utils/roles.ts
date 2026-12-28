import type { TreeRole } from "@/services/api/treeMember"

export const ROLE_LABELS: Record<TreeRole, string> = {
  owner: "Propietario",
  admin: "Administrador",
  editor: "Editor",
  suggester: "Sugestor",
  viewer: "Lector"
}

export const ROLE_DESCRIPTIONS: Record<TreeRole, string> = {
  owner: "Control total del árbol, miembros y configuración.",
  admin: "Invita y gestiona miembros, además de editar el árbol.",
  editor: "Añade, edita y elimina personas, relaciones y distribución.",
  suggester: "Propone cambios para que un editor los revise y apruebe.",
  viewer: "Consulta el árbol y exporta una copia sin modificarlo."
}

export const ROLE_ORDER: TreeRole[] = ["viewer", "suggester", "editor", "admin", "owner"]

export const ROLE_COLORS: Record<TreeRole, { bg: string; fg: string; border: string }> = {
  owner: { bg: "#DCE7F4", fg: "#0D2F55", border: "rgba(29, 78, 137, 0.28)" },
  admin: { bg: "#F6E7CF", fg: "#6E3E08", border: "rgba(163, 91, 11, 0.28)" },
  editor: { bg: "#E4EDF7", fg: "#1d4e89", border: "rgba(29, 78, 137, 0.22)" },
  suggester: { bg: "#F2EADF", fg: "#5E3B10", border: "rgba(163, 91, 11, 0.22)" },
  viewer: { bg: "#EEF1F5", fg: "#3F4E61", border: "rgba(63, 78, 97, 0.2)" }
}

export function canEditRole(role: TreeRole | undefined): boolean {
  return role === "owner" || role === "admin" || role === "editor"
}

export function canSuggestRole(role: TreeRole | undefined): boolean {
  return canEditRole(role) || role === "suggester"
}

export function canManageRole(role: TreeRole | undefined): boolean {
  return role === "owner" || role === "admin"
}
