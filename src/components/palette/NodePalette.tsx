import { useCallback, useRef } from 'react'
import {
  Play, Square, Zap, GitBranch, GitFork, Clock, RefreshCw, MessageSquare, FileText,
} from 'lucide-react'
import { PALETTE_ITEMS, type NodeTypeId } from '../../types'

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Play, Square, Zap, GitBranch, GitFork, Clock, RefreshCw, MessageSquare, FileText,
}

export default function NodePalette() {
  const dragRef = useRef<{ type: NodeTypeId } | null>(null)

  const onDragStart = useCallback((e: React.DragEvent, type: NodeTypeId) => {
    dragRef.current = { type }
    e.dataTransfer.setData('application/reactflow', type)
    e.dataTransfer.effectAllowed = 'move'
    const preview = document.createElement('div')
    preview.className = 'drag-preview'
    preview.textContent = PALETTE_ITEMS.find((p) => p.type === type)?.label || type
    document.body.appendChild(preview)
    e.dataTransfer.setDragImage(preview, 40, 20)
    setTimeout(() => preview.remove(), 0)
  }, [])

  return (
    <div className="w-56 bg-white border-r border-gray-200 overflow-y-auto flex-shrink-0">
      <div className="px-3 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
        节点面板
      </div>
      <div className="p-2 space-y-1">
        {PALETTE_ITEMS.map((item) => {
          const Icon = iconMap[item.icon]
          return (
            <div
              key={item.type}
              draggable
              onDragStart={(e) => onDragStart(e, item.type)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-grab active:cursor-grabbing hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200 group"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${item.color}18` }}
              >
                {Icon && <span style={{ color: item.color }}><Icon size={16} /></span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  {item.label}
                </div>
                <div className="text-[10px] text-gray-400 truncate">
                  {item.description}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
