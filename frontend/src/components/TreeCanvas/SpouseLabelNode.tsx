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
          backgroundColor: "#9e9e9e",
          margin: "0 auto"
        }}
      />
      <Handle type="target" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </>
  )
}

export default memo(SpouseLabelNode)
