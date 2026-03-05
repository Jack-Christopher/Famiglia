import api from "@/services/lib/axios"

export async function getRelationships(treeId: string) {
  const res = await api.get(`/api/relationships?tree_id=${treeId}`)
  return res.data
}

export async function getRelationship(id: string) {
  const res = await api.get(`/api/relationships/${id}`)
  return res.data
}

export async function getRelationshipsByPerson(treeId: string, personId: string) {
  const res = await api.get(`/api/relationships/person/${personId}?tree_id=${treeId}`)
  return res.data
}

export async function createRelationship(data: any) {
  const res = await api.post("/api/relationships", data)
  return res.data
}

export async function updateRelationship(id: string, data: any) {
  const res = await api.put(`/api/relationships/${id}`, data)
  return res.data
}

export async function deleteRelationship(id: string) {
  const res = await api.delete(`/api/relationships/${id}`)
  return res.data
}
