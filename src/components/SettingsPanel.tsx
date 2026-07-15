import { useState, useEffect } from 'react'
import { useAppStore, AppConfig } from '../stores/appStore'
import { saveConfig } from '../utils/ipc'

type SettingsTab = 'general' | 'window' | 'transparency' | 'font' | 'shortcuts' | 'camouflage'

export function SettingsPanel() {
  const config = useAppStore((s) => s.config)
  const setConfig = useAppStore((s) => s.setConfig)
  const setShowSettings = useAppStore((s) => s.setShowSettings)
  const [localConfig, setLocalConfig] = useState<AppConfig | null>(null)
  const [activeTab, setActiveTab] = useState<SettingsTab>('general')

  useEffect(() => {
    if (config) {
      setLocalConfig(JSON.parse(JSON.stringify(config)))
    }
  }, [config])

  if (!localConfig) return null

  const handleSave = async () => {
    if (localConfig) {
      setConfig(localConfig)
      await saveConfig(localConfig)
    }
    setShowSettings(false)
  }

  const handleCancel = () => {
    setLocalConfig(config ? JSON.parse(JSON.stringify(config)) : null)
    setShowSettings(false)
  }

  const handleReset = () => {
    // 重置为默认值 - 简化实现
    const defaultConfig: AppConfig = {
      version: '1.0',
      general: { autoStart: false, minimizeToTray: true, restoreLastState: true },
      window: { preset: 'medium', customWidth: 600, customHeight: 450, lastX: 100, lastY: 100, alwaysOnTop: false, snapCorner: null, targetMonitor: 0 },
      transparency: { windowOpacity: 85, contentOpacity: 100, autoTransparency: { enabled: false, leaveDelay: 200, enterFadeDuration: 150, activeOpacity: 85 }, clickThrough: false, scrollAdjust: true },
      font: { defaultZoom: 100, perSiteZoom: {}, theme: 'default', customCSS: '' },
      shortcuts: { bossKey: 'Alt+`', addressBar: 'Ctrl+L', presetMini: 'Ctrl+1', presetSmall: 'Ctrl+2', presetMedium: 'Ctrl+3', presetLarge: 'Ctrl+4', opacityUp: 'Alt+Up', opacityDown: 'Alt+Down', newTab: 'Ctrl+T', closeTab: 'Ctrl+W' },
      camouflage: { preset: 'excel', customTitle: '', customIconPath: '' },
      bookmarks: [],
      tabs: { lastSession: [] },
    }
    setLocalConfig(defaultConfig)
  }

  const updateLocal = (path: string, value: any) => {
    setLocalConfig((prev) => {
      if (!prev) return prev
      const newConfig = JSON.parse(JSON.stringify(prev))
      const keys = path.split('.')
      let obj = newConfig
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]]
      }
      obj[keys[keys.length - 1]] = value
      return newConfig
    })
  }

  const tabs: { key: SettingsTab; label: string }[] = [
    { key: 'general', label: '常规' },
    { key: 'window', label: '窗口' },
    { key: 'transparency', label: '透明度' },
    { key: 'font', label: '字体' },
    { key: 'shortcuts', label: '快捷键' },
    { key: 'camouflage', label: '伪装' },
  ]

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-auto">
      <div className="glass-panel w-full max-w-[520px] max-h-full flex flex-col shadow-2xl min-h-0">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
          <h2 className="text-sm font-medium">设置</h2>
          <button
            onClick={handleCancel}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 text-xs text-white/50"
          >
            ✕
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* 侧边栏 */}
          <div className="w-20 flex-shrink-0 border-r border-white/10 py-2 overflow-y-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                  activeTab === tab.key
                    ? 'bg-moyu-accent/20 text-moyu-accent'
                    : 'text-white/60 hover:bg-white/5 hover:text-white/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 设置内容 */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'general' && (
              <div className="space-y-4">
                <CheckboxItem
                  label="开机自启动"
                  checked={localConfig.general.autoStart}
                  onChange={(v) => updateLocal('general.autoStart', v)}
                />
                <CheckboxItem
                  label="关闭时最小化到托盘"
                  checked={localConfig.general.minimizeToTray}
                  onChange={(v) => updateLocal('general.minimizeToTray', v)}
                />
                <CheckboxItem
                  label="启动时恢复上次状态"
                  checked={localConfig.general.restoreLastState}
                  onChange={(v) => updateLocal('general.restoreLastState', v)}
                />
              </div>
            )}

            {activeTab === 'window' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-white/60 mb-1 block">自定义宽度 (px)</label>
                  <input
                    type="number"
                    value={localConfig.window.customWidth}
                    onChange={(e) => updateLocal('window.customWidth', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">自定义高度 (px)</label>
                  <input
                    type="number"
                    value={localConfig.window.customHeight}
                    onChange={(e) => updateLocal('window.customHeight', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <CheckboxItem
                  label="默认窗口置顶"
                  checked={localConfig.window.alwaysOnTop}
                  onChange={(v) => updateLocal('window.alwaysOnTop', v)}
                />
              </div>
            )}

            {activeTab === 'transparency' && (
              <div className="space-y-4">
                <CheckboxItem
                  label="启用鼠标感应透明度"
                  checked={localConfig.transparency.autoTransparency.enabled}
                  onChange={(v) => updateLocal('transparency.autoTransparency.enabled', v)}
                />
                <div>
                  <label className="text-xs text-white/60 mb-1 block">离开延迟 (ms)</label>
                  <input
                    type="number"
                    value={localConfig.transparency.autoTransparency.leaveDelay}
                    onChange={(e) => updateLocal('transparency.autoTransparency.leaveDelay', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">进入渐变时长 (ms)</label>
                  <input
                    type="number"
                    value={localConfig.transparency.autoTransparency.enterFadeDuration}
                    onChange={(e) => updateLocal('transparency.autoTransparency.enterFadeDuration', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <CheckboxItem
                  label="全透明时鼠标点击穿透"
                  checked={localConfig.transparency.clickThrough}
                  onChange={(v) => updateLocal('transparency.clickThrough', v)}
                />
                <CheckboxItem
                  label="鼠标滚轮调节透明度"
                  checked={localConfig.transparency.scrollAdjust}
                  onChange={(v) => updateLocal('transparency.scrollAdjust', v)}
                />
              </div>
            )}

            {activeTab === 'font' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-white/60 mb-1 block">默认缩放比例 (%)</label>
                  <input
                    type="number"
                    value={localConfig.font.defaultZoom}
                    onChange={(e) => updateLocal('font.defaultZoom', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">阅读主题</label>
                  <select
                    value={localConfig.font.theme}
                    onChange={(e) => updateLocal('font.theme', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  >
                    <option value="default">默认</option>
                    <option value="green">护眼绿</option>
                    <option value="dark">暗黑</option>
                    <option value="parchment">羊皮纸</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">自定义 CSS</label>
                  <textarea
                    value={localConfig.font.customCSS}
                    onChange={(e) => updateLocal('font.customCSS', e.target.value)}
                    rows={4}
                    placeholder="输入自定义 CSS 样式..."
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-moyu-text outline-none focus:border-moyu-accent/50 resize-none font-mono"
                  />
                </div>
              </div>
            )}

            {activeTab === 'shortcuts' && (
              <div className="space-y-3">
                {Object.entries(localConfig.shortcuts).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-xs text-white/60">{formatShortcutName(key)}</span>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => updateLocal(`shortcuts.${key}`, e.target.value)}
                      className="w-32 bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-moyu-text outline-none focus:border-moyu-accent/50 text-center font-mono"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'camouflage' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-white/60 mb-1 block">伪装预设</label>
                  <select
                    value={localConfig.camouflage.preset}
                    onChange={(e) => updateLocal('camouflage.preset', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  >
                    <option value="excel">Microsoft Excel</option>
                    <option value="vscode">Visual Studio Code</option>
                    <option value="outlook">Outlook</option>
                    <option value="notepadpp">Notepad++</option>
                    <option value="custom">自定义</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">自定义标题</label>
                  <input
                    type="text"
                    value={localConfig.camouflage.customTitle}
                    onChange={(e) => updateLocal('camouflage.customTitle', e.target.value)}
                    placeholder="输入自定义窗口标题..."
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">自定义图标路径</label>
                  <input
                    type="text"
                    value={localConfig.camouflage.customIconPath}
                    onChange={(e) => updateLocal('camouflage.customIconPath', e.target.value)}
                    placeholder="选择图标文件路径 (.ico)..."
                    className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text outline-none focus:border-moyu-accent/50"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 flex-shrink-0">
          <button onClick={handleReset} className="btn btn-danger text-xs">
            重置默认
          </button>
          <div className="flex gap-2">
            <button onClick={handleCancel} className="btn btn-secondary text-xs">
              取消
            </button>
            <button onClick={handleSave} className="btn btn-primary text-xs">
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// 复选框组件
function CheckboxItem({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-moyu-accent"
      />
      <span className="text-xs text-moyu-text">{label}</span>
    </label>
  )
}

// 快捷键名称格式化
function formatShortcutName(key: string): string {
  const names: Record<string, string> = {
    bossKey: '老板键',
    addressBar: '地址栏',
    presetMini: '迷你窗口',
    presetSmall: '小窗口',
    presetMedium: '中窗口',
    presetLarge: '大窗口',
    opacityUp: '透明度增加',
    opacityDown: '透明度减少',
    newTab: '新建标签',
    closeTab: '关闭标签',
  }
  return names[key] || key
}
