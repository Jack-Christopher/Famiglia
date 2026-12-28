import api from "@/services/lib/axios"

export type SuggestionEntity = "person" | "relationship"
export type SuggestionAction = "create" | "update" | "delete"
export type SuggestionStatus = "pending" | "approved" | "rejected"

export interface SuggestionUserRef {
  _id: string
  full_name?: string
  email?: string
}

export interface Suggestion {
  _id: string
  tree_id: string
  entity?: SuggestionEntity
  type: SuggestionAction
  person_id?: string
  relationship_id?: string
  data: Record<string, any>
  status: SuggestionStatus
  suggested_by: string | SuggestionUserRef
  reviewed_by?: string | SuggestionUserRef
  reviewed_at?: string
  created_at?: string
}

export interface CreateSuggestionInput {
  tree_id: string
  type: SuggestionAction
  entity: SuggestionEntity
  person_id?: string
  relationship_id?: string
  data: Record<string, any>
}

export async function getSuggestions(treeId: string, status?: SuggestionStatus) {
  const res = await api.get("/api/suggestions", {
    params: { tree_id: treeId, ...(status ? { status } : {}) }
  })
  return res.data as { success: boolean; data: Suggestion[]; message?: string }
}

export async function createSuggestion(payload: CreateSuggestionInput) {
  const res = await api.post("/api/suggestions", payload)
  return res.data as { success: boolean; data: Suggestion; message?: string }
}

export async function approveSuggestion(id: string) {
  const res = await api.post(`/api/suggestions/${id}/approve`)
  return res.data as { success: boolean; data: Suggestion; message?: string }
}

export async function rejectSuggestion(id: string) {
  const res = await api.post(`/api/suggestions/${id}/reject`)
  return res.data as { success: boolean; data: Suggestion; message?: string }
}

export async function deleteSuggestion(id: string) {
  const res = await api.delete(`/api/suggestions/${id}`)
  return res.data as { success: boolean; message?: string }
}
