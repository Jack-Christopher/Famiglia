import { useState, useEffect } from "react"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box
} from "@mui/material"
import { createPerson, updatePerson, getPerson } from "@/services/api/person"
import { createSuggestion } from "@/services/api/suggestion"
import { useTreeStore } from "@/store/treeStore"
import { useSnackbar } from "@/contexts/SnackbarContext"
import { parse, isValid } from "date-fns"
import DateField from "./DateField"
import { formatDisplayDate } from "@/utils/date"

function toDisplayDate(isoDate: string | undefined): string {
  return formatDisplayDate(isoDate)
}

interface PersonFormProps {
  open: boolean
  onClose: () => void
  personId?: string
  treeId: string
  initialPosition?: { x: number; y: number }
  /** Si es true, el formulario crea una sugerencia en lugar de modificar directamente. */
  suggestionMode?: boolean
}

export default function PersonForm({
  open,
  onClose,
  personId,
  treeId,
  initialPosition,
  suggestionMode = false
}: PersonFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [deathDate, setDeathDate] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "other" | "unknown">("unknown")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const { loadTree } = useTreeStore()
  const { showError, showSuccess } = useSnackbar()

  useEffect(() => {
    if (open && personId) {
      getPerson(personId).then((res: any) => {
        const person = res?.data ?? res
        if (person) {
          setFirstName(person.first_name || "")
          setLastName(person.last_name || "")
          setBirthDate(toDisplayDate(person.birth_date))
          setDeathDate(toDisplayDate(person.death_date))
          setGender(person.gender || "unknown")
          setNotes(person.notes || "")
        }
      }).catch(console.error)
    } else if (open) {
      setFirstName("")
      setLastName("")
      setBirthDate("")
      setDeathDate("")
      setGender("unknown")
      setNotes("")
    }
  }, [open, personId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setFormError("")

    try {
      const data: any = {
        first_name: firstName.trim(),
        last_name: lastName,
        gender,
        notes
      }

      if (birthDate) {
        const parsed = parse(birthDate, "dd/MM/yyyy", new Date())
        if (!isValid(parsed)) {
          throw new Error("Fecha de nacimiento inválida (usa dd/mm/aaaa)")
        }
        data.birth_date = parsed.toISOString()
      } else {
        data.birth_date = null
      }
      if (deathDate) {
        const parsed = parse(deathDate, "dd/MM/yyyy", new Date())
        if (!isValid(parsed)) {
          throw new Error("Fecha de fallecimiento inválida (usa dd/mm/aaaa)")
        }
        data.death_date = parsed.toISOString()
      } else {
        data.death_date = null
      }
      if (data.birth_date && data.death_date && new Date(data.death_date) < new Date(data.birth_date)) {
        throw new Error("La fecha de fallecimiento no puede ser anterior al nacimiento")
      }
      if (initialPosition) {
        data.position = initialPosition
      }

      if (suggestionMode) {
        await createSuggestion({
          tree_id: treeId,
          type: personId ? "update" : "create",
          entity: "person",
          ...(personId ? { person_id: personId } : {}),
          data
        })
        showSuccess("Sugerencia enviada para revisión")
      } else {
        if (personId) {
          await updatePerson(personId, data)
        } else {
          await createPerson({ tree_id: treeId, ...data })
        }
        await loadTree(treeId)
        showSuccess(personId ? "Persona actualizada" : "Persona creada")
      }
      onClose()
    } catch (error: any) {
      console.error("Failed to save person", error)
      const message =
        error.response?.data?.message || error.message || "Error al guardar la persona"
      setFormError(message)
      showError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {suggestionMode
            ? personId
              ? "Sugerir edición de persona"
              : "Sugerir nueva persona"
            : personId
              ? "Editar persona"
              : "Añadir persona"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
            {formError && (
              <Box sx={{ color: "error.main", fontSize: 14 }}>{formError}</Box>
            )}
            <TextField
              label="Nombre"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Apellidos"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              fullWidth
            />
            <DateField
              label="Fecha de nacimiento"
              value={birthDate}
              onChange={setBirthDate}
              fullWidth
            />
            <DateField
              label="Fecha de fallecimiento"
              value={deathDate}
              onChange={setDeathDate}
              fullWidth
            />
            <TextField
              select
              label="Género"
              value={gender}
              onChange={(e) => setGender(e.target.value as any)}
              fullWidth
            >
              <MenuItem value="male">Masculino</MenuItem>
              <MenuItem value="female">Femenino</MenuItem>
              <MenuItem value="other">Otro</MenuItem>
              <MenuItem value="unknown">Desconocido</MenuItem>
            </TextField>
            <TextField
              label="Notas"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {suggestionMode ? "Enviar sugerencia" : personId ? "Actualizar" : "Crear"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
