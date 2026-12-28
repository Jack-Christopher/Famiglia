import { memo } from "react"
import { Handle, Position, Node, NodeProps } from "@xyflow/react"
import { Card, CardContent, Typography, Avatar, Box } from "@mui/material"
import { brand } from "@/theme"
import { formatDisplayDate } from "@/utils/date"

export type PersonNodeData = {
  label: string
  firstName: string
  lastName?: string
  birthDate?: string
  deathDate?: string
  photo?: string
}

type PersonFlowNode = Node<PersonNodeData, "person">

function PersonNode({ data }: NodeProps<PersonFlowNode>) {
  const displayName = data.label || `${data.firstName} ${data.lastName || ""}`.trim()

  // Handles: hijos solo por arriba (target top); parejas/otros por laterales (source + target left/right).
  // - Top (target): recibe la línea de "hijo/a" desde el nodo unión.
  // - Left/Right: source para enviar, target para recibir → permiten conectar lateral con lateral (parejas).
  // - Bottom (source): otras conexiones.
  return (
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Left} id="left" />
      <Handle type="target" position={Position.Left} id="left-target" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="target" position={Position.Right} id="right-target" />
      <Card
        sx={{
          minWidth: 150,
          maxWidth: 200,
          cursor: "pointer",
          borderRadius: 2.5,
          border: "1px solid rgba(29, 78, 137, 0.14)",
          boxShadow: "0 2px 8px rgba(13, 47, 85, 0.08)",
          "&:hover": {
            boxShadow: "0 10px 24px rgba(13, 47, 85, 0.14)",
            borderColor: "rgba(29, 78, 137, 0.28)"
          },
          transition: "box-shadow 0.2s ease, border-color 0.2s ease"
        }}
      >
        <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            {data.photo ? (
              <Avatar src={data.photo} sx={{ width: 32, height: 32, mr: 1 }} />
            ) : (
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  mr: 1,
                  bgcolor: brand.mist,
                  color: brand.blueDark,
                  fontWeight: 700,
                  fontSize: 13
                }}
              >
                {data.firstName?.[0] || "?"}
              </Avatar>
            )}
            <Typography variant="body2" fontWeight="bold" noWrap>
              {displayName}
            </Typography>
          </Box>
          {data.birthDate && (
            <Typography variant="caption" color="text.secondary">
              n. {formatDisplayDate(data.birthDate)}
            </Typography>
          )}
          {data.deathDate && (
            <Typography variant="caption" color="text.secondary" display="block">
              f. {formatDisplayDate(data.deathDate)}
            </Typography>
          )}
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </>
  )
}

export default memo(PersonNode)
