import { useState } from "react"
import {
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Typography
} from "@mui/material"
import SearchIcon from "@mui/icons-material/Search"
import CloseRoundedIcon from "@mui/icons-material/CloseRounded"
import AddIcon from "@mui/icons-material/Add"
import { useTreeStore } from "@/store/treeStore"
import { getDisplayYear } from "@/utils/date"

const DRAWER_WIDTH = 340

interface TreeSidebarProps {
  open: boolean
  onClose: () => void
  treeId: string
  onAddPerson: () => void
  onPersonClick: (personId: string) => void
  canAddPerson?: boolean
  addLabel?: string
}

export default function TreeSidebar({
  open,
  onClose,
  onAddPerson,
  onPersonClick,
  canAddPerson = false,
  addLabel = "Añadir persona"
}: TreeSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const { persons } = useTreeStore()

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredPersons = persons.filter((person: any) => {
    if (!normalizedQuery) return true
    const firstName = (person.first_name || "").toLowerCase()
    const lastName = (person.last_name || "").toLowerCase()
    return firstName.includes(normalizedQuery) || lastName.includes(normalizedQuery)
  })

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      variant="temporary"
      sx={{
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
          maxWidth: "88vw",
          boxSizing: "border-box",
          borderRadius: "0 20px 20px 0",
          boxShadow: "12px 0 40px rgba(13, 47, 85, 0.14)"
        }
      }}
    >
      <Box sx={{ p: 2.5, height: "100%", display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
            Personas
          </Typography>
          <Chip
            size="small"
            label={persons.length}
            sx={{ bgcolor: "background.default", color: "text.secondary", height: 24 }}
          />
          <IconButton onClick={onClose} aria-label="Cerrar lista de personas" size="small">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>

        <TextField
          fullWidth
          size="small"
          placeholder="Buscar por nombre o apellido"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ mb: 2 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setSearchQuery("")}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            },
            htmlInput: { "aria-label": "Buscar personas" }
          }}
        />

        <List sx={{ flex: 1, overflow: "auto", py: 0 }}>
          {filteredPersons.length === 0 ? (
            <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                {persons.length === 0
                  ? "Todavía no hay personas en este árbol."
                  : "Ninguna persona coincide con la búsqueda."}
              </Typography>
            </Box>
          ) : (
            filteredPersons.map((person: any) => (
              <ListItem key={person._id} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    onPersonClick(person._id)
                    onClose()
                  }}
                >
                  <ListItemText
                    primary={`${person.first_name} ${person.last_name || ""}`.trim()}
                    secondary={
                      getDisplayYear(person.birth_date) != null
                        ? `n. ${getDisplayYear(person.birth_date)}`
                        : undefined
                    }
                    slotProps={{
                      primary: { sx: { fontWeight: 600 } }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))
          )}
        </List>

        {canAddPerson && (
          <Button
            variant="contained"
            fullWidth
            startIcon={<AddIcon />}
            onClick={() => {
              onClose()
              onAddPerson()
            }}
            sx={{ mt: 2 }}
          >
            {addLabel}
          </Button>
        )}
      </Box>
    </Drawer>
  )
}
