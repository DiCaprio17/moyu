// IPC 通信工具封装
export const electronAPI = () => window.electronAPI

// 窗口控制
export const setWindowSize = (width: number, height: number) =>
  window.electronAPI.window.setSize(width, height)

export const setWindowOpacity = (opacity: number) =>
  window.electronAPI.window.setOpacity(opacity)

export const setAlwaysOnTop = (flag: boolean) =>
  window.electronAPI.window.setAlwaysOnTop(flag)

export const getWindowBounds = () =>
  window.electronAPI.window.getBounds()

export const setClickThrough = (enabled: boolean) =>
  window.electronAPI.window.setClickThrough(enabled)

export const setContentOpacity = (opacity: number) =>
  window.electronAPI.window.setContentOpacity(opacity)

export const setZoom = (zoom: number) =>
  window.electronAPI.window.setZoom(zoom)

// 配置
export const saveConfig = (config: any) =>
  window.electronAPI.config.save(config)

export const loadConfig = () =>
  window.electronAPI.config.load()

// 应用控制
export const hideAll = () =>
  window.electronAPI.app.hideAll()

export const showAll = () =>
  window.electronAPI.app.showAll()

export const isHidden = () =>
  window.electronAPI.app.isHidden()

// 伪装
export const applyCamouflage = (preset: string) =>
  window.electronAPI.camouflage.apply(preset)

// 托盘
export const setTrayVisible = (visible: boolean) =>
  window.electronAPI.tray.setVisible(visible)
