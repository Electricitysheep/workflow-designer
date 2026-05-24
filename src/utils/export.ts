import type { Node, Edge } from '@xyflow/react'

export interface ExportedWorkflow {
  version: '1.0'
  name: string
  nodes: Node[]
  edges: Edge[]
  exportedAt: string
}

export function downloadWorkflow(name: string, nodes: Node[], edges: Edge[]) {
  const data: ExportedWorkflow = {
    version: '1.0',
    name,
    nodes,
    edges,
    exportedAt: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${name.replace(/\s+/g, '-').toLowerCase()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseWorkflowFile(json: string): {
  nodes: Node[]
  edges: Edge[]
  name?: string
} | null {
  try {
    const data = JSON.parse(json)
    if (data.nodes && data.edges) {
      return {
        nodes: data.nodes,
        edges: data.edges,
        name: data.name,
      }
    }
    return null
  } catch {
    return null
  }
}
