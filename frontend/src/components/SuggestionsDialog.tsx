import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from "@mui/material"
import CheckIcon from "@mui/icons-material/Check"
import CloseIcon from "@mui/icons-material/Close"
import DeleteIcon from "@mui/icons-material/Delete"
import { useSnackbar } from "@/contexts/SnackbarContext"
import {
  approveSuggestion,
  deleteSuggestion,
  getSuggestions,
  rejectSuggestion,
  type Suggestion,
  type SuggestionStatus,
  type SuggestionUserRef
} from "@/services/api/suggestion"
import type { TreeRole } from "@/services/api/treeMember"
import { getErrorMessage } from "@/utils/errors"
import { formatDisplayDate } from "@/utils/date"
import ConfirmDialog from "./ConfirmDialog"

interface PersonRef {
  _id?: string
  first_name?: string
  last_name?: string
}

interface SuggestionsDialogProps {
  open: boolean
  onClose: () => void
  treeId: string
  role: TreeRole
  currentUserId?: string
  persons?: PersonRef[]
  onApplied?: () => void
}

const ACTION_LABELS: Record<string, string> = {
  create: "Crear",
  update: "Actualizar",
  delete: "Eliminar"
}

const ENTITY_LABELS: Record<string, string> = {
  person: "Persona",
  relationship: "Relación"
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada"
}

const FIELD_LABELS: Record<string, string> = {
  first_name: "Nombre",
  last_name: "Apellido",
  gender: "Género",
  birth_date: "Nacimiento",
  death_date: "Fallecimiento",
  notes: "Notas",
  photos: "Fotos",
  type: "Tipo de relación",
  from_person_id: "Desde",
  to_person_id: "Hasta"
}

const GENDER_LABELS: Record<string, string> = {
  male: "Hombre",
  female: "Mujer",
  other: "Otro",
  unknown: "Sin especificar"
}

const RELATION_TYPE_LABELS: Record<string, string> = {
  parent: "Padre/Madre",
  child: "Hijo/Hija",
  spouse: "Cónyuge",
  sibling: "Hermano/Hermana",
  adopted_parent: "Padre/Madre adoptivo/a",
  adopted_child: "Hijo/Hija adoptivo/a",
  step_parent: "Padrastro/Madrastra",
  step_child: "Hijastro/Hijastra",
  guardian: "Tutor",
  ward: "Pupilo"
}

function userRefId(user: string | SuggestionUserRef | undefined): string | undefined {
  if (!user) return undefined
  return typeof user === "string" ? user : user._id
}

function userRefLabel(user: string | SuggestionUserRef | undefined, currentUserId?: string): string {
  if (!user) return "Usuario desconocido"
  const id = userRefId(user)
  if (currentUserId && id === currentUserId) return "Tú"
  if (typeof user === "string") return user
  return user.full_name || user.email || id || "Usuario"
}

function suggestionEntity(suggestion: Suggestion): string {
  return suggestion.entity || (suggestion.data?.entity as string) || "person"
}

function personLabel(persons: PersonRef[] | undefined, personId: unknown): string | null {
  if (personId == null) return null
  const found = (persons ?? []).find((person) => String(person._id) === String(personId))
  if (!found) return null
  const name = `${found.first_name || ""} ${found.last_name || ""}`.trim()
  return name || null
}

function formatSuggestionValue(
  key: string,
  value: unknown,
  persons: PersonRef[] | undefined
): string {
  if (value == null || value === "") return "—"
  if (key === "birth_date" || key === "death_date") {
    return formatDisplayDate(String(value)) || String(value)
  }
  if (key === "gender") return GENDER_LABELS[String(value)] ?? String(value)
  if (key === "type") return RELATION_TYPE_LABELS[String(value)] ?? String(value)
  if (key === "from_person_id" || key === "to_person_id" || key === "person_id") {
    return personLabel(persons, value) ?? "Persona del árbol"
  }
  if (key === "relationship_id") return "Relación del árbol"
  if (Array.isArray(value)) {
    return value.length === 0 ? "—" : value.map((item) => String(item)).join(", ")
  }
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function suggestionDataEntries(suggestion: Suggestion, persons: PersonRef[] | undefined) {
  const data = { ...(suggestion.data || {}) } as Record<string, unknown>
  delete data.entity
  delete data.action
  return Object.entries(data).map(([key, value]) => ({
    label: FIELD_LABELS[key] ?? key,
    value: formatSuggestionValue(key, value, persons)
  }))
}

export default function SuggestionsDialog({
  open,
  onClose,
  treeId,
  role,
  currentUserId,
  persons,
  onApplied
}: SuggestionsDialogProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [filter, setFilter] = useState<"pending" | "all" | "approved" | "rejected">("pending")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Suggestion | null>(null)
  const { showSuccess, showError } = useSnackbar()

  const canReview = useMemo(
    () => ["owner", "admin", "editor"].includes(role),
    [role]
  )
  const isOwner = role === "owner"

  const loadSuggestions = useCallback(async () => {
    if (!treeId) return
    setLoading(true)
    setError("")
    try {
      const status: SuggestionStatus | undefined =
        filter === "all" ? undefined : filter
      const res = await getSuggestions(treeId, status)
      setSuggestions(res.data || [])
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudieron cargar las sugerencias"))
    } finally {
      setLoading(false)
    }
  }, [treeId, filter])

  useEffect(() => {
    if (open) loadSuggestions()
  }, [open, loadSuggestions])

  const handleApprove = async (suggestion: Suggestion) => {
    setBusyId(suggestion._id)
    try {
      await approveSuggestion(suggestion._id)
      showSuccess("Sugerencia aprobada y aplicada")
      await loadSuggestions()
      onApplied?.()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo aprobar la sugerencia"))
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (suggestion: Suggestion) => {
    setBusyId(suggestion._id)
    try {
      await rejectSuggestion(suggestion._id)
      showSuccess("Sugerencia rechazada")
      await loadSuggestions()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo rechazar la sugerencia"))
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const suggestion = deleteTarget
    setBusyId(suggestion._id)
    try {
      await deleteSuggestion(suggestion._id)
      showSuccess("Sugerencia eliminada")
      setDeleteTarget(null)
      await loadSuggestions()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo eliminar la sugerencia"))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Sugerencias</DialogTitle>
      <DialogContent dividers>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {canReview
              ? "Revisa y aprueba o rechaza los cambios propuestos por colaboradores."
              : "Solo los editores o roles superiores pueden aprobar o rechazar sugerencias."}
          </Typography>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="suggestion-filter-label">Filtro</InputLabel>
            <Select
              labelId="suggestion-filter-label"
              label="Filtro"
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
            >
              <MenuItem value="pending">Pendientes</MenuItem>
              <MenuItem value="all">Todas</MenuItem>
              <MenuItem value="approved">Aprobadas</MenuItem>
              <MenuItem value="rejected">Rechazadas</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : suggestions.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            No hay sugerencias para este filtro.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {suggestions.map((suggestion) => {
              const entity = suggestionEntity(suggestion)
              const suggestedById = userRefId(suggestion.suggested_by)
              const reviewedById = userRefId(suggestion.reviewed_by)
              const canDelete =
                isOwner ||
                (currentUserId != null &&
                  (suggestedById === currentUserId || reviewedById === currentUserId))
              const busy = busyId === suggestion._id
              return (
                <Box
                  key={suggestion._id}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 2,
                    bgcolor: "background.paper"
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip
                      size="small"
                      label={ACTION_LABELS[suggestion.type] || suggestion.type}
                      color={
                        suggestion.type === "delete"
                          ? "error"
                          : suggestion.type === "create"
                            ? "success"
                            : "primary"
                      }
                    />
                    <Chip size="small" variant="outlined" label={ENTITY_LABELS[entity] || entity} />
                    <Chip
                      size="small"
                      variant="outlined"
                      label={STATUS_LABELS[suggestion.status] || suggestion.status}
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: "auto" }}>
                      Por {userRefLabel(suggestion.suggested_by, currentUserId)}
                      {suggestion.created_at
                        ? ` · ${new Date(suggestion.created_at).toLocaleString()}`
                        : ""}
                    </Typography>
                  </Stack>

                  {suggestion.person_id && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                      Persona: {personLabel(persons, suggestion.person_id) ?? "del árbol"}
                    </Typography>
                  )}
                  {!suggestion.person_id && suggestion.relationship_id && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                      Relación del árbol
                    </Typography>
                  )}

                  {(() => {
                    const entries = suggestionDataEntries(suggestion, persons)
                    if (entries.length === 0) {
                      return (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                          Sin datos adicionales.
                        </Typography>
                      )
                    }
                    return (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: "background.default",
                          border: "1px solid rgba(29, 78, 137, 0.10)",
                          display: "grid",
                          gap: 0.75
                        }}
                      >
                        {entries.map((entry) => (
                          <Box
                            key={entry.label}
                            sx={{
                              display: "grid",
                              gridTemplateColumns: { xs: "1fr", sm: "130px 1fr" },
                              gap: { xs: 0.25, sm: 1.5 },
                              alignItems: "baseline"
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontWeight: 600 }}
                            >
                              {entry.label}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                            >
                              {entry.value}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )
                  })()}

                  <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                    {suggestion.status === "pending" && canReview && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckIcon />}
                          disabled={busy}
                          onClick={() => handleApprove(suggestion)}
                        >
                          Aprobar
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CloseIcon />}
                          disabled={busy}
                          onClick={() => handleReject(suggestion)}
                        >
                          Rechazar
                        </Button>
                      </>
                    )}
                    {canDelete && (
                      <Button
                        size="small"
                        color="inherit"
                        startIcon={<DeleteIcon />}
                        disabled={busy}
                        onClick={() => setDeleteTarget(suggestion)}
                      >
                        Eliminar
                      </Button>
                    )}
                  </Stack>
                </Box>
              )
            })}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="¿Eliminar esta sugerencia?"
        description="La sugerencia desaparecerá permanentemente del historial del árbol. Esta acción no se puede deshacer."
        confirmLabel="Eliminar sugerencia"
        destructive
        loading={Boolean(deleteTarget && busyId === deleteTarget._id)}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Dialog>
  )
}
