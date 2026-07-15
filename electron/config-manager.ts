import { app } from 'electron'
import * as fs from 'fs'
import * as path from 'path'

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

const DEFAULT_CONFIG: AppConfig = {
  version: '1.0',
  general: {
    autoStart: false,
    minimizeToTray: true,
    restoreLastState: true,
  },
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
    autoTransparency: {
      enabled: false,
      leaveDelay: 200,
      enterFadeDuration: 150,
      activeOpacity: 85,
    },
    clickThrough: false,
    scrollAdjust: true,
  },
  font: {
    defaultZoom: 100,
    perSiteZoom: {},
    theme: 'default',
    customCSS: '',
  },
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
  camouflage: {
    preset: 'excel',
    customTitle: '',
    customIconPath: '',
  },
  bookmarks: [],
  tabs: {
    lastSession: [],
  },
}

export class ConfigManager {
  private config: AppConfig
  private configPath: string

  constructor() {
    this.config = { ...DEFAULT_CONFIG }
    this.configPath = path.join(app.getPath('userData'), 'config.json')
  }

  async loadConfig(): Promise<void> {
    try {
      if (fs.existsSync(this.configPath)) {
        const raw = fs.readFileSync(this.configPath, 'utf-8')
        const saved = JSON.parse(raw)
        // 深度合并，保留新增的默认字段
        this.config = this.deepMerge(DEFAULT_CONFIG, saved)
      } else {
        this.config = { ...DEFAULT_CONFIG }
        await this.saveConfig()
      }
    } catch (err) {
      console.error('Failed to load config:', err)
      this.config = { ...DEFAULT_CONFIG }
    }
  }

  async saveConfig(): Promise<void> {
    try {
      const dir = path.dirname(this.configPath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2), 'utf-8')
    } catch (err) {
      console.error('Failed to save config:', err)
    }
  }

  getConfig(): AppConfig {
    return { ...this.config }
  }

  updateConfig(partial: Partial<AppConfig>): void {
    this.config = this.deepMerge(this.config, partial)
  }

  private deepMerge(target: any, source: any): any {
    const result = { ...target }
    for (const key of Object.keys(source)) {
      if (
        source[key] &&
        typeof source[key] === 'object' &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === 'object'
      ) {
        result[key] = this.deepMerge(target[key], source[key])
      } else {
        result[key] = source[key]
      }
    }
    return result
  }
}
