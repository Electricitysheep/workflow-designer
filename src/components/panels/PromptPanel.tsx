import { useState, useCallback, useEffect } from 'react'
import { X, Plus, Trash2, WandSparkles } from 'lucide-react'

interface SavedPrompt {
  id: string
  name: string
  template: string
  createdAt: number
}

const STORAGE_KEY = 'workflow-designer-prompts'

export default function PromptPanel({ onClose }: { onClose: () => void }) {
  const [prompts, setPrompts] = useState<SavedPrompt[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editTemplate, setEditTemplate] = useState('')

  useEffect(() => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) setPrompts(JSON.parse(data))
    } catch { /* ignore */ }
  }, [])

  const savePrompts = useCallback((newPrompts: SavedPrompt[]) => {
    setPrompts(newPrompts)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newPrompts))
  }, [])

  const createPrompt = () => {
    const id = crypto.randomUUID?.() || `${Date.now()}`
    const p: SavedPrompt = { id, name: '新 Prompt', template: '', createdAt: Date.now() }
    savePrompts([...prompts, p])
    setEditingId(id)
    setEditName(p.name)
    setEditTemplate(p.template)
  }

  const deletePrompt = (id: string) => {
    savePrompts(prompts.filter((p) => p.id !== id))
    if (editingId === id) setEditingId(null)
  }

  const saveCurrent = () => {
    if (!editingId) return
    savePrompts(
      prompts.map((p) =>
        p.id === editingId ? { ...p, name: editName, template: editTemplate } : p
      )
    )
  }

  const insertVariable = (varName: string) => {
    setEditTemplate((prev) => prev + `{{${varName}}}`)
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex-shrink-0 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <WandSparkles size={16} className="text-pink-500" />
          <span className="text-sm font-medium">Prompt 编辑器</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
          <X size={14} className="text-gray-400" />
        </button>
      </div>

      {/* Prompt list / editor */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {editingId ? (
          <div className="space-y-3">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={saveCurrent}
              className="w-full px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Prompt 名称"
            />
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-gray-500">模板</label>
                <div className="flex gap-1">
                  {['input', 'instructions', 'context', 'query'].map((v) => (
                    <button
                      key={v}
                      onClick={() => insertVariable(v)}
                      className="px-1.5 py-0.5 text-[10px] bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100"
                    >
                      {'{{'}{v}{'}}'}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={editTemplate}
                onChange={(e) => setEditTemplate(e.target.value)}
                onBlur={saveCurrent}
                rows={12}
                className="w-full px-3 py-1.5 text-sm font-mono border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                style={{ minHeight: 250 }}
                placeholder="输入 Prompt 模板...&#10;使用 {{variable}} 插入变量"
              />
            </div>
            <p className="text-[10px] text-gray-400">
              点击上方变量按钮插入 {'{{variable}}'} 或手动输入
            </p>
          </div>
        ) : (
          <>
            {prompts.length === 0 ? (
              <div className="text-center py-8">
                <WandSparkles size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-sm text-gray-400 mb-3">还没有保存的 Prompt</p>
                <button
                  onClick={createPrompt}
                  className="px-3 py-1.5 bg-indigo-500 text-white text-xs rounded-lg hover:bg-indigo-600"
                >
                  创建第一个 Prompt
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {prompts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setEditingId(p.id)
                      setEditName(p.name)
                      setEditTemplate(p.template)
                    }}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-gray-700 truncate">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-gray-400 truncate mt-0.5">
                        {(p.template || '(空)').slice(0, 60)}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deletePrompt(p.id) }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded ml-2"
                    >
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-gray-100 flex gap-2">
        {editingId ? (
          <>
            <button
              onClick={() => { saveCurrent(); setEditingId(null) }}
              className="flex-1 px-3 py-1.5 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              完成
            </button>
            <button
              onClick={() => { setEditingId(null); saveCurrent() }}
              className="flex-1 px-3 py-1.5 text-xs text-white bg-indigo-500 rounded-lg hover:bg-indigo-600"
            >
              保存并关闭
            </button>
          </>
        ) : (
          <button
            onClick={createPrompt}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-white bg-indigo-500 rounded-lg hover:bg-indigo-600"
          >
            <Plus size={12} />
            新建 Prompt
          </button>
        )}
      </div>
    </div>
  )
}
