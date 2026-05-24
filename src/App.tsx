import { useCallback, useRef, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  MiniMap,
  Controls,
  type Node,
  SelectionMode,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useState } from 'react'
import { useWorkflowStore } from './store/workflowStore'
import { useTabStore } from './store/tabStore'
import WorkflowNode from './components/nodes/WorkflowNode'
import CanvasTabs from './components/canvas/CanvasTabs'
import NodePalette from './components/palette/NodePalette'
import Toolbar from './components/toolbar/Toolbar'
import NodeConfigPanel from './components/panels/NodeConfigPanel'
import PromptPanel from './components/panels/PromptPanel'
import type { NodeTypeId } from './types'

const nodeTypes = { workflow: WorkflowNode }

function FlowCanvas() {
  const reactFlowInstance = useReactFlow()
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const {
    activeWorkflowId,
    workflows,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNode,
    removeSelectedNodes,
    copySelected,
    pasteClipboard,
    undo,
    redo,
    pushHistory,
  } = useWorkflowStore()
  const { createTab } = useTabStore()

  const currentWorkflow = activeWorkflowId ? workflows[activeWorkflowId] : null

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (document.activeElement?.tagName === 'INPUT') return
        if (document.activeElement?.tagName === 'TEXTAREA') return
        removeSelectedNodes()
      }
      if (e.key === 'n' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        createTab()
      }
      if (e.key === 'z' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
      if (e.key === 'c' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        pushHistory()
        copySelected()
      }
      if (e.key === 'v' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        pasteClipboard({ x: 30, y: 30 })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [removeSelectedNodes, createTab, copySelected, pasteClipboard, undo, redo, pushHistory])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow') as NodeTypeId
      if (!type) return
      const bounds = reactFlowWrapper.current?.getBoundingClientRect()
      if (!bounds) return
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })
      addNode(type, position)
    },
    [reactFlowInstance, addNode]
  )

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(node)
    },
    [setSelectedNode]
  )

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [setSelectedNode])

  if (!activeWorkflowId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-400 mb-2">开始设计工作流</h2>
          <p className="text-sm text-gray-400 mb-4">
            点击上方 "+" 创建新流程，或从左侧面板拖拽节点到画布
          </p>
          <button
            onClick={() => createTab()}
            className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm"
          >
            新建流程
          </button>
        </div>
      </div>
    )
  }

  if (!currentWorkflow) return null

  return (
    <div className="flex-1 relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={currentWorkflow.nodes}
        edges={currentWorkflow.edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        selectionMode={SelectionMode.Partial}
        fitView
        deleteKeyCode={null}
        className="bg-gray-50/50"
      >
        <Background gap={20} size={1} color="#e5e7eb" />
        <Controls position="bottom-left" className="!border-gray-200 !shadow-sm !rounded-lg" />
        <MiniMap
          position="bottom-right"
          className="!border-gray-200 !shadow-sm !rounded-lg"
          nodeColor={(node) => {
            const d = node.data
            if (!d) return '#94a3b8'
            const type = (d as { nodeType?: string }).nodeType
            const colors: Record<string, string> = {
              start: '#10b981',
              end: '#ef4444',
              action: '#3b82f6',
              condition: '#f59e0b',
              subflow: '#8b5cf6',
              wait: '#06b6d4',
              loop: '#f97316',
              comment: '#fef9c3',
            }
            return colors[type || ''] || '#94a3b8'
          }}
          maskColor="rgba(0,0,0,0.08)"
        />
      </ReactFlow>
    </div>
  )
}

export default function App() {
  const [showPromptPanel, setShowPromptPanel] = useState(false)
  const { loadFromStorage: loadWorkflows } = useWorkflowStore()
  const { loadFromStorage: loadTabs, createTab } = useTabStore()

  useEffect(() => {
    loadWorkflows()
    loadTabs()
  }, [])

  useEffect(() => {
    const unsub1 = useWorkflowStore.subscribe(() => {
      useWorkflowStore.getState().saveToStorage()
    })
    const unsub2 = useTabStore.subscribe(() => {
      useTabStore.getState().saveToStorage()
    })
    return () => { unsub1(); unsub2() }
  }, [])

  useEffect(() => {
    const { tabs } = useTabStore.getState()
    if (tabs.length === 0) {
      createTab('默认流程')
    }
  }, [createTab])

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <CanvasTabs />
      <Toolbar onTogglePrompt={() => setShowPromptPanel((v) => !v)} showPromptPanel={showPromptPanel} />
      <div className="flex flex-1 overflow-hidden">
        <ReactFlowProvider>
          <NodePalette />
          <FlowCanvas />
          <NodeConfigPanel />
          {showPromptPanel && <PromptPanel onClose={() => setShowPromptPanel(false)} />}
        </ReactFlowProvider>
      </div>
    </div>
  )
}
