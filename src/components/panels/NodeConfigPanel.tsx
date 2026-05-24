import { useCallback } from 'react'
import { X } from 'lucide-react'
import { useWorkflowStore } from '../../store/workflowStore'
import { NODE_TYPE_DEFINITIONS, type WorkflowNodeData } from '../../types'

export default function NodeConfigPanel() {
  const selectedNode = useWorkflowStore((s) => s.selectedNode)
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode)

  const update = useCallback(
    (field: string, value: unknown) => {
      if (!selectedNode) return
      if (field.startsWith('config.')) {
        const key = field.replace('config.', '')
        const currentConfig = (selectedNode.data as unknown as WorkflowNodeData).config
        updateNodeData(selectedNode.id, {
          config: { ...currentConfig, [key]: value },
        })
      } else {
        updateNodeData(selectedNode.id, { [field]: value })
      }
    },
    [selectedNode, updateNodeData]
  )

  if (!selectedNode) {
    return (
      <div className="w-72 bg-white border-l border-gray-200 flex-shrink-0 flex items-center justify-center text-sm text-gray-400">
        选择一个节点以编辑属性
      </div>
    )
  }

  const data = selectedNode.data as unknown as WorkflowNodeData
  const def = NODE_TYPE_DEFINITIONS[data.nodeType]
  if (!def) return null

  const config = data.config

  return (
    <div className="w-72 bg-white border-l border-gray-200 flex-shrink-0 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ background: def.color }} />
          <span className="text-sm font-medium">{def.label} 属性</span>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X size={14} className="text-gray-400" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Label */}
        <Field label="名称">
          <input
            type="text"
            value={data.label}
            onChange={(e) => update('label', e.target.value)}
            className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </Field>

        {/* Description */}
        <Field label="描述">
          <textarea
            value={data.description || ''}
            onChange={(e) => update('description', e.target.value)}
            rows={2}
            className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          />
        </Field>

        {/* Type-specific config */}
        {data.nodeType === 'action' && (
          <>
            <Field label="请求方式">
              <select
                value={config.method as string || 'GET'}
                onChange={(e) => update('config.method', e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </Field>
            <Field label="接口地址">
              <input
                type="text"
                value={config.endpoint as string || ''}
                onChange={(e) => update('config.endpoint', e.target.value)}
                placeholder="https://api.example.com/endpoint"
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </Field>
          </>
        )}

        {data.nodeType === 'condition' && (
          <Field label="条件表达式">
            <textarea
              value={config.expression as string || ''}
              onChange={(e) => update('config.expression', e.target.value)}
              rows={3}
              placeholder="例如: data.count > 10"
              className="w-full px-3 py-1.5 text-sm font-mono border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </Field>
        )}

        {data.nodeType === 'wait' && (
          <>
            <Field label="延迟时间">
              <input
                type="number"
                value={config.duration as number || 1000}
                onChange={(e) => update('config.duration', Number(e.target.value))}
                min={0}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </Field>
            <Field label="时间单位">
              <select
                value={config.unit as string || 'ms'}
                onChange={(e) => update('config.unit', e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ms">毫秒 (ms)</option>
                <option value="s">秒 (s)</option>
                <option value="m">分钟 (m)</option>
              </select>
            </Field>
          </>
        )}

        {data.nodeType === 'loop' && (
          <>
            <Field label="循环方式">
              <select
                value={config.loopType as string || 'count'}
                onChange={(e) => update('config.loopType', e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="count">固定次数</option>
                <option value="while">条件循环</option>
                <option value="forEach">遍历列表</option>
              </select>
            </Field>
            {config.loopType === 'count' && (
              <Field label="循环次数">
                <input
                  type="number"
                  value={config.count as number || 3}
                  onChange={(e) => update('config.count', Number(e.target.value))}
                  min={1}
                  className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </Field>
            )}
          </>
        )}

        {data.nodeType === 'subflow' && (
          <Field label="子流程 ID">
            <input
              type="text"
              value={config.subflowId as string || ''}
              onChange={(e) => update('config.subflowId', e.target.value)}
              placeholder="选择或输入子流程ID"
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </Field>
        )}

        {data.nodeType === 'prompt' && (
          <Field label="Prompt 模板">
            <textarea
              value={config.template as string || ''}
              onChange={(e) => update('config.template', e.target.value)}
              rows={8}
              placeholder="输入 Prompt 模板，使用 {{variable}} 引用变量&#10;&#10;例如：&#10;请根据以下内容回答：&#10;&#10;{{input}}&#10;&#10;要求：&#10;{{instructions}}"
              className="w-full px-3 py-1.5 text-sm font-mono border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y whitespace-pre-wrap"
              style={{ minHeight: 200 }}
            />
          </Field>
        )}

        {data.nodeType === 'comment' && (
          <>
            <Field label="文本内容">
              <textarea
                value={config.text as string || ''}
                onChange={(e) => update('config.text', e.target.value)}
                rows={4}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
            </Field>
            <Field label="颜色">
              <input
                type="color"
                value={config.color as string || '#fef9c3'}
                onChange={(e) => update('config.color', e.target.value)}
                className="w-full h-8 rounded cursor-pointer"
              />
            </Field>
          </>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {children}
    </div>
  )
}
