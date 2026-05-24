import { create } from 'zustand'
import {
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
} from '@xyflow/react'
import { v4 as uuidv4 } from 'uuid'
import { NODE_TYPE_DEFINITIONS, type NodeTypeId, type WorkflowNodeData } from '../types'

interface WorkflowData {
  nodes: Node[]
  edges: Edge[]
}

type HistoryStack = { past: WorkflowData[]; future: WorkflowData[] }

export interface WorkflowState {
  workflows: Record<string, WorkflowData>
  activeWorkflowId: string | null
  selectedNode: Node | null
  history: Record<string, HistoryStack>
  clipboard: { nodes: Node[]; edges: Edge[] } | null
}

export interface WorkflowActions {
  // Tab / workflow management
  createWorkflow: (name?: string) => string
  deleteWorkflow: (id: string) => void
  setActiveWorkflow: (id: string) => void
  renameWorkflow: (id: string, name: string) => void

  // Node operations
  onNodesChange: OnNodesChange
  addNode: (type: NodeTypeId, position: { x: number; y: number }) => void
  removeSelectedNodes: () => void
  setSelectedNode: (node: Node | null) => void
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void

  // Edge operations
  onEdgesChange: OnEdgesChange
  onConnect: (connection: Connection) => void

  // Undo / Redo
  undo: () => void
  redo: () => void
  pushHistory: () => void

  // Copy / Paste
  copySelected: () => void
  pasteClipboard: (position?: { x: number; y: number }) => void

  // Import/Export
  exportWorkflow: (workflowId: string) => string
  importWorkflow: (json: string) => boolean

  // Load from storage
  loadFromStorage: () => void
  saveToStorage: () => void
}

function createDefaultNodes(): Node[] {
  const startId = uuidv4()
  const endId = uuidv4()
  return [
    {
      id: startId,
      type: 'workflow',
      position: { x: 250, y: 50 },
      data: {
        nodeType: 'start',
        label: '开始',
        config: { name: '开始' },
      } as unknown as Record<string, unknown>,
    },
    {
      id: endId,
      type: 'workflow',
      position: { x: 250, y: 250 },
      data: {
        nodeType: 'end',
        label: '结束',
        config: { name: '结束' },
      } as unknown as Record<string, unknown>,
    },
  ]
}

function createDefaultEdges(): Edge[] {
  return []
}

const STORAGE_KEY = 'workflow-designer-data'

export const useWorkflowStore = create<WorkflowState & WorkflowActions>((set, get) => ({
  workflows: {},
  activeWorkflowId: null,
  selectedNode: null,
  history: {},
  clipboard: null,

  createWorkflow: (_name) => {
    const id = uuidv4()
    set((state) => ({
      workflows: {
        ...state.workflows,
        [id]: {
          nodes: createDefaultNodes(),
          edges: createDefaultEdges(),
        },
      },
      activeWorkflowId: id,
      selectedNode: null,
    }))
    return id
  },

  deleteWorkflow: (id) => {
    set((state) => {
      const { [id]: _, ...rest } = state.workflows
      const newActive =
        state.activeWorkflowId === id
          ? Object.keys(rest)[0] || null
          : state.activeWorkflowId
      return { workflows: rest, activeWorkflowId: newActive, selectedNode: null }
    })
  },

  setActiveWorkflow: (id) => {
    set({ activeWorkflowId: id, selectedNode: null })
  },

  renameWorkflow: (_id, _name) => {
    /* Name managed by tabStore */
  },

  onNodesChange: (changes) => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    if (!wf) return
    const newNodes = applyNodeChanges(changes, wf.nodes) as Node[]
    set((st) => ({
      workflows: {
        ...st.workflows,
        [activeWorkflowId]: { ...wf, nodes: newNodes },
      },
    }))
  },

  addNode: (type, position) => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const def = NODE_TYPE_DEFINITIONS[type]
    const id = uuidv4()
    const newNode = {
      id,
      type: 'workflow',
      position,
      data: {
        nodeType: type,
        label: def.label,
        config: { ...def.defaultConfig },
      } as Record<string, unknown>,
    } as Node
    set((state) => {
      const wf = state.workflows[activeWorkflowId]
      if (!wf) return {}
      return {
        workflows: {
          ...state.workflows,
          [activeWorkflowId]: {
            ...wf,
            nodes: [...wf.nodes, newNode],
          },
        },
      }
    })
  },

  removeSelectedNodes: () => {
    const { activeWorkflowId, selectedNode } = get()
    if (!activeWorkflowId || !selectedNode) return
    const wf = get().workflows[activeWorkflowId]
    const edgeIds = wf.edges
      .filter(
        (e) => e.source === selectedNode.id || e.target === selectedNode.id
      )
      .map((e) => e.id)
    set((st) => ({
      workflows: {
        ...st.workflows,
        [activeWorkflowId]: {
          nodes: wf.nodes.filter((n) => n.id !== selectedNode.id),
          edges: wf.edges.filter((e) => !edgeIds.includes(e.id)),
        },
      },
      selectedNode: null,
    }))
  },

  setSelectedNode: (node) => set({ selectedNode: node }),

  updateNodeData: (nodeId, data) => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    set((st) => ({
      workflows: {
        ...st.workflows,
        [activeWorkflowId]: {
          ...wf,
          nodes: wf.nodes.map((n) =>
            n.id === nodeId
              ? { ...n, data: { ...n.data, ...data } }
              : n
          ) as Node[],
        },
      },
      selectedNode:
        get().selectedNode?.id === nodeId
          ? {
              ...get().selectedNode!,
              data: { ...get().selectedNode!.data, ...data },
            }
          : get().selectedNode,
    }))
  },

  onEdgesChange: (changes) => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    if (!wf) return
    const newEdges = applyEdgeChanges(changes, wf.edges) as Edge[]
    set((st) => ({
      workflows: {
        ...st.workflows,
        [activeWorkflowId]: { ...wf, edges: newEdges },
      },
    }))
  },

  onConnect: (connection) => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    const id = uuidv4()
    const newEdge: Edge = {
      id,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle || undefined,
      targetHandle: connection.targetHandle || undefined,
      type: 'smoothstep',
      animated: true,
    }
    set((st) => ({
      workflows: {
        ...st.workflows,
        [activeWorkflowId]: { ...wf, edges: [...wf.edges, newEdge] },
      },
    }))
  },

  pushHistory: () => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    const h = get().history[activeWorkflowId]
    const snapshot = { nodes: structuredClone(wf.nodes), edges: structuredClone(wf.edges) }
    set((st) => ({
      history: {
        ...st.history,
        [activeWorkflowId]: {
          past: [...(h?.past || []), snapshot].slice(-50),
          future: [],
        },
      },
    }))
  },

  undo: () => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const h = get().history[activeWorkflowId]
    if (!h || h.past.length === 0) return
    const prev = h.past[h.past.length - 1]
    const current = get().workflows[activeWorkflowId]
    set((st) => ({
      workflows: { ...st.workflows, [activeWorkflowId]: structuredClone(prev) },
      history: {
        ...st.history,
        [activeWorkflowId]: {
          past: h.past.slice(0, -1),
          future: [structuredClone(current), ...(h.future || [])],
        },
      },
    }))
  },

  redo: () => {
    const { activeWorkflowId } = get()
    if (!activeWorkflowId) return
    const h = get().history[activeWorkflowId]
    if (!h || h.future.length === 0) return
    const next = h.future[0]
    const current = get().workflows[activeWorkflowId]
    set((st) => ({
      workflows: { ...st.workflows, [activeWorkflowId]: structuredClone(next) },
      history: {
        ...st.history,
        [activeWorkflowId]: {
          past: [...(h.past || []), structuredClone(current)],
          future: h.future.slice(1),
        },
      },
    }))
  },

  copySelected: () => {
    const { selectedNode, activeWorkflowId } = get()
    if (!selectedNode || !activeWorkflowId) return
    const wf = get().workflows[activeWorkflowId]
    const relatedEdges = wf.edges.filter(
      (e) => e.source === selectedNode.id || e.target === selectedNode.id
    )
    set({
      clipboard: {
        nodes: [structuredClone(selectedNode)],
        edges: structuredClone(relatedEdges),
      },
    })
  },

  pasteClipboard: (position) => {
    const { clipboard, activeWorkflowId } = get()
    if (!clipboard || !activeWorkflowId) return
    const offset = position || { x: 50, y: 50 }
    const idMap = new Map<string, string>()
    const pastedNodes = clipboard.nodes.map((n) => {
      const newId = uuidv4()
      idMap.set(n.id, newId)
      return {
        ...structuredClone(n),
        id: newId,
        position: {
          x: n.position.x + offset.x,
          y: n.position.y + offset.y,
        },
        selected: false,
      }
    })
    const pastedEdges = clipboard.edges
      .filter((e) => idMap.has(e.source) || idMap.has(e.target))
      .map((e) => ({
        ...structuredClone(e),
        id: uuidv4(),
        source: idMap.get(e.source) || e.source,
        target: idMap.get(e.target) || e.target,
      }))
    get().pushHistory()
    set((st) => {
      const wf = st.workflows[activeWorkflowId]
      if (!wf) return {}
      return {
        workflows: {
          ...st.workflows,
          [activeWorkflowId]: {
            nodes: [...wf.nodes, ...pastedNodes],
            edges: [...wf.edges, ...pastedEdges],
          },
        },
      }
    })
  },

  exportWorkflow: (workflowId) => {
    const wf = get().workflows[workflowId]
    if (!wf) return ''
    return JSON.stringify({ nodes: wf.nodes, edges: wf.edges }, null, 2)
  },

  importWorkflow: (json) => {
    try {
      const data = JSON.parse(json)
      if (!data.nodes || !data.edges) return false
      const id = uuidv4()
      set((state) => ({
        workflows: {
          ...state.workflows,
          [id]: { nodes: data.nodes, edges: data.edges },
        },
        activeWorkflowId: id,
        selectedNode: null,
      }))
      return true
    } catch {
      return false
    }
  },

  loadFromStorage: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        const parsed = JSON.parse(data)
        set({
          workflows: parsed.workflows || {},
          activeWorkflowId: parsed.activeWorkflowId || null,
        })
      }
    } catch {
      // ignore
    }
  },

  saveToStorage: () => {
    const { workflows, activeWorkflowId } = get()
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ workflows, activeWorkflowId })
    )
  },
}))
