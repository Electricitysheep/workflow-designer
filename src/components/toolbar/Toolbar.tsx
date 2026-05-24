import {
  Download, Upload, LayoutGrid, Trash2, Sun, Moon, WandSparkles, Undo2, Redo2, Copy, ClipboardPaste,
} from 'lucide-react'
import { useState } from 'react'
import { useWorkflowStore } from '../../store/workflowStore'
import { useTabStore } from '../../store/tabStore'
import { getLayoutedElements } from '../../utils/layout'

export default function Toolbar({ onTogglePrompt, showPromptPanel }: { onTogglePrompt?: () => void; showPromptPanel?: boolean }) {
  const removeSelectedNodes = useWorkflowStore((s) => s.removeSelectedNodes)
  const selectedNode = useWorkflowStore((s) => s.selectedNode)
  const activeWorkflowId = useWorkflowStore((s) => s.activeWorkflowId)
  const exportWorkflow = useWorkflowStore((s) => s.exportWorkflow)
  const importWorkflow = useWorkflowStore((s) => s.importWorkflow)
  const undo = useWorkflowStore((s) => s.undo)
  const redo = useWorkflowStore((s) => s.redo)
  const copySelected = useWorkflowStore((s) => s.copySelected)
  const pasteClipboard = useWorkflowStore((s) => s.pasteClipboard)
  const pushHistory = useWorkflowStore((s) => s.pushHistory)
  const clipboard = useWorkflowStore((s) => s.clipboard)
  const createTab = useTabStore((s) => s.createTab)

  const handleExport = () => {
    if (!activeWorkflowId) return
    const json = exportWorkflow(activeWorkflowId)
    if (!json) return
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `workflow-${activeWorkflowId.slice(0, 8)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      const text = await file.text()
      const success = importWorkflow(text)
      if (success) {
        createTab(file.name.replace('.json', ''))
      } else {
        alert('导入失败：无效的 workflow JSON 文件')
      }
    }
    input.click()
  }

  const handleAutoLayout = () => {
    if (!activeWorkflowId) return
    const { workflows } = useWorkflowStore.getState()
    const wf = workflows[activeWorkflowId]
    if (!wf) return
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      wf.nodes,
      wf.edges
    )
    useWorkflowStore.setState({
      workflows: {
        ...useWorkflowStore.getState().workflows,
        [activeWorkflowId]: {
          nodes: layoutedNodes,
          edges: layoutedEdges,
        },
      },
    })
  }

  const [dark, setDark] = useState(false)

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <button
        onClick={handleAutoLayout}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title="自动布局"
      >
        <LayoutGrid size={14} />
        布局
      </button>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

      <button
        onClick={() => { pushHistory(); undo() }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title="撤销 (Ctrl+Z)"
      >
        <Undo2 size={14} />
      </button>
      <button
        onClick={() => redo()}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title="重做 (Ctrl+Shift+Z)"
      >
        <Redo2 size={14} />
      </button>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

      <button
        onClick={() => { pushHistory(); copySelected() }}
        disabled={!selectedNode}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="复制节点 (Ctrl+C)"
      >
        <Copy size={14} />
      </button>
      <button
        onClick={() => pasteClipboard({ x: 30, y: 30 })}
        disabled={!clipboard}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="粘贴节点 (Ctrl+V)"
      >
        <ClipboardPaste size={14} />
      </button>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

      <button
        onClick={handleExport}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title="导出 JSON"
      >
        <Download size={14} />
        导出
      </button>
      <button
        onClick={handleImport}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title="导入 JSON"
      >
        <Upload size={14} />
        导入
      </button>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

      <button
        onClick={removeSelectedNodes}
        disabled={!selectedNode}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="删除选中节点"
      >
        <Trash2 size={14} />
        删除
      </button>

      <div className="flex-1" />

      <button
        onClick={onTogglePrompt}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md transition-colors ${showPromptPanel ? 'bg-pink-100 text-pink-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300'}`}
        title="Prompt 编辑器"
      >
        <WandSparkles size={14} />
        Prompt
      </button>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

      <button
        onClick={toggleDark}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        title={dark ? '亮色模式' : '暗色模式'}
      >
        {dark ? <Sun size={14} /> : <Moon size={14} />}
      </button>
    </div>
  )
}
