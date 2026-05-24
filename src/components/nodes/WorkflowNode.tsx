import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import {
  Play, Square, Zap, GitBranch, GitFork, Clock, RefreshCw, MessageSquare, FileText,
} from 'lucide-react'
import type { WorkflowNodeData } from '../../types'
import { NODE_TYPE_DEFINITIONS } from '../../types'

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Play, Square, Zap, GitBranch, GitFork, Clock, RefreshCw, MessageSquare, FileText,
}

function WorkflowNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as WorkflowNodeData
  const def = NODE_TYPE_DEFINITIONS[nodeData.nodeType]
  if (!def) return null

  const Icon = iconMap[def.icon]
  const isComment = nodeData.nodeType === 'comment'

  return (
    <div
      className={`wf-node ${selected ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}`}
      style={{
        minWidth: isComment ? 200 : 160,
        background: isComment ? (nodeData.config.color as string || '#fef9c3') : undefined,
        borderColor: isComment ? '#e5e7eb' : undefined,
      }}
    >
      {/* Input handles */}
      {def.inputs.map((port) => (
        <Handle
          key={port.id}
          type="target"
          position={Position.Left}
          id={port.id}
          style={{ top: '50%', background: def.color }}
        />
      ))}

      {/* Header */}
      {!isComment && (
        <div className="wf-node-header" style={{ background: def.color }}>
          {Icon && <Icon size={14} />}
          <span className="truncate flex-1">{nodeData.label}</span>
        </div>
      )}

      {/* Body */}
      <div className="wf-node-body" style={{ minHeight: isComment ? 60 : 32 }}>
        {isComment ? (
          <span className="text-sm italic text-gray-600">
            {(nodeData.config.text as string) || '注释'}
          </span>
        ) : nodeData.nodeType === 'condition' ? (
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>真 ✓</span>
            <span>假 ✗</span>
          </div>
        ) : nodeData.nodeType === 'loop' ? (
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>循环体 ↻</span>
            <span>完成 ✓</span>
          </div>
        ) : nodeData.description ? (
          <span className="text-gray-500">{nodeData.description}</span>
        ) : null}
      </div>

      {/* Output handles */}
      {def.outputs.map((port, idx, arr) => (
        <Handle
          key={port.id}
          type="source"
          position={Position.Right}
          id={port.id}
          style={{
            background: def.color,
            top: arr.length > 1 ? `${25 + (idx / (arr.length - 1)) * 50}%` : '50%',
          }}
        />
      ))}
    </div>
  )
}

export default memo(WorkflowNode)
