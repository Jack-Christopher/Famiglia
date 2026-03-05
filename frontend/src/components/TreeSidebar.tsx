import { useState } from "react"
import {
  Drawer,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField
} from "@mui/material"
import SearchIcon from "@mui/icons-material/Search"
import { useTreeStore } from "@/store/treeStore"

const DRAWER_WIDTH = 320

interface TreeSidebarProps {
  open: boolean
  onClose: () => void
  treeId: string
  onAddPerson: () => void
  onPersonClick: (personId: string) => void
}

export default function TreeSidebar({
  open,
  onClose,
  treeId,
  onAddPerson,
  onPersonClick
}: TreeSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const { persons } = useTreeStore()

  const filteredPersons = persons.filter((person: any) => {
    const query = searchQuery.toLowerCase()
    const firstName = (person.first_name || "").toLowerCase()
    const lastName = (person.last_name || "").toLowerCase()
    return firstName.includes(query) || lastName.includes(query)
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
          boxSizing: "border-box",
          borderRadius: "0 14px 14px 0",
          boxShadow: "4px 0 24px rgba(15, 23, 42, 0.08)"
        }
      }}
    >
      <Box sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Personas
        </Typography>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar personas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
          }}
          sx={{ mb: 2 }}
        />
        <List sx={{ flex: 1, overflow: "auto", py: 0 }}>
          {filteredPersons.map((person: any) => (
            <ListItem key={person._id} disablePadding>
              <ListItemButton
                onClick={() => {
                  onPersonClick(person._id)
                  onClose()
                }}
              >
                <ListItemText
                  primary={`${person.first_name} ${person.last_name || ""}`.trim()}
                  secondary={
                    person.birth_date
                      ? `n. ${new Date(person.birth_date).getFullYear()}`
                      : undefined
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  )
}
