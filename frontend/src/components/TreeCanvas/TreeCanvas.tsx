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
  /** Registra una función para encuadrar todo el árbol en la vista */
  onRegisterFitView?: (fn: () => void) => void
  /** Deshabilita arrastre/conexiones para roles de solo lectura o sugerencias */
  readOnly?: boolean
  /** Permite crear conexiones (para editores o sugeridores); por defecto !readOnly */
  canConnect?: boolean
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
  onRegister,
  onRegisterFitView
}: {
  containerRef: React.RefObject<HTMLDivElement | null>
  onRegister: (fn: GetViewCenterInFlow) => void
  onRegisterFitView?: (fn: () => void) => void
}) {
  const { getViewport, fitView } = useReactFlow()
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
    onRegisterFitView?.(() => {
      fitView({ duration: 300, padding: 0.2 })
    })
  }, [containerRef, getViewport, fitView, onRegister, onRegisterFitView])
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
  onRegisterGetViewCenter,
  onRegisterFitView,
  readOnly = false,
  canConnect = !readOnly
}: TreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const handleConnect = useCallback((params: Connection) => {
    onConnect(params)
  }, [onConnect])

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%", minHeight: 0 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={canConnect ? handleConnect : undefined}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        nodeTypes={nodeTypes}
        nodesDraggable={!readOnly}
        nodesConnectable={canConnect}
        deleteKeyCode={null}
        fitView
        minZoom={0.15}
        selectionMode={SelectionMode.Full}
        panOnDrag={true}
        selectionOnDrag={false}
        multiSelectionKeyCode="Shift"
      >
        <Background variant={BackgroundVariant.Dots} gap={14} size={1.2} color="#B7C8DA" />
        <Controls />
        <MiniMap />
        <FitViewOnNodesChange treeId={treeId} nodes={nodes} />
        {onRegisterGetViewCenter && (
          <ViewCenterRegistration
            containerRef={containerRef}
            onRegister={onRegisterGetViewCenter}
            onRegisterFitView={onRegisterFitView}
          />
        )}
        <CanvasControls />
      </ReactFlow>
    </div>
  )
}
