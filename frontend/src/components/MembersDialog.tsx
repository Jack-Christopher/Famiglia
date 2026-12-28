import { useCallback, useEffect, useState } from "react"
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from "@mui/material"
import DeleteIcon from "@mui/icons-material/Delete"
import PersonAddIcon from "@mui/icons-material/PersonAdd"
import { useSnackbar } from "@/contexts/SnackbarContext"
import {
  getTreeMembers,
  inviteTreeMember,
  removeTreeMember,
  updateTreeMemberRole,
  type TreeMember,
  type TreeRole
} from "@/services/api/treeMember"
import { ROLE_LABELS } from "@/utils/roles"
import { getErrorMessage } from "@/utils/errors"
import ConfirmDialog from "./ConfirmDialog"

const ASSIGNABLE_ROLES: TreeRole[] = ["viewer", "suggester", "editor", "admin"]

interface MembersDialogProps {
  open: boolean
  onClose: () => void
  treeId: string
  canManage: boolean
  currentUserId?: string
  onRoleChanged?: () => void
}

export default function MembersDialog({
  open,
  onClose,
  treeId,
  canManage,
  currentUserId,
  onRoleChanged
}: MembersDialogProps) {
  const [members, setMembers] = useState<TreeMember[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<TreeRole>("viewer")
  const [inviting, setInviting] = useState(false)
  const [busyUserId, setBusyUserId] = useState<string | null>(null)
  const [removeTarget, setRemoveTarget] = useState<TreeMember | null>(null)
  const { showSuccess, showError } = useSnackbar()

  const loadMembers = useCallback(async () => {
    if (!treeId) return
    setLoading(true)
    setError("")
    try {
      const res = await getTreeMembers(treeId)
      setMembers(res.data || [])
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudieron cargar los miembros"))
    } finally {
      setLoading(false)
    }
  }, [treeId])

  useEffect(() => {
    if (open) {
      setInviteEmail("")
      setInviteRole("viewer")
      loadMembers()
    }
  }, [open, loadMembers])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    const email = inviteEmail.trim()
    if (!email) return
    setInviting(true)
    try {
      await inviteTreeMember(treeId, { email, role: inviteRole })
      showSuccess("Miembro invitado correctamente")
      setInviteEmail("")
      setInviteRole("viewer")
      await loadMembers()
      onRoleChanged?.()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo invitar al miembro"))
    } finally {
      setInviting(false)
    }
  }

  const handleRoleChange = async (member: TreeMember, role: TreeRole) => {
    setBusyUserId(member.user_id)
    try {
      await updateTreeMemberRole(treeId, member.user_id, role)
      showSuccess("Rol actualizado")
      await loadMembers()
      onRoleChanged?.()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo actualizar el rol"))
    } finally {
      setBusyUserId(null)
    }
  }

  const handleConfirmRemove = async () => {
    if (!removeTarget) return
    const member = removeTarget
    setBusyUserId(member.user_id)
    try {
      await removeTreeMember(treeId, member.user_id)
      showSuccess("Miembro expulsado")
      setRemoveTarget(null)
      await loadMembers()
      onRoleChanged?.()
    } catch (err: unknown) {
      showError(getErrorMessage(err, "No se pudo expulsar al miembro"))
    } finally {
      setBusyUserId(null)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Miembros del árbol</DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {canManage && (
          <Box
            component="form"
            onSubmit={handleInvite}
            sx={{ display: "flex", gap: 1, mb: 3, flexWrap: { xs: "wrap", sm: "nowrap" } }}
          >
            <TextField
              label="Email del usuario"
              type="email"
              size="small"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
              sx={{ flex: 1, minWidth: 200 }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="invite-role-label">Rol</InputLabel>
              <Select
                labelId="invite-role-label"
                label="Rol"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TreeRole)}
              >
                {ASSIGNABLE_ROLES.map((role) => (
                  <MenuItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              type="submit"
              variant="contained"
              startIcon={<PersonAddIcon />}
              disabled={inviting || !inviteEmail.trim()}
            >
              {inviting ? "Invitando…" : "Invitar"}
            </Button>
          </Box>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : members.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 2 }}>
            No hay miembros registrados en este árbol.
          </Typography>
        ) : (
          <List disablePadding>
            {members.map((member) => {
              const isOwner = member.role === "owner"
              const isSelf = member.user_id === currentUserId
              const busy = busyUserId === member.user_id
              return (
                <ListItem
                  key={member._id || `${member.tree_id}-${member.user_id}`}
                  divider
                  secondaryAction={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Select
                        size="small"
                        value={member.role}
                        disabled={!canManage || isOwner || busy}
                        onChange={(e) =>
                          handleRoleChange(member, e.target.value as TreeRole)
                        }
                        sx={{ minWidth: 130 }}
                        inputProps={{ "aria-label": `Rol de ${member.user?.email || member.user_id}` }}
                      >
                        {(isOwner ? ["owner"] : ASSIGNABLE_ROLES).map((role) => (
                          <MenuItem key={role} value={role}>
                            {ROLE_LABELS[role as TreeRole]}
                          </MenuItem>
                        ))}
                      </Select>
                      {canManage && !isOwner && (
                        <Tooltip title="Expulsar del árbol">
                          <span>
                            <IconButton
                              edge="end"
                              aria-label="Expulsar miembro"
                              color="error"
                              disabled={busy}
                              onClick={() => setRemoveTarget(member)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                    </Stack>
                  }
                >
                  <ListItemText
                    primary={
                      member.user?.full_name ||
                      member.user?.email ||
                      `Usuario ${member.user_id.slice(-6)}`
                    }
                    secondary={
                      <>
                        {member.user?.email}
                        {isSelf ? " · Tú" : ""}
                      </>
                    }
                  />
                </ListItem>
              )
            })}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="¿Expulsar a este miembro?"
        description={`${
          removeTarget?.user?.full_name || removeTarget?.user?.email || "Esta persona"
        } dejará de tener acceso al árbol. Podrás volver a invitarla más adelante.`}
        confirmLabel="Expulsar miembro"
        destructive
        loading={Boolean(removeTarget && busyUserId === removeTarget.user_id)}
        onConfirm={handleConfirmRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </Dialog>
  )
}
