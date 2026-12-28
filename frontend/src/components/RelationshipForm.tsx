import { useState } from "react"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem
} from "@mui/material"
import { createRelationship } from "@/services/api/relationship"
import { createSuggestion } from "@/services/api/suggestion"
import { useTreeStore } from "@/store/treeStore"
import { useSnackbar } from "@/contexts/SnackbarContext"

interface RelationshipFormProps {
  open: boolean
  onClose: () => void
  treeId: string
  fromPersonId: string
  toPersonId: string
  /** Si es true, crea una sugerencia en lugar de crear la relación directamente. */
  suggestionMode?: boolean
}

const RELATIONSHIP_TYPES = [
  { value: "parent", label: "Padre/Madre" },
  { value: "child", label: "Hijo/Hija" },
  { value: "spouse", label: "Cónyuge" },
  { value: "sibling", label: "Hermano/Hermana" },
  { value: "adopted_parent", label: "Padre adoptivo" },
  { value: "adopted_child", label: "Hijo adoptivo" },
  { value: "step_parent", label: "Padrastro/Madrastra" },
  { value: "step_child", label: "Hijastro/Hijastra" },
  { value: "guardian", label: "Tutor" },
  { value: "ward", label: "Pupilo" }
]

export default function RelationshipForm({
  open,
  onClose,
  treeId,
  fromPersonId,
  toPersonId,
  suggestionMode = false
}: RelationshipFormProps) {
  const [type, setType] = useState("parent")
  const [loading, setLoading] = useState(false)
  const { loadTree } = useTreeStore()
  const { showSuccess, showError } = useSnackbar()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (suggestionMode) {
        await createSuggestion({
          tree_id: treeId,
          type: "create",
          entity: "relationship",
          data: {
            type,
            from_person_id: fromPersonId,
            to_person_id: toPersonId
          }
        })
        onClose()
        setType("parent")
        showSuccess("Sugerencia de relación enviada para revisión")
      } else {
        await createRelationship({
          tree_id: treeId,
          type,
          from_person_id: fromPersonId,
          to_person_id: toPersonId
        })

        await loadTree(treeId)
        onClose()
        setType("parent")
        showSuccess("Relación creada correctamente")
      }
    } catch (error: any) {
      console.error("Failed to create relationship", error)
      showError(error.response?.data?.message || "Error al crear la relación")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{suggestionMode ? "Sugerir nueva relación" : "Crear relación"}</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Tipo de relación"
            value={type}
            onChange={(e) => setType(e.target.value)}
            fullWidth
            required
            sx={{ mt: 2 }}
          >
            {RELATIONSHIP_TYPES.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {suggestionMode ? "Enviar sugerencia" : "Crear"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
