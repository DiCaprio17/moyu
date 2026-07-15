import { create } from 'zustand'

export interface Tab {
  id: string
  url: string
  title: string
  isActive: boolean
}

export interface AppConfig {
  version: string
  general: {
    autoStart: boolean
    minimizeToTray: boolean
    restoreLastState: boolean
  }
  window: {
    preset: string
    customWidth: number
    customHeight: number
    lastX: number
    lastY: number
    alwaysOnTop: boolean
    snapCorner: string | null
    targetMonitor: number
  }
  transparency: {
    windowOpacity: number
    contentOpacity: number
    autoTransparency: {
      enabled: boolean
      leaveDelay: number
      enterFadeDuration: number
      activeOpacity: number
    }
    clickThrough: boolean
    scrollAdjust: boolean
  }
  font: {
    defaultZoom: number
    perSiteZoom: Record<string, number>
    theme: string
    customCSS: string
  }
  shortcuts: {
    bossKey: string
    addressBar: string
    presetMini: string
    presetSmall: string
    presetMedium: string
    presetLarge: string
    opacityUp: string
    opacityDown: string
    newTab: string
    closeTab: string
  }
  camouflage: {
    preset: string
    customTitle: string
    customIconPath: string
  }
  bookmarks: Array<{
    name: string
    url: string
    icon: string | null
  }>
  tabs: {
    lastSession: string[]
  }
}

interface AppState {
  // 配置
  config: AppConfig | null
  setConfig: (config: AppConfig) => void

  // 标签页
  tabs: Tab[]
  activeTabId: string | null
  addTab: (url: string) => void
  removeTab: (id: string) => void
  setActiveTab: (id: string) => void
  updateTab: (id: string, updates: Partial<Tab>) => void

  // UI 状态
  showAddressBar: boolean
  setShowAddressBar: (show: boolean) => void
  toggleAddressBar: () => void
  showControlPanel: boolean
  toggleControlPanel: () => void
  showSettings: boolean
  setShowSettings: (show: boolean) => void
  showScrollbar: boolean
  toggleScrollbar: () => void

  // 窗口状态
  isHidden: boolean
  setHidden: (hidden: boolean) => void
  isAlwaysOnTop: boolean
  setAlwaysOnTop: (flag: boolean) => void

  // 透明度
  windowOpacity: number
  setWindowOpacity: (opacity: number) => void
  contentOpacity: number
  setContentOpacity: (opacity: number) => void

  // 字体缩放
  zoom: number
  setZoom: (zoom: number) => void

  // 加载状态
  isLoading: boolean
  setLoading: (loading: boolean) => void
}

const DEFAULT_CONFIG: AppConfig = {
  version: '1.0',
  general: { autoStart: false, minimizeToTray: true, restoreLastState: true },
  window: {
    preset: 'medium',
    customWidth: 600,
    customHeight: 450,
    lastX: 100,
    lastY: 100,
    alwaysOnTop: true,
    snapCorner: null,
    targetMonitor: 0,
  },
  transparency: {
    windowOpacity: 85,
    contentOpacity: 100,
    autoTransparency: { enabled: false, leaveDelay: 200, enterFadeDuration: 150, activeOpacity: 85 },
    clickThrough: false,
    scrollAdjust: true,
  },
  font: { defaultZoom: 100, perSiteZoom: {}, theme: 'default', customCSS: '' },
  shortcuts: {
    bossKey: 'Alt+`',
    addressBar: 'Ctrl+L',
    presetMini: 'Ctrl+1',
    presetSmall: 'Ctrl+2',
    presetMedium: 'Ctrl+3',
    presetLarge: 'Ctrl+4',
    opacityUp: 'Alt+Up',
    opacityDown: 'Alt+Down',
    newTab: 'Ctrl+T',
    closeTab: 'Ctrl+W',
  },
  camouflage: { preset: 'excel', customTitle: '', customIconPath: '' },
  bookmarks: [],
  tabs: { lastSession: [] },
}

let tabCounter = 0

export const useAppStore = create<AppState>((set, get) => ({
  // 配置
  config: null,
  setConfig: (config) => set({ config }),

  // 标签页
  tabs: [],
  activeTabId: null,

  addTab: (url: string) => {
    const id = `tab-${++tabCounter}`
    const newTab: Tab = { id, url, title: '新标签页', isActive: true }
    set((state) => ({
      tabs: [
        ...state.tabs.map((t) => ({ ...t, isActive: false })),
        newTab,
      ],
      activeTabId: id,
    }))
  },

  removeTab: (id: string) => {
    set((state) => {
      const newTabs = state.tabs.filter((t) => t.id !== id)
      // 如果关闭的是最后一个标签页，新建一个空白标签
      if (newTabs.length === 0) {
        const id = `tab-${++tabCounter}`
        const newTab: Tab = { id, url: 'about:blank', title: '新标签页', isActive: true }
        return {
          tabs: [newTab],
          activeTabId: id,
          showAddressBar: true, // 新标签页默认显示地址栏
        }
      }
      let newActiveId = state.activeTabId
      if (state.activeTabId === id) {
        newActiveId = newTabs[newTabs.length - 1].id
      }
      return {
        tabs: newTabs.map((t) => ({ ...t, isActive: t.id === newActiveId })),
        activeTabId: newActiveId,
      }
    })
  },

  setActiveTab: (id: string) => {
    set((state) => ({
      tabs: state.tabs.map((t) => ({ ...t, isActive: t.id === id })),
      activeTabId: id,
    }))
  },

  updateTab: (id: string, updates: Partial<Tab>) => {
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }))
  },

  // UI 状态
  showAddressBar: true, // 启动时默认显示地址栏
  setShowAddressBar: (show) => set({ showAddressBar: show }),
  toggleAddressBar: () => set((state) => ({ showAddressBar: !state.showAddressBar })),
  showControlPanel: false,
  toggleControlPanel: () => set((state) => ({ showControlPanel: !state.showControlPanel })),
  showSettings: false,
  setShowSettings: (show) => set({ showSettings: show }),
  showScrollbar: false,
  toggleScrollbar: () => set((state) => ({ showScrollbar: !state.showScrollbar })),

  // 窗口状态
  isHidden: false,
  setHidden: (hidden) => set({ isHidden: hidden }),
  isAlwaysOnTop: true,
  setAlwaysOnTop: (flag) => set({ isAlwaysOnTop: flag }),

  // 透明度
  windowOpacity: 85,
  setWindowOpacity: (opacity) => set({ windowOpacity: opacity }),
  contentOpacity: 100,
  setContentOpacity: (opacity) => set({ contentOpacity: opacity }),

  // 字体缩放
  zoom: 100,
  setZoom: (zoom) => set({ zoom }),

  // 加载状态
  isLoading: true,
  setLoading: (loading) => set({ isLoading: loading }),
}))
