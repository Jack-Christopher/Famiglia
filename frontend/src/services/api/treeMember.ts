import api from "@/services/lib/axios"

export type TreeRole = "owner" | "admin" | "editor" | "viewer" | "suggester"

export interface TreeMemberUser {
  _id: string
  full_name?: string
  email: string
}

export interface TreeMember {
  _id: string
  tree_id: string
  user_id: string
  role: TreeRole
  invited_by?: string
  user?: TreeMemberUser | null
  created_at?: string
}

export async function getTreeMembers(treeId: string) {
  const res = await api.get(`/api/tree-members/tree/${treeId}`)
  return res.data as { success: boolean; data: TreeMember[]; message?: string }
}

export async function inviteTreeMember(treeId: string, payload: { email: string; role: TreeRole }) {
  const res = await api.post(`/api/tree-members/tree/${treeId}/invite`, payload)
  return res.data as { success: boolean; data: TreeMember; message?: string }
}

export async function updateTreeMemberRole(treeId: string, userId: string, role: TreeRole) {
  const res = await api.put(`/api/tree-members/tree/${treeId}/user/${userId}/role`, { role })
  return res.data as { success: boolean; data: TreeMember; message?: string }
}

export async function removeTreeMember(treeId: string, userId: string) {
  const res = await api.delete(`/api/tree-members/tree/${treeId}/user/${userId}`)
  return res.data as { success: boolean; message?: string }
}
