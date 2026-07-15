import { BrowserWindow } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

interface CamouflagePreset {
  title: string
  icon: string | null
}

const PRESETS: Record<string, CamouflagePreset> = {
  excel: {
    title: 'Microsoft Excel - Book1.xlsx',
    icon: 'excel.ico',
  },
  vscode: {
    title: 'main.py - Project - Visual Studio Code',
    icon: 'vscode.ico',
  },
  outlook: {
    title: 'Inbox - user@company.com - Outlook',
    icon: 'outlook.ico',
  },
  notepadpp: {
    title: 'new 1 - Notepad++',
    icon: 'notepadpp.ico',
  },
}

export class CamouflageManager {
  private currentPreset: string = 'excel'

  apply(preset: string, window: BrowserWindow | null): void {
    if (!window) return

    this.currentPreset = preset

    if (preset === 'custom') {
      // 自定义预设由外部传入标题和图标
      return
    }

    const config = PRESETS[preset]
    if (!config) return

    // 设置窗口标题
    window.setTitle(config.title)

    // 设置窗口图标（如果图标文件存在）
    if (config.icon) {
      const iconPath = path.join(__dirname, '../resources/icons', config.icon)
      if (fs.existsSync(iconPath)) {
        try {
          window.setIcon(iconPath)
        } catch (err) {
          console.warn(`[Moyu] Failed to set icon: ${iconPath}`, err)
        }
      } else {
        console.log(`[Moyu] Icon file not found, skipping: ${config.icon}`)
      }
    }
  }

  applyCustom(title: string, iconPath: string | null, window: BrowserWindow | null): void {
    if (!window) return

    this.currentPreset = 'custom'

    if (title) {
      window.setTitle(title)
    }

    if (iconPath) {
      try {
        window.setIcon(iconPath)
      } catch (err) {
        console.warn(`Failed to set custom icon: ${iconPath}`, err)
      }
    }
  }

  getCurrentPreset(): string {
    return this.currentPreset
  }

  static getPresets(): Record<string, CamouflagePreset> {
    return { ...PRESETS }
  }

  getIconPath(preset: string): string | null {
    if (preset === 'custom') return null
    const config = PRESETS[preset]
    if (!config || !config.icon) return null
    const iconPath = path.join(__dirname, '../resources/icons', config.icon)
    return fs.existsSync(iconPath) ? iconPath : null
  }
}
