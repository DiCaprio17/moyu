import { Tray, Menu, nativeImage } from 'electron'
import * as path from 'path'
import { WindowManager } from './window-manager'
import { CamouflageManager } from './camouflage-manager'

export class TrayManager {
  private tray: Tray | null = null
  private windowManager: WindowManager
  private camouflageManager: CamouflageManager
  private isVisible: boolean = true

  constructor(windowManager: WindowManager, camouflageManager: CamouflageManager) {
    this.windowManager = windowManager
    this.camouflageManager = camouflageManager
  }

  createTray(): void {
    // 创建可见的蓝色圆形托盘图标（16x16 RGBA）
    const size = 16
    const buffer = Buffer.alloc(size * size * 4)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4
        // 圆形蓝色背景
        const dx = x - 7.5, dy = y - 7.5
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist <= 7) {
          buffer[i] = 66   // R
          buffer[i + 1] = 165 // G
          buffer[i + 2] = 245 // B (蓝色)
          buffer[i + 3] = 255 // A
        } else {
          buffer[i] = 0; buffer[i + 1] = 0; buffer[i + 2] = 0; buffer[i + 3] = 0
        }
      }
    }
    const trayIcon = nativeImage.createFromBuffer(buffer, { width: size, height: size })

    try {
      this.tray = new Tray(trayIcon)
      this.tray.setToolTip('Moyu')
      this.updateContextMenu()

      // 左键单击显示/隐藏窗口
      this.tray.on('click', () => {
        this.windowManager.toggleVisibility()
      })
    } catch (err) {
      console.error('Failed to create tray:', err)
    }
  }

  private updateContextMenu(): void {
    if (!this.tray) return

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示窗口',
        click: () => {
          this.windowManager.showAll()
        },
      },
      {
        label: '隐藏窗口',
        click: () => {
          this.windowManager.hideAll()
        },
      },
      { type: 'separator' },
      {
        label: '设置',
        click: () => {
          // 发送事件到渲染进程打开设置面板
          const win = this.windowManager.getMainWindow()
          if (win) {
            win.show()
            win.webContents.send('app:open-settings')
          }
        },
      },
      { type: 'separator' },
      {
        label: '退出',
        click: () => {
          const { app } = require('electron')
          // 先销毁托盘，再强制退出
          if (this.tray) {
            this.tray.destroy()
            this.tray = null
          }
          app.exit(0)
        },
      },
    ])

    this.tray.setContextMenu(contextMenu)
  }

  setVisible(visible: boolean): void {
    this.isVisible = visible
    if (this.tray) {
      if (visible) {
        this.updateContextMenu()
      } else {
        this.tray.setContextMenu(Menu.buildFromTemplate([]))
      }
    }
  }

  setIcon(iconPath: string | null): void {
    if (!this.tray) return
    if (iconPath) {
      try {
        const icon = nativeImage.createFromPath(iconPath)
        this.tray.setImage(icon)
      } catch (err) {
        console.warn(`[Moyu] Failed to set tray icon: ${iconPath}`, err)
      }
    }
  }

  destroy(): void {
    if (this.tray) {
      this.tray.destroy()
      this.tray = null
    }
  }
}
