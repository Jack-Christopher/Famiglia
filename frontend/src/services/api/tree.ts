import api from "@/services/lib/axios"
import type { TreeRole } from "@/services/api/treeMember"
import type { TreeExportJSON } from "@/utils/treeExportImport"

export interface TreeSummary {
  _id: string
  name: string
  description?: string
  is_public?: boolean
  my_role?: TreeRole
  created_at?: string
  updated_at?: string
  createdAt?: string
  updatedAt?: string
  settings?: {
    layout?: string
    node_positions?: NodePositions
  }
}

export async function getTrees(): Promise<{ success: boolean; data: TreeSummary[] }> {
  const res = await api.get("/api/trees")
  return res.data
}

export async function getTree(id: string): Promise<{ success: boolean; data: TreeSummary }> {
  const res = await api.get(`/api/trees/${id}`)
  return res.data
}

export async function createTree(data: { name: string; description?: string; is_public?: boolean }) {
  const res = await api.post("/api/trees", data)
  return res.data
}

export async function updateTree(id: string, data: any) {
  const res = await api.put(`/api/trees/${id}`, data)
  return res.data
}

export async function deleteTree(id: string) {
  const res = await api.delete(`/api/trees/${id}`)
  return res.data
}

export type NodePositions = Record<string, { x: number; y: number }>

export async function getTreeLayout(treeId: string): Promise<{ success: boolean; data?: NodePositions }> {
  const res = await api.get(`/api/trees/${treeId}/layout`)
  return res.data
}

export async function saveTreeLayout(treeId: string, positions: NodePositions): Promise<{ success: boolean }> {
  const res = await api.put(`/api/trees/${treeId}/layout`, { positions })
  return res.data
}

export interface ImportTreeResult {
  persons_created: number
  relationships_created: number
  node_positions: NodePositions
}

export async function importTree(
  treeId: string,
  data: TreeExportJSON
): Promise<{ success: boolean; data: ImportTreeResult }> {
  const res = await api.post(`/api/trees/${treeId}/import`, data)
  return res.data
}
