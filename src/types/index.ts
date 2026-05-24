import type { Node, Edge } from '@xyflow/react'

// ====== Node Type System ======
export type NodeTypeId =
  | 'start'
  | 'end'
  | 'action'
  | 'condition'
  | 'subflow'
  | 'wait'
  | 'loop'
  | 'comment'
  | 'prompt'

export interface NodeTypeDefinition {
  id: NodeTypeId
  label: string
  description: string
  color: string
  icon: string // lucide icon name
  inputs: PortDefinition[]
  outputs: PortDefinition[]
  defaultConfig: Record<string, unknown>
}

export interface PortDefinition {
  id: string
  label: string
}

// ====== Node Data (stored in React Flow node.data) ======
export interface WorkflowNodeData {
  nodeType: NodeTypeId
  label: string
  description?: string
  config: Record<string, unknown>
  [key: string]: unknown
}

// ====== Workflow ======
export interface Workflow {
  id: string
  name: string
  nodes: Node[]
  edges: Edge[]
  createdAt: number
  updatedAt: number
}

// ====== Tab ======
export interface WorkflowTab {
  id: string
  workflowId: string
  name: string
}

// ====== Palette Node Item ======
export interface PaletteItem {
  type: NodeTypeId
  label: string
  description: string
  color: string
  icon: string
}

// ====== Node Type Definitions ======
export const NODE_TYPE_DEFINITIONS: Record<NodeTypeId, NodeTypeDefinition> = {
  start: {
    id: 'start',
    label: '开始',
    description: '工作流起点',
    color: '#10b981',
    icon: 'Play',
    inputs: [],
    outputs: [{ id: 'out', label: '输出' }],
    defaultConfig: { name: '开始' },
  },
  end: {
    id: 'end',
    label: '结束',
    description: '工作流终点',
    color: '#ef4444',
    icon: 'Square',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [],
    defaultConfig: { name: '结束' },
  },
  action: {
    id: 'action',
    label: '动作',
    description: '执行操作',
    color: '#3b82f6',
    icon: 'Zap',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [{ id: 'out', label: '输出' }],
    defaultConfig: { name: '动作节点', actionType: 'api', endpoint: '', method: 'GET' },
  },
  condition: {
    id: 'condition',
    label: '条件',
    description: '条件判断分支',
    color: '#f59e0b',
    icon: 'GitBranch',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [
      { id: 'true', label: '真' },
      { id: 'false', label: '假' },
    ],
    defaultConfig: { name: '条件判断', expression: '' },
  },
  subflow: {
    id: 'subflow',
    label: '子流程',
    description: '引用另一个工作流',
    color: '#8b5cf6',
    icon: 'GitFork',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [{ id: 'out', label: '输出' }],
    defaultConfig: { name: '子流程', subflowId: '' },
  },
  wait: {
    id: 'wait',
    label: '等待',
    description: '延迟执行',
    color: '#06b6d4',
    icon: 'Clock',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [{ id: 'out', label: '输出' }],
    defaultConfig: { name: '等待', duration: 1000, unit: 'ms' },
  },
  loop: {
    id: 'loop',
    label: '循环',
    description: '重复执行子节点',
    color: '#f97316',
    icon: 'RefreshCw',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [
      { id: 'body', label: '循环体' },
      { id: 'done', label: '完成' },
    ],
    defaultConfig: { name: '循环', loopType: 'count', count: 3 },
  },
  comment: {
    id: 'comment',
    label: '注释',
    description: '文本说明',
    color: '#6b7280',
    icon: 'MessageSquare',
    inputs: [],
    outputs: [],
    defaultConfig: { name: '注释', text: '在此输入注释...', color: '#fef9c3' },
  },
  prompt: {
    id: 'prompt',
    label: 'Prompt Builder',
    description: '带变量插值的 Prompt 模板',
    color: '#ec4899',
    icon: 'FileText',
    inputs: [{ id: 'in', label: '输入' }],
    outputs: [{ id: 'out', label: '输出' }],
    defaultConfig: {
      name: 'Prompt',
      template: '请根据以下内容回答：\n\n{{input}}\n\n要求：\n{{instructions}}',
      variables: ['input', 'instructions'],
    },
  },
}

export const PALETTE_ITEMS: PaletteItem[] = Object.values(NODE_TYPE_DEFINITIONS).map(
  (def) => ({
    type: def.id,
    label: def.label,
    description: def.description,
    color: def.color,
    icon: def.icon,
  })
)
