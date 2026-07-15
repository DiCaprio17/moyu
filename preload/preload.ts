import { contextBridge, ipcRenderer } from 'electron'

// 暴露安全的 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 窗口控制
  window: {
    setSize: (width: number, height: number) =>
      ipcRenderer.invoke('window:set-size', { width, height }),
    setOpacity: (opacity: number) =>
      ipcRenderer.invoke('window:set-opacity', { opacity }),
    setAlwaysOnTop: (flag: boolean) =>
      ipcRenderer.invoke('window:set-always-on-top', { flag }),
    getBounds: () =>
      ipcRenderer.invoke('window:get-bounds'),
    setClickThrough: (enabled: boolean) =>
      ipcRenderer.invoke('window:set-click-through', { enabled }),
    setContentOpacity: (opacity: number) =>
      ipcRenderer.invoke('window:set-content-opacity', { opacity }),
    setZoom: (zoom: number) =>
      ipcRenderer.invoke('window:set-zoom', { zoom }),
    minimize: () =>
      ipcRenderer.invoke('window:minimize'),
    startDrag: () =>
      ipcRenderer.invoke('window:start-drag'),
    stopDrag: () =>
      ipcRenderer.invoke('window:stop-drag'),
    setPosition: (x: number, y: number) =>
      ipcRenderer.invoke('window:set-position', { x, y }),
    toggleMaximize: () =>
      ipcRenderer.invoke('window:toggle-maximize'),
    isMaximized: () =>
      ipcRenderer.invoke('window:is-maximized'),
    goBack: () =>
      ipcRenderer.invoke('window:go-back'),
    goForward: () =>
      ipcRenderer.invoke('window:go-forward'),
    reload: () =>
      ipcRenderer.invoke('window:reload'),
  },

  // 配置管理
  config: {
    save: (config: any) =>
      ipcRenderer.invoke('config:save', config),
    load: () =>
      ipcRenderer.invoke('config:load'),
  },

  // 系统托盘
  tray: {
    setVisible: (visible: boolean) =>
      ipcRenderer.invoke('tray:set-visible', { visible }),
  },

  // 伪装
  camouflage: {
    apply: (preset: string) =>
      ipcRenderer.invoke('camouflage:apply', { preset }),
  },

  // 应用控制
  app: {
    hideAll: () =>
      ipcRenderer.invoke('app:hide-all'),
    showAll: () =>
      ipcRenderer.invoke('app:show-all'),
    isHidden: () =>
      ipcRenderer.invoke('app:is-hidden'),
  },

  // 鼠标感应
  mouse: {
    enter: () =>
      ipcRenderer.invoke('mouse:enter'),
    leave: () =>
      ipcRenderer.invoke('mouse:leave'),
  },

  // 事件监听
  on: (channel: string, callback: (...args: any[]) => void) => {
    const validChannels = [
      'app:open-settings',
      'app:boss-key',
      'app:open-address-bar',
    ]
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args))
    }
  },

  // 移除事件监听
  removeListener: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback as any)
  },
})
