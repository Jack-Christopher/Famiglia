import { useCallback, useEffect, useRef } from "react"
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  BackgroundVariant,
  SelectionMode,
  useReactFlow
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import PersonNode from "./PersonNode"
import SpouseLabelNode from "./SpouseLabelNode"
import CanvasControls from "./CanvasControls"

export type GetViewCenterInFlow = () => { x: number; y: number }

interface TreeCanvasProps {
  treeId: string
  nodes: Node[]
  edges: Edge[]
  onNodesChange: (changes: any) => void
  onEdgesChange: (changes: any) => void
  onConnect: (connection: Connection) => void
  onNodeClick?: (event: React.MouseEvent, node: Node) => void
  onEdgeClick?: (event: React.MouseEvent, edge: Edge) => void
  /** Registra una función que devuelve el centro de la vista actual en coordenadas flow */
  onRegisterGetViewCenter?: (fn: GetViewCenterInFlow) => void
}

const nodeTypes = {
  person: PersonNode,
  spouseLabel: SpouseLabelNode
}

function FitViewOnNodesChange({ treeId, nodes }: { treeId: string; nodes: Node[] }) {
  const { fitView } = useReactFlow()
  const lastFittedTreeIdRef = useRef<string | null>(null)
  const nodeCount = nodes.length

  useEffect(() => {
    if (nodeCount === 0) return
    if (lastFittedTreeIdRef.current === treeId) return
    lastFittedTreeIdRef.current = treeId
    const t = setTimeout(() => {
      fitView({ duration: 300, padding: 0.2 })
    }, 100)
    return () => clearTimeout(t)
  }, [treeId, nodeCount, fitView])
  return null
}

function ViewCenterRegistration({
  containerRef,
  onRegister
}: {
  containerRef: React.RefObject<HTMLDivElement | null>
  onRegister: (fn: GetViewCenterInFlow) => void
}) {
  const { getViewport } = useReactFlow()
  useEffect(() => {
    onRegister(() => {
      const el = containerRef.current
      const v = getViewport()
      if (!el) return { x: 0, y: 0 }
      const w = el.clientWidth
      const h = el.clientHeight
      return {
        x: (w / 2 - v.x) / v.zoom,
        y: (h / 2 - v.y) / v.zoom
      }
    })
  }, [containerRef, getViewport, onRegister])
  return null
}

export default function TreeCanvas({
  treeId,
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onEdgeClick,
  onRegisterGetViewCenter
}: TreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const handleConnect = useCallback((params: Connection) => {
    onConnect(params)
  }, [onConnect])

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        nodeTypes={nodeTypes}
        fitView
        selectionMode={SelectionMode.Full}
        panOnDrag={true}
        selectionOnDrag={false}
        multiSelectionKeyCode="Shift"
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        <Controls />
        <MiniMap />
        <FitViewOnNodesChange treeId={treeId} nodes={nodes} />
        {onRegisterGetViewCenter && (
          <ViewCenterRegistration containerRef={containerRef} onRegister={onRegisterGetViewCenter} />
        )}
        <CanvasControls />
      </ReactFlow>
    </div>
  )
}
