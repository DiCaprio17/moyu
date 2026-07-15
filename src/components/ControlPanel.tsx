import { useAppStore } from '../stores/appStore'
import { useTransparency } from '../hooks/useTransparency'
import { useWindowSize } from '../hooks/useWindowSize'
import * as ipc from '../utils/ipc'

export function ControlPanel() {
  const toggleControlPanel = useAppStore((s) => s.toggleControlPanel)
  const setShowSettings = useAppStore((s) => s.setShowSettings)
  const isAlwaysOnTop = useAppStore((s) => s.isAlwaysOnTop)
  const setAlwaysOnTop = useAppStore((s) => s.setAlwaysOnTop)
  const zoom = useAppStore((s) => s.zoom)
  const setZoomStore = useAppStore((s) => s.setZoom)
  const config = useAppStore((s) => s.config)
  const setConfig = useAppStore((s) => s.setConfig)

  const {
    windowOpacity,
    contentOpacity,
    setWindowOpacity,
    setContentOpacity,
  } = useTransparency()

  const { setPreset, setCustom } = useWindowSize()

  const presets = [
    { name: '迷你', key: 'mini' },
    { name: '小', key: 'small' },
    { name: '中', key: 'medium' },
    { name: '大', key: 'large' },
  ]

  const camouflagePresets = [
    { name: 'Excel', key: 'excel' },
    { name: 'VS Code', key: 'vscode' },
    { name: 'Outlook', key: 'outlook' },
    { name: 'Notepad++', key: 'notepadpp' },
  ]

  const handleZoomChange = (value: number) => {
    setZoomStore(value)
    ipc.setZoom(value)
  }

  const handleAlwaysOnTopToggle = () => {
    const newValue = !isAlwaysOnTop
    setAlwaysOnTop(newValue)
    ipc.setAlwaysOnTop(newValue)
  }

  const handleCamouflageChange = (preset: string) => {
    ipc.applyCamouflage(preset)
    if (config) {
      const newConfig = { ...config, camouflage: { ...config.camouflage, preset } }
      setConfig(newConfig)
      ipc.saveConfig(newConfig)
    }
  }

  return (
    <>
      {/* 背景蒙层 - 点击关闭 */}
      <div
        className="fixed inset-0 z-40"
        onMouseDown={toggleControlPanel}
      />
      <div className="absolute top-10 right-2 z-50 glass-panel w-72 p-4 shadow-xl">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-moyu-text">控制面板</h2>
        <button
          onClick={toggleControlPanel}
          className="w-5 h-5 flex items-center justify-center rounded hover:bg-white/10 text-xs text-white/50"
        >
          ✕
        </button>
      </div>

      {/* 窗口大小 */}
      <div className="mb-4">
        <label className="text-xs text-white/60 mb-1.5 block">窗口大小</label>
        <div className="flex gap-1">
          {presets.map((p) => (
            <button
              key={p.key}
              onClick={() => setPreset(p.key)}
              className={`flex-1 text-xs py-1 rounded transition-colors ${
                config?.window.preset === p.key
                  ? 'bg-moyu-accent text-black'
                  : 'bg-white/5 text-moyu-text hover:bg-moyu-hover'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* 背景透明度 */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-white/60">背景透明度</label>
          <span className="text-xs text-moyu-accent">{windowOpacity}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={windowOpacity}
          onChange={(e) => setWindowOpacity(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* 内容透明度 */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-white/60">内容透明度</label>
          <span className="text-xs text-moyu-accent">{contentOpacity}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={contentOpacity}
          onChange={(e) => setContentOpacity(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* 字体缩放 */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-white/60">字体缩放</label>
          <span className="text-xs text-moyu-accent">{zoom}%</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleZoomChange(Math.max(50, zoom - 10))}
            className="btn btn-secondary text-xs px-2 py-0.5"
          >
            -
          </button>
          <input
            type="range"
            min="50"
            max="300"
            step="10"
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            className="flex-1"
          />
          <button
            onClick={() => handleZoomChange(Math.min(300, zoom + 10))}
            className="btn btn-secondary text-xs px-2 py-0.5"
          >
            +
          </button>
        </div>
      </div>

      {/* 开关选项 */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/60">鼠标感应透明</span>
          <ToggleSwitch
            checked={config?.transparency.autoTransparency.enabled ?? true}
            onChange={() => {
              if (!config) return
              const newConfig = { ...config, transparency: { ...config.transparency, autoTransparency: { ...config.transparency.autoTransparency, enabled: !config.transparency.autoTransparency.enabled } } }
              setConfig(newConfig)
              ipc.saveConfig(newConfig)
            }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/60">窗口置顶</span>
          <ToggleSwitch
            checked={isAlwaysOnTop}
            onChange={handleAlwaysOnTopToggle}
          />
        </div>
      </div>

      {/* 伪装模式 */}
      <div className="mb-4">
        <label className="text-xs text-white/60 mb-1.5 block">伪装模式</label>
        <div className="flex gap-1 flex-wrap">
          {camouflagePresets.map((p) => (
            <button
              key={p.key}
              onClick={() => handleCamouflageChange(p.key)}
              className={`text-xs px-2 py-1 rounded transition-colors ${
                config?.camouflage.preset === p.key
                  ? 'bg-moyu-accent text-black'
                  : 'bg-white/5 text-moyu-text hover:bg-moyu-hover'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* 底部操作 */}
      <div className="border-t border-white/10 pt-3 flex items-center justify-between">
        <button
          onClick={() => {
            toggleControlPanel()
            setShowSettings(true)
          }}
          className="btn btn-secondary text-xs"
        >
          ⚙ 设置
        </button>
        <span className="text-xs text-white/30">Ctrl+Shift+P 关闭</span>
      </div>
    </div>
    </>
  )
}

// 开关组件
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`w-9 h-5 rounded-full transition-colors relative ${
        checked ? 'bg-moyu-accent' : 'bg-moyu-track'
      }`}
    >
      <div
        className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
        style={{ transform: `translateX(${checked ? '18px' : '2px'})` }}
      />
    </button>
  )
}
