import type { Node, Edge } from '@xyflow/react'
import type { WorkflowNodeData } from '../types'

export interface ValidationError {
  type: 'error' | 'warning'
  message: string
  nodeId?: string
  edgeId?: string
}

export function validateWorkflow(nodes: Node[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = []

  if (nodes.length === 0) {
    errors.push({ type: 'error', message: '工作流为空' })
    return errors
  }

  // Check for start/end nodes
  const startNodes = nodes.filter(
    (n) => (n.data as unknown as WorkflowNodeData).nodeType === 'start'
  )
  const endNodes = nodes.filter(
    (n) => (n.data as unknown as WorkflowNodeData).nodeType === 'end'
  )

  if (startNodes.length === 0) {
    errors.push({ type: 'error', message: '缺少开始节点' })
  }
  if (startNodes.length > 1) {
    errors.push({ type: 'error', message: '只能有一个开始节点' })
  }
  if (endNodes.length === 0) {
    errors.push({ type: 'warning', message: '缺少结束节点' })
  }

  // Check for disconnected nodes
  const connectedNodeIds = new Set<string>()
  edges.forEach((e) => {
    connectedNodeIds.add(e.source)
    connectedNodeIds.add(e.target)
  })

  nodes.forEach((n) => {
    const nodeData = n.data as unknown as WorkflowNodeData
    if (nodeData.nodeType === 'comment') return // Skip comment nodes
    if (!connectedNodeIds.has(n.id) && nodes.length > 1) {
      errors.push({
        type: 'warning',
        message: `"${nodeData.label}" 未连接到流程`,
        nodeId: n.id,
      })
    }
  })

  // Check for cycles
  if (hasCycle(nodes, edges)) {
    errors.push({ type: 'error', message: '工作流中存在循环引用' })
  }

  return errors
}

function hasCycle(nodes: Node[], edges: Edge[]): boolean {
  const adj = new Map<string, string[]>()
  nodes.forEach((n) => adj.set(n.id, []))
  edges.forEach((e) => {
    const list = adj.get(e.source)
    if (list) list.push(e.target)
  })

  const visited = new Set<string>()
  const recStack = new Set<string>()

  function dfs(id: string): boolean {
    if (recStack.has(id)) return true
    if (visited.has(id)) return false
    visited.add(id)
    recStack.add(id)
    const neighbors = adj.get(id) || []
    for (const nid of neighbors) {
      if (dfs(nid)) return true
    }
    recStack.delete(id)
    return false
  }

  for (const n of nodes) {
    if (dfs(n.id)) return true
  }
  return false
}
