import api from "@/services/lib/axios"

export async function getPersons(treeId: string) {
  const res = await api.get(`/api/persons?tree_id=${treeId}`)
  return res.data
}

export async function getPerson(id: string) {
  const res = await api.get(`/api/persons/${id}`)
  return res.data
}

export async function createPerson(data: any) {
  const res = await api.post("/api/persons", data)
  return res.data
}

export async function updatePerson(id: string, data: any) {
  const res = await api.put(`/api/persons/${id}`, data)
  return res.data
}

export async function updatePersonPosition(id: string, position: { x: number; y: number }) {
  const res = await api.put(`/api/persons/${id}/position`, position)
  return res.data
}

export async function deletePerson(id: string) {
  const res = await api.delete(`/api/persons/${id}`)
  return res.data
}

export async function searchPersons(treeId: string, query: string) {
  const res = await api.get(`/api/persons/search?tree_id=${treeId}&q=${encodeURIComponent(query)}`)
  return res.data
}
