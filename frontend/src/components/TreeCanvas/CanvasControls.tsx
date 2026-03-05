import { Box, Button, ButtonGroup, Typography } from "@mui/material"
import { useReactFlow } from "@xyflow/react"
import FitScreenIcon from "@mui/icons-material/FitScreen"
import ZoomInIcon from "@mui/icons-material/ZoomIn"
import ZoomOutIcon from "@mui/icons-material/ZoomOut"

export default function CanvasControls() {
  const { fitView, zoomIn, zoomOut } = useReactFlow()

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
      <ButtonGroup orientation="horizontal" variant="contained" sx={{ "& .MuiButton-root": { borderRadius: "10px !important", margin: "5px" } }}>
        <Button onClick={() => zoomIn()} startIcon={<ZoomInIcon />}>
          Acercar
        </Button>
        <Button onClick={() => zoomOut()} startIcon={<ZoomOutIcon />}>
          Alejar
        </Button>
        <Button onClick={() => fitView()} startIcon={<FitScreenIcon />}>
          Ajustar vista
        </Button>
      </ButtonGroup>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
        Shift + arrastrar: selección múltiple
      </Typography>
    </Box>
  )
}
