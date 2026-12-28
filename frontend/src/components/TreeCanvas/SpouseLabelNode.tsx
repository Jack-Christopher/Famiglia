import { memo } from "react"
import { Handle, Position, Node, NodeProps } from "@xyflow/react"

type SpouseLabelFlowNode = Node<{ label?: string }, "spouseLabel">

function SpouseLabelNode(_props: NodeProps<SpouseLabelFlowNode>) {
  return (
    <>
      <Handle type="target" position={Position.Left} id="left" />
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          backgroundColor: "#E0A33E",
          boxShadow: "0 0 0 3px rgba(224, 163, 62, 0.25)",
          margin: "0 auto"
        }}
      />
      <Handle type="target" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </>
  )
}

export default memo(SpouseLabelNode)
