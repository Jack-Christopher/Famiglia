import {
  Box,
  Button,
  ButtonGroup,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material"
import { useReactFlow } from "@xyflow/react"
import FitScreenIcon from "@mui/icons-material/FitScreen"
import ZoomInIcon from "@mui/icons-material/ZoomIn"
import ZoomOutIcon from "@mui/icons-material/ZoomOut"

export default function CanvasControls() {
  const { fitView, zoomIn, zoomOut } = useReactFlow()
  const theme = useTheme()
  const isCompact = useMediaQuery(theme.breakpoints.down("md"))

  if (isCompact) {
    return (
      <Box
        sx={{
          position: "absolute",
          top: 12,
          right: 12,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 1
        }}
      >
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.25,
            p: 0.5,
            border: "1px solid rgba(29, 78, 137, 0.14)",
            bgcolor: "rgba(255, 254, 250, 0.96)",
            boxShadow: "0 8px 24px rgba(13, 47, 85, 0.10)"
          }}
        >
          <Tooltip title="Acercar">
            <IconButton size="small" aria-label="Acercar" onClick={() => zoomIn()}>
              <ZoomInIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Alejar">
            <IconButton size="small" aria-label="Alejar" onClick={() => zoomOut()}>
              <ZoomOutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Ajustar vista">
            <IconButton size="small" aria-label="Ajustar vista" onClick={() => fitView()}>
              <FitScreenIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Paper>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        position: "absolute",
        top: 16,
        right: 16,
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 1
      }}
    >
      <ButtonGroup
        orientation="horizontal"
        variant="contained"
        sx={{ "& .MuiButton-root": { borderRadius: "10px !important", margin: "5px" } }}
      >
        <Button onClick={() => zoomIn()} startIcon={<ZoomInIcon />}>
          Acercar
        </Button>
        <Button onClick={() => zoomOut()} startIcon={<ZoomOutIcon />}>
          Alejar
        </Button>
        <Button onClick={() => fitView({ duration: 300, padding: 0.2 })} startIcon={<FitScreenIcon />}>
          Ajustar vista
        </Button>
      </ButtonGroup>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
        Shift + arrastrar: selección múltiple
      </Typography>
    </Box>
  )
}
