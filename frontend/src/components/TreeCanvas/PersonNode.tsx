import { memo } from "react"
import { Handle, Position, Node, NodeProps } from "@xyflow/react"
import { Card, CardContent, Typography, Avatar, Box } from "@mui/material"
import { format } from "date-fns"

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
          borderRadius: 2,
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
          "&:hover": {
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)"
          },
          transition: "box-shadow 0.2s ease"
        }}
      >
        <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            {data.photo ? (
              <Avatar src={data.photo} sx={{ width: 32, height: 32, mr: 1 }} />
            ) : (
              <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                {data.firstName?.[0] || "?"}
              </Avatar>
            )}
            <Typography variant="body2" fontWeight="bold" noWrap>
              {displayName}
            </Typography>
          </Box>
          {data.birthDate && (
            <Typography variant="caption" color="text.secondary">
              n. {format(new Date(data.birthDate), "dd/MM/yyyy")}
            </Typography>
          )}
          {data.deathDate && (
            <Typography variant="caption" color="text.secondary" display="block">
              f. {format(new Date(data.deathDate), "dd/MM/yyyy")}
            </Typography>
          )}
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </>
  )
}

export default memo(PersonNode)
