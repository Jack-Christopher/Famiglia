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
import { useTreeStore } from "@/store/treeStore"
import { format, parse, isValid } from "date-fns"
import DateField from "./DateField"

function toDisplayDate(isoDate: string | undefined): string {
  if (!isoDate) return ""
  try {
    return format(new Date(isoDate), "dd/MM/yyyy")
  } catch {
    return ""
  }
}

interface PersonFormProps {
  open: boolean
  onClose: () => void
  personId?: string
  treeId: string
  initialPosition?: { x: number; y: number }
}

export default function PersonForm({
  open,
  onClose,
  personId,
  treeId,
  initialPosition
}: PersonFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [deathDate, setDeathDate] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "other" | "unknown">("unknown")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const { loadTree } = useTreeStore()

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

    try {
      const data: any = {
        tree_id: treeId,
        first_name: firstName,
        last_name: lastName,
        gender,
        notes
      }

      if (birthDate) {
        try {
          const parsed = parse(birthDate, "dd/MM/yyyy", new Date())
          if (isValid(parsed)) data.birth_date = parsed.toISOString()
        } catch { /* ignore */ }
      }
      if (deathDate) {
        try {
          const parsed = parse(deathDate, "dd/MM/yyyy", new Date())
          if (isValid(parsed)) data.death_date = parsed.toISOString()
        } catch { /* ignore */ }
      }
      if (initialPosition) {
        data.position = initialPosition
      }

      if (personId) {
        await updatePerson(personId, data)
      } else {
        await createPerson(data)
      }

      await loadTree(treeId)
      onClose()
    } catch (error) {
      console.error("Failed to save person", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{personId ? "Editar persona" : "Añadir persona"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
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
            {personId ? "Actualizar" : "Crear"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
