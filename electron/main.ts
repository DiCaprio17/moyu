import { app, BrowserWindow } from 'electron'
import path from 'path'
import { WindowManager } from './window-manager'
import { TrayManager } from './tray-manager'
import { ShortcutManager } from './shortcut-manager'
import { ConfigManager } from './config-manager'
import { CamouflageManager } from './camouflage-manager'

// 禁用 GPU 加速（解决透明窗口闪烁问题）
app.disableHardwareAcceleration()

// 禁用 SSL 安全警告
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true'

let windowManager: WindowManager
let trayManager: TrayManager
let shortcutManager: ShortcutManager
let configManager: ConfigManager
let camouflageManager: CamouflageManager

// 单实例锁
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    // 第二个实例启动时，聚焦已有窗口
    windowManager?.showAll()
  })

  app.whenReady().then(async () => {
    console.log('[Moyu] App ready, initializing...')
    try {
      // 初始化配置管理
      configManager = new ConfigManager()
      await configManager.loadConfig()
      const config = configManager.getConfig()
      console.log('[Moyu] Config loaded')

      // 初始化伪装管理
      camouflageManager = new CamouflageManager()

      // 初始化窗口管理
      windowManager = new WindowManager(configManager, camouflageManager)
      await windowManager.createMainWindow()
      console.log('[Moyu] Main window created')

      // 初始化系统托盘
      trayManager = new TrayManager(windowManager, camouflageManager)
      trayManager.createTray()
      console.log('[Moyu] Tray created')

      // 初始化快捷键管理
      shortcutManager = new ShortcutManager(config, windowManager, trayManager)
      shortcutManager.registerAll()
      console.log('[Moyu] Shortcuts registered')

      // 设置 IPC 通信
      setupIPC(configManager, windowManager, trayManager, shortcutManager, camouflageManager)
      console.log('[Moyu] IPC setup complete. App is running!')
    } catch (err) {
      console.error('[Moyu] Initialization error:', err)
    }
  })

  app.on('window-all-closed', () => {
    // 窗口关闭时，清理托盘并退出
    console.log('[Moyu] All windows closed, cleaning up...')
    trayManager?.destroy()
    shortcutManager?.unregisterAll()
    configManager?.saveConfig()
    app.exit(0)
  })

  app.on('before-quit', () => {
    trayManager?.destroy()
    shortcutManager?.unregisterAll()
    configManager?.saveConfig()
  })
}

function setupIPC(
  configManager: ConfigManager,
  windowManager: WindowManager,
  trayManager: TrayManager,
  shortcutManager: ShortcutManager,
  camouflageManager: CamouflageManager
) {
  const { ipcMain } = require('electron')

  // 窗口尺寸
  ipcMain.handle('window:set-size', (_event: any, { width, height }: { width: number; height: number }) => {
    windowManager.setWindowSize(width, height)
  })

  // 窗口透明度
  ipcMain.handle('window:set-opacity', (_event: any, { opacity }: { opacity: number }) => {
    windowManager.setWindowOpacity(opacity)
  })

  // 窗口置顶
  ipcMain.handle('window:set-always-on-top', (_event: any, { flag }: { flag: boolean }) => {
    windowManager.setAlwaysOnTop(flag)
  })

  // 获取窗口位置和尺寸
  ipcMain.handle('window:get-bounds', () => {
    return windowManager.getWindowBounds()
  })

  // 最小化窗口
  ipcMain.handle('window:minimize', () => {
    windowManager.minimizeWindow()
  })

  // 开始拖拽窗口
  ipcMain.handle('window:start-drag', () => {
    windowManager.startDrag()
  })

  // 停止拖拽窗口
  ipcMain.handle('window:stop-drag', () => {
    windowManager.stopDrag()
  })

  // 设置窗口位置
  ipcMain.handle('window:set-position', (_event: any, { x, y }: { x: number; y: number }) => {
    windowManager.setWindowPosition(x, y)
  })

  // 切换最大化
  ipcMain.handle('window:toggle-maximize', () => {
    windowManager.toggleMaximize()
  })

  // 获取窗口是否最大化
  ipcMain.handle('window:is-maximized', () => {
    return windowManager.isMaximized()
  })

  // 页面导航
  ipcMain.handle('window:go-back', () => {
    windowManager.goBack()
  })

  ipcMain.handle('window:go-forward', () => {
    windowManager.goForward()
  })

  ipcMain.handle('window:reload', () => {
    windowManager.reload()
  })

  // 保存配置
  ipcMain.handle('config:save', (_event: any, config: any) => {
    configManager.updateConfig(config)
    configManager.saveConfig()
    // 重新注册快捷键
    shortcutManager.unregisterAll()
    shortcutManager.registerAll()
    // 刷新鼠标感应配置
    windowManager.refreshMouseDetection()
  })

  // 加载配置
  ipcMain.handle('config:load', () => {
    return configManager.getConfig()
  })

  // 控制托盘图标显隐
  ipcMain.handle('tray:set-visible', (_event: any, { visible }: { visible: boolean }) => {
    trayManager.setVisible(visible)
  })

  // 应用伪装预设
  ipcMain.handle('camouflage:apply', (_event: any, { preset }: { preset: string }) => {
    camouflageManager.apply(preset, windowManager.getMainWindow())
    const iconPath = camouflageManager.getIconPath(preset)
    trayManager?.setIcon(iconPath)
  })

  // Boss Key - 隐藏所有
  ipcMain.handle('app:hide-all', () => {
    windowManager.hideAll()
    trayManager.setVisible(false)
  })

  // Boss Key - 恢复所有
  ipcMain.handle('app:show-all', () => {
    windowManager.showAll()
    trayManager.setVisible(true)
  })

  // 获取当前是否隐藏
  ipcMain.handle('app:is-hidden', () => {
    return windowManager.isHidden()
  })

  // 设置鼠标穿透
  ipcMain.handle('window:set-click-through', (_event: any, { enabled }: { enabled: boolean }) => {
    windowManager.setClickThrough(enabled)
  })

  // 内容透明度（通过注入CSS）
  ipcMain.handle('window:set-content-opacity', (_event: any, { opacity }: { opacity: number }) => {
    windowManager.setContentOpacity(opacity)
  })

  // 鼠标进入窗口
  ipcMain.handle('mouse:enter', () => {
    windowManager.onMouseEnter()
  })

  // 鼠标离开窗口
  ipcMain.handle('mouse:leave', () => {
    windowManager.onMouseLeave()
  })

  // 字体缩放
  ipcMain.handle('window:set-zoom', (_event: any, { zoom }: { zoom: number }) => {
    windowManager.setZoomFactor(zoom)
  })
}
