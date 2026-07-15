import { globalShortcut } from 'electron'
import { AppConfig } from './config-manager'
import { WindowManager } from './window-manager'
import { TrayManager } from './tray-manager'

// 预设窗口大小映射
const PRESET_MAP: Record<string, string> = {
  presetMini: 'mini',
  presetSmall: 'small',
  presetMedium: 'medium',
  presetLarge: 'large',
}

export class ShortcutManager {
  private config: AppConfig
  private windowManager: WindowManager
  private trayManager: TrayManager
  private registeredShortcuts: string[] = []

  constructor(config: AppConfig, windowManager: WindowManager, trayManager: TrayManager) {
    this.config = config
    this.windowManager = windowManager
    this.trayManager = trayManager
  }

  registerAll(): void {
    const { shortcuts } = this.config

    // Boss Key - 隐藏/恢复
    this.register(shortcuts.bossKey, () => {
      this.windowManager.toggleVisibility()
      if (this.windowManager.isHidden()) {
        this.trayManager.setVisible(false)
      } else {
        this.trayManager.setVisible(true)
      }
    })

    // 窗口尺寸预设
    for (const [key, preset] of Object.entries(PRESET_MAP)) {
      const shortcut = (shortcuts as any)[key]
      if (shortcut) {
        this.register(shortcut, () => {
          this.windowManager.setWindowSizePreset(preset)
        })
      }
    }

    // 透明度增减
    this.register(shortcuts.opacityUp, () => {
      const current = this.config.transparency.windowOpacity
      const newOpacity = Math.min(100, current + 5)
      this.windowManager.setWindowOpacity(newOpacity)
      this.config.transparency.windowOpacity = newOpacity
    })

    this.register(shortcuts.opacityDown, () => {
      const current = this.config.transparency.windowOpacity
      const newOpacity = Math.max(0, current - 5)
      this.windowManager.setWindowOpacity(newOpacity)
      this.config.transparency.windowOpacity = newOpacity
    })

    // 地址栏快捷键（Ctrl+L）- 通过主进程触发，确保webview有焦点时也能生效
    this.register(shortcuts.addressBar, () => {
      const win = this.windowManager.getMainWindow()
      if (win) {
        win.webContents.send('app:open-address-bar')
      }
    })

    // 标签页快捷键也通过 renderer 进程处理
  }

  private register(accelerator: string, callback: () => void): void {
    try {
      // 转换快捷键格式（配置中使用 ` 但 Electron 需要 `）
      const normalized = this.normalizeAccelerator(accelerator)
      
      if (globalShortcut.isRegistered(normalized)) {
        globalShortcut.unregister(normalized)
      }

      const success = globalShortcut.register(normalized, callback)
      if (success) {
        this.registeredShortcuts.push(normalized)
      } else {
        console.warn(`Failed to register shortcut: ${accelerator} (normalized: ${normalized})`)
      }
    } catch (err) {
      console.error(`Error registering shortcut: ${accelerator}`, err)
    }
  }

  unregisterAll(): void {
    for (const shortcut of this.registeredShortcuts) {
      try {
        globalShortcut.unregister(shortcut)
      } catch (err) {
        console.error(`Error unregistering shortcut: ${shortcut}`, err)
      }
    }
    this.registeredShortcuts = []
  }

  private normalizeAccelerator(shortcut: string): string {
    // 将配置格式转换为 Electron accelerator 格式
    return shortcut
      .replace(/Ctrl/gi, 'CommandOrControl')
      .replace(/Alt/gi, 'Alt')
      .replace(/Shift/gi, 'Shift')
      .replace(/Up/gi, 'Up')
      .replace(/Down/gi, 'Down')
      .replace(/Left/gi, 'Left')
      .replace(/Right/gi, 'Right')
  }
}
