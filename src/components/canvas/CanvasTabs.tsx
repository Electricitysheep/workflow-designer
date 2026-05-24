import { X, Plus } from 'lucide-react'
import { useTabStore } from '../../store/tabStore'

export default function CanvasTabs() {
  const { tabs, activeTabId, switchTab, closeTab, createTab, renameTab } = useTabStore()

  return (
    <div className="flex items-center bg-gray-100 border-b border-gray-200 overflow-x-auto">
      <div className="flex items-center flex-1">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => switchTab(tab.id)}
            className={`group flex items-center gap-1.5 px-3 py-2 text-sm cursor-pointer select-none border-r border-gray-200 min-w-0 max-w-48
              ${activeTabId === tab.id
                ? 'wf-tab-active'
                : 'wf-tab-inactive'
              }`}
          >
            <span
              className="truncate flex-1"
              onDoubleClick={(e) => {
                const input = e.currentTarget
                const parent = input.parentElement
                if (!parent) return
                const inp = document.createElement('input')
                inp.value = tab.name
                inp.className = 'text-sm px-1 py-0 border rounded w-full'
                inp.onblur = () => {
                  renameTab(tab.id, inp.value)
                  parent.querySelector('span')?.style.setProperty('display', '')
                  inp.remove()
                }
                inp.onkeydown = (ev) => {
                  if (ev.key === 'Enter') inp.blur()
                }
                input.style.setProperty('display', 'none')
                parent.appendChild(inp)
                inp.focus()
                inp.select()
              }}
            >
              {tab.name}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id) }}
              className="opacity-0 group-hover:opacity-100 hover:bg-gray-300/50 rounded p-0.5 transition-opacity"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => createTab()}
        className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-indigo-600 hover:bg-gray-200 transition-colors"
        title="新建流程"
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
