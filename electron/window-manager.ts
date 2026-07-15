import { BrowserWindow, screen } from 'electron'
import * as path from 'path'
import { AppConfig, ConfigManager } from './config-manager'
import { CamouflageManager } from './camouflage-manager'

// 窗口尺寸预设
const SIZE_PRESETS: Record<string, { width: number; height: number }> = {
  mini: { width: 300, height: 200 },
  small: { width: 400, height: 300 },
  medium: { width: 600, height: 450 },
  large: { width: 800, height: 600 },
}

export class WindowManager {
  private mainWindow: BrowserWindow | null = null
  private configManager: ConfigManager
  private camouflageManager: CamouflageManager
  private isHiddenState: boolean = false
  private mouseLeaveTimer: NodeJS.Timeout | null = null
  private isMouseInside: boolean = false
  private dragInterval: NodeJS.Timeout | null = null
  private mouseDetectionInterval: NodeJS.Timeout | null = null

  constructor(configManager: ConfigManager, camouflageManager: CamouflageManager) {
    this.configManager = configManager
    this.camouflageManager = camouflageManager
  }

  private get config(): AppConfig {
    return this.configManager.getConfig()
  }

  async createMainWindow(): Promise<BrowserWindow> {
    const { window: winConfig, transparency, camouflage } = this.config

    // 计算窗口尺寸
    const preset = SIZE_PRESETS[winConfig.preset] || SIZE_PRESETS.medium
    const width = winConfig.preset === 'custom' ? winConfig.customWidth : preset.width
    const height = winConfig.preset === 'custom' ? winConfig.customHeight : preset.height

    console.log(`[Moyu] Creating window: ${width}x${height} at (${winConfig.lastX}, ${winConfig.lastY})`)

    this.mainWindow = new BrowserWindow({
      width,
      height,
      x: winConfig.lastX,
      y: winConfig.lastY,
      show: true,
      transparent: false,
      frame: false,
      resizable: true,
      movable: true,
      alwaysOnTop: winConfig.alwaysOnTop,
      skipTaskbar: false,
      opacity: transparency.windowOpacity / 100,
      hasShadow: false,
      backgroundColor: '#1E1E1E',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        webviewTag: true,
        sandbox: false,
      },
    })

    // 应用伪装（跳过不存在的图标文件）
    this.camouflageManager.apply(camouflage.preset, this.mainWindow)

    // 监听页面加载事件
    this.mainWindow.webContents.on('did-finish-load', () => {
      console.log('[Moyu] Page did-finish-load')
    })

    this.mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.error(`[Moyu] Page did-fail-load: ${errorCode} ${errorDescription}`)
    })

    // 处理证书错误（允许所有证书）
    this.mainWindow.webContents.on('certificate-error', (event, _webContents, _url, _error, _certificate, callback) => {
      event.preventDefault()
      ;(callback as unknown as (trust: boolean) => void)(true)
      console.log(`[Moyu] Certificate error bypassed`)
    })

    // 加载页面
    try {
      if (process.env.VITE_DEV_SERVER_URL) {
        const url = process.env.VITE_DEV_SERVER_URL
        console.log('[Moyu] Loading dev URL:', url)
        await this.mainWindow.loadURL(url)
      } else {
        const filePath = path.join(__dirname, '../dist/index.html')
        console.log('[Moyu] Loading file:', filePath)
        await this.mainWindow.loadFile(filePath)
      }
      console.log('[Moyu] Page loaded successfully')
    } catch (err) {
      console.error('[Moyu] Failed to load page:', err)
    }

    // 在页面加载前注入拖拽 CSS（确保 -webkit-app-region 立即生效）
    this.mainWindow.webContents.on('dom-ready', () => {
      this.mainWindow?.webContents.insertCSS(`
        .drag-region { -webkit-app-region: drag !important; }
        .no-drag { -webkit-app-region: no-drag !important; }
      `).catch(() => {})
    })

    // 确保窗口可见并获取焦点
    this.mainWindow.show()
    this.mainWindow.focus()
    const bounds = this.mainWindow.getBounds()
    console.log(`[Moyu] Window shown. bounds=${JSON.stringify(bounds)} opacity=${this.mainWindow.getOpacity()} visible=${this.mainWindow.isVisible()}`)

    // 开发模式下可按 F12 打开 DevTools（不自动打开）
    if (process.env.VITE_DEV_SERVER_URL) {
      this.mainWindow.webContents.on('before-input-event', (event, input) => {
        if (input.key === 'F12') {
          this.mainWindow?.webContents.toggleDevTools()
        }
      })
    }

    // 鼠标感应 - 使用定时器检测鼠标是否在窗口内
    if (this.config.transparency.autoTransparency.enabled) {
      this.mouseDetectionInterval = setInterval(() => {
        if (!this.mainWindow || !this.config.transparency.autoTransparency.enabled) return
        
        const winBounds = this.mainWindow.getBounds()
        const mousePos = screen.getCursorScreenPoint()
        
        const isInside = 
          mousePos.x >= winBounds.x &&
          mousePos.x <= winBounds.x + winBounds.width &&
          mousePos.y >= winBounds.y &&
          mousePos.y <= winBounds.y + winBounds.height
        
        if (isInside && !this.isMouseInside) {
          this.onMouseEnter()
        } else if (!isInside && this.isMouseInside) {
          this.onMouseLeave()
        }
      }, 50)
    }

    // 窗口关闭时保存位置
    this.mainWindow.on('moved', () => {
      this.saveWindowPosition()
    })

    this.mainWindow.on('closed', () => {
      if (this.mouseDetectionInterval) {
        clearInterval(this.mouseDetectionInterval)
        this.mouseDetectionInterval = null
      }
      this.mainWindow = null
    })

    return this.mainWindow
  }

  onMouseEnter(): void {
    this.isMouseInside = true
    if (this.mouseLeaveTimer) {
      clearTimeout(this.mouseLeaveTimer)
      this.mouseLeaveTimer = null
    }
    if (this.config.transparency.autoTransparency.enabled && !this.isHiddenState && this.mainWindow) {
      const opacity = this.config.transparency.windowOpacity / 100
      this.mainWindow.setOpacity(opacity)
      console.log(`[Moyu] Mouse enter, opacity set to ${opacity}`)
    }
  }

  onMouseLeave(): void {
    this.isMouseInside = false
    if (this.config.transparency.autoTransparency.enabled && !this.isHiddenState) {
      const delay = this.config.transparency.autoTransparency.leaveDelay
      this.mouseLeaveTimer = setTimeout(() => {
        if (!this.isMouseInside && this.mainWindow) {
          this.mainWindow.setOpacity(0.01)
          console.log('[Moyu] Mouse leave, opacity set to 0.01')
        }
      }, delay)
    }
  }

  // 重新设置鼠标感应（当配置变化时调用）
  refreshMouseDetection(): void {
    console.log('[Moyu] Mouse detection refreshed')
    
    if (this.mouseDetectionInterval) {
      clearInterval(this.mouseDetectionInterval)
      this.mouseDetectionInterval = null
    }
    
    if (this.config.transparency.autoTransparency.enabled && this.mainWindow) {
      const winBounds = this.mainWindow.getBounds()
      const mousePos = screen.getCursorScreenPoint()
      const isInside = 
        mousePos.x >= winBounds.x &&
        mousePos.x <= winBounds.x + winBounds.width &&
        mousePos.y >= winBounds.y &&
        mousePos.y <= winBounds.y + winBounds.height
      
      if (isInside) {
        this.onMouseEnter()
      } else {
        this.onMouseLeave()
      }
      
      this.mouseDetectionInterval = setInterval(() => {
        if (!this.mainWindow || !this.config.transparency.autoTransparency.enabled) return
        
        const winBounds = this.mainWindow.getBounds()
        const mousePos = screen.getCursorScreenPoint()
        
        const isInside = 
          mousePos.x >= winBounds.x &&
          mousePos.x <= winBounds.x + winBounds.width &&
          mousePos.y >= winBounds.y &&
          mousePos.y <= winBounds.y + winBounds.height
        
        if (isInside && !this.isMouseInside) {
          this.onMouseEnter()
        } else if (!isInside && this.isMouseInside) {
          this.onMouseLeave()
        }
      }, 50)
    } else if (this.mainWindow) {
      const opacity = this.config.transparency.windowOpacity / 100
      this.mainWindow.setOpacity(opacity)
      console.log(`[Moyu] Auto-transparency disabled, opacity set to ${opacity}`)
    }
  }

  private saveWindowPosition(): void {
    if (!this.mainWindow) return
    const bounds = this.mainWindow.getBounds()
    this.config.window.lastX = bounds.x
    this.config.window.lastY = bounds.y
  }

  getMainWindow(): BrowserWindow | null {
    return this.mainWindow
  }

  startDrag(): void {
    if (!this.mainWindow) return

    const { globalShortcut } = require('electron')
    const startPos = this.mainWindow.getPosition()
    const startMousePos = screen.getCursorScreenPoint()
    const startX = startMousePos.x
    const startY = startMousePos.y
    const startWinX = startPos[0]
    const startWinY = startPos[1]

    const onMouseMove = () => {
      const mousePos = screen.getCursorScreenPoint()
      const dx = mousePos.x - startX
      const dy = mousePos.y - startY
      this.mainWindow?.setPosition(startWinX + dx, startWinY + dy, true)
    }

    this.dragInterval = setInterval(onMouseMove, 16)

    const stopDrag = () => {
      this.stopDrag()
    }

    globalShortcut.register('Escape', stopDrag)

    this.mainWindow.once('blur', stopDrag)
    this.mainWindow.once('close', stopDrag)
  }

  stopDrag(): void {
    if (this.dragInterval) {
      clearInterval(this.dragInterval)
      this.dragInterval = null
    }
    const { globalShortcut } = require('electron')
    globalShortcut.unregister('Escape')
  }

  setWindowPosition(x: number, y: number): void {
    if (this.mainWindow) {
      this.mainWindow.setPosition(x, y)
    }
  }

  minimizeWindow(): void {
    if (this.mainWindow) {
      this.mainWindow.minimize()
    }
  }

  toggleMaximize(): void {
    if (this.mainWindow) {
      if (this.mainWindow.isMaximized()) {
        this.mainWindow.unmaximize()
      } else {
        this.mainWindow.maximize()
      }
    }
  }

  isMaximized(): boolean {
    return this.mainWindow?.isMaximized() ?? false
  }

  goBack(): void {
    if (this.mainWindow) {
      this.mainWindow.webContents.goBack()
    }
  }

  goForward(): void {
    if (this.mainWindow) {
      this.mainWindow.webContents.goForward()
    }
  }

  reload(): void {
    if (this.mainWindow) {
      this.mainWindow.webContents.reload()
    }
  }

  setWindowSize(width: number, height: number): void {
    if (this.mainWindow) {
      this.mainWindow.setSize(width, height)
    }
  }

  setWindowSizePreset(preset: string): void {
    const size = SIZE_PRESETS[preset]
    if (size && this.mainWindow) {
      this.mainWindow.setSize(size.width, size.height)
      this.config.window.preset = preset
    }
  }

  // 背景透明度 - 整个窗口的透明程度（让桌面透出）
  setWindowOpacity(opacity: number): void {
    if (this.mainWindow) {
      const val = Math.max(0.01, opacity / 100)
      this.mainWindow.setOpacity(val)
      this.config.transparency.windowOpacity = opacity
    }
  }

  // 内容透明度 - 网页背景的透明程度（文字内容保持不透明）
  setContentOpacity(opacity: number): void {
    if (this.mainWindow) {
      const bgOpacity = Math.max(0, Math.min(1, opacity / 100))
      // 使用 rgba 背景色实现背景透明，文字保持不透明
      this.mainWindow.webContents.executeJavaScript(`
        (function() {
          var webviews = document.querySelectorAll('webview');
          webviews.forEach(function(wv) {
            try {
              wv.executeJavaScript(
                "(function() { " +
                "var s = document.getElementById('__moyu_content_opacity'); " +
                "if (!s) { s = document.createElement('style'); s.id = '__moyu_content_opacity'; document.head.appendChild(s); } " +
                "s.textContent = 'html, body { background-color: rgba(255, 255, 255, ${bgOpacity}) !important; background-image: none !important; mix-blend-mode: normal !important; }'; " +
                "})()"
              ).catch(function(){});
            } catch(e) {}
          });
        })()
      `).catch(() => {})
      this.config.transparency.contentOpacity = opacity
    }
  }

  setAlwaysOnTop(flag: boolean): void {
    if (this.mainWindow) {
      // 使用 'screen-saver' 级别确保置顶生效
      this.mainWindow.setAlwaysOnTop(flag, 'screen-saver')
      this.config.window.alwaysOnTop = flag
      console.log(`[Moyu] setAlwaysOnTop: ${flag}, result: ${this.mainWindow.isAlwaysOnTop()}`)
    }
  }

  setClickThrough(enabled: boolean): void {
    if (this.mainWindow) {
      if (enabled) {
        this.mainWindow.setIgnoreMouseEvents(true, { forward: true })
      } else {
        this.mainWindow.setIgnoreMouseEvents(false)
      }
      this.config.transparency.clickThrough = enabled
    }
  }

  setZoomFactor(zoom: number): void {
    if (this.mainWindow) {
      this.mainWindow.webContents.setZoomFactor(zoom / 100)
      this.config.font.defaultZoom = zoom
    }
  }

  getWindowBounds(): { x: number; y: number; width: number; height: number } | null {
    if (this.mainWindow) {
      return this.mainWindow.getBounds()
    }
    return null
  }

  hideAll(): void {
    if (this.mainWindow) {
      this.mainWindow.hide()
      this.isHiddenState = true
    }
  }

  showAll(): void {
    if (this.mainWindow) {
      this.mainWindow.show()
      this.isHiddenState = false
      const val = Math.max(0.05, this.config.transparency.windowOpacity / 100)
      this.mainWindow.setOpacity(val)
    }
  }

  isHidden(): boolean {
    return this.isHiddenState
  }

  toggleVisibility(): void {
    if (!this.mainWindow) return
    // 综合判断：isHiddenState 或者窗口不可见时，都视为隐藏状态
    const isVisible = !this.isHiddenState && this.mainWindow.isVisible()
    if (isVisible) {
      this.hideAll()
    } else {
      this.showAll()
    }
  }

  toggleAlwaysOnTop(): void {
    if (this.mainWindow) {
      const current = this.mainWindow.isAlwaysOnTop()
      this.setAlwaysOnTop(!current)
    }
  }
}
