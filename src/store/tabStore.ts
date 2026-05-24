import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type { WorkflowTab } from '../types'
import { useWorkflowStore } from './workflowStore'

interface TabState {
  tabs: WorkflowTab[]
  activeTabId: string | null
}

interface TabActions {
  createTab: (name?: string) => void
  closeTab: (tabId: string) => void
  switchTab: (tabId: string) => void
  renameTab: (tabId: string, name: string) => void
  syncTabsFromWorkflows: () => void
  loadFromStorage: () => void
  saveToStorage: () => void
}

const STORAGE_KEY = 'workflow-designer-tabs'

export const useTabStore = create<TabState & TabActions>((set, get) => ({
  tabs: [],
  activeTabId: null,

  createTab: (name) => {
    const workflowId = useWorkflowStore.getState().createWorkflow(name)
    const tabId = uuidv4()
    const tab: WorkflowTab = {
      id: tabId,
      workflowId,
      name: name || '未命名流程',
    }
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTabId: tabId,
    }))
    return tabId
  },

  closeTab: (tabId) => {
    const { tabs, activeTabId } = get()
    const tab = tabs.find((t) => t.id === tabId)
    if (!tab) return

    useWorkflowStore.getState().deleteWorkflow(tab.workflowId)

    const newTabs = tabs.filter((t) => t.id !== tabId)
    let newActiveId = activeTabId
    if (activeTabId === tabId) {
      const idx = tabs.findIndex((t) => t.id === tabId)
      newActiveId = newTabs[Math.min(idx, newTabs.length - 1)]?.id || null
      if (newActiveId) {
        const t = newTabs.find((t) => t.id === newActiveId)
        if (t) useWorkflowStore.getState().setActiveWorkflow(t.workflowId)
      } else {
        useWorkflowStore.getState().setActiveWorkflow('')
      }
    }
    set({ tabs: newTabs, activeTabId: newActiveId })
  },

  switchTab: (tabId) => {
    const tab = get().tabs.find((t) => t.id === tabId)
    if (tab) {
      set({ activeTabId: tabId })
      useWorkflowStore.getState().setActiveWorkflow(tab.workflowId)
    }
  },

  renameTab: (tabId, name) => {
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, name } : t)),
    }))
  },

  syncTabsFromWorkflows: () => {
    /* tabs are the source of truth */
  },

  loadFromStorage: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        const parsed = JSON.parse(data)
        set({
          tabs: parsed.tabs || [],
          activeTabId: parsed.activeTabId || null,
        })
      }
    } catch {
      // ignore
    }
  },

  saveToStorage: () => {
    const { tabs, activeTabId } = get()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tabs, activeTabId }))
  },
}))
