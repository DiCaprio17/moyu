import { useEffect, useRef, useCallback, useState } from 'react'
import { useAppStore } from './stores/appStore'
import { loadConfig } from './utils/ipc'
import { TabBar } from './components/TabBar'
import { AddressBar } from './components/AddressBar'
import { WebViewer } from './components/WebViewer'
import { ControlPanel } from './components/ControlPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { useMouseDetection } from './hooks/useMouseDetection'

export default function App() {
  const config = useAppStore((s) => s.config)
  const setConfig = useAppStore((s) => s.setConfig)
  const showAddressBar = useAppStore((s) => s.showAddressBar)
  const setShowAddressBar = useAppStore((s) => s.setShowAddressBar)
  const showControlPanel = useAppStore((s) => s.showControlPanel)
  const showSettings = useAppStore((s) => s.showSettings)
  const toggleAddressBar = useAppStore((s) => s.toggleAddressBar)
  const toggleControlPanel = useAppStore((s) => s.toggleControlPanel)
  const setShowSettings = useAppStore((s) => s.setShowSettings)
  const addTab = useAppStore((s) => s.addTab)
  const tabs = useAppStore((s) => s.tabs)
  const activeTabId = useAppStore((s) => s.activeTabId)
  const setLoading = useAppStore((s) => s.setLoading)
  const setWindowOpacity = useAppStore((s) => s.setWindowOpacity)
  const setContentOpacity = useAppStore((s) => s.setContentOpacity)
  const setZoom = useAppStore((s) => s.setZoom)
  const setAlwaysOnTop = useAppStore((s) => s.setAlwaysOnTop)
  const toggleScrollbar = useAppStore((s) => s.toggleScrollbar)
  const [isMaximized, setIsMaximized] = useState(false)

  useMouseDetection()

  const initRef = useRef(false)
  useEffect(() => {
    if (initRef.current) return
    initRef.current = true
    const init = async () => {
      try {
        const cfg = await loadConfig()
        setConfig(cfg)
        setWindowOpacity(cfg.transparency.windowOpacity)
        setContentOpacity(cfg.transparency.contentOpacity)
        setZoom(cfg.font.defaultZoom)
        setAlwaysOnTop(cfg.window.alwaysOnTop)
        const maximized = await window.electronAPI.window.isMaximized()
        setIsMaximized(maximized)
        if (cfg.general.restoreLastState && cfg.tabs.lastSession.length > 0) {
          cfg.tabs.lastSession.forEach((url: string) => addTab(url))
        } else {
          addTab('about:blank')
        }
      } catch (err) {
        console.error('Failed to load config:', err)
        addTab('about:blank')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  useEffect(() => {
    const activeTab = tabs.find((t) => t.id === activeTabId)
    if (activeTab && activeTab.url === 'about:blank') {
      setShowAddressBar(true)
    } else if (activeTab && activeTab.url !== 'about:blank') {
      setShowAddressBar(false)
    }
  }, [activeTabId, tabs])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'l') { e.preventDefault(); toggleAddressBar() }
      if (e.ctrlKey && e.shiftKey && e.key === 'P') { e.preventDefault(); toggleControlPanel() }
      if (e.ctrlKey && e.key === 'h') { e.preventDefault(); toggleScrollbar() }
      if (e.ctrlKey && e.key === 't') { e.preventDefault(); addTab('about:blank') }
      if (e.ctrlKey && e.key === 'w') {
        e.preventDefault()
        const activeTab = useAppStore.getState().activeTabId
        if (activeTab) useAppStore.getState().removeTab(activeTab)
      }
      if (e.ctrlKey && e.key === '0') { e.preventDefault(); setZoom(100); window.electronAPI.window.setZoom(100) }
      if (e.ctrlKey && (e.key === '=' || e.key === '+')) {
        e.preventDefault(); const z = Math.min(300, useAppStore.getState().zoom + 10); setZoom(z); window.electronAPI.window.setZoom(z)
      }
      if (e.ctrlKey && e.key === '-') {
        e.preventDefault(); const z = Math.max(50, useAppStore.getState().zoom - 10); setZoom(z); window.electronAPI.window.setZoom(z)
      }
      if (e.key === 'Escape') {
        if (showAddressBar) setShowAddressBar(false)
        if (showControlPanel) toggleControlPanel()
        if (showSettings) setShowSettings(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showAddressBar, showControlPanel, showSettings])

  useEffect(() => {
    const handleOpenSettings = () => setShowSettings(true)
    window.electronAPI.on('app:open-settings', handleOpenSettings)
    
    const handleOpenAddressBar = () => toggleAddressBar()
    window.electronAPI.on('app:open-address-bar', handleOpenAddressBar)
    
    return () => {
      window.electronAPI.removeListener('app:open-settings', handleOpenSettings)
      window.electronAPI.removeListener('app:open-address-bar', handleOpenAddressBar)
    }
  }, [])

  useEffect(() => {
    const handleMouseUp = () => {
      window.electronAPI.window.stopDrag()
    }
    document.addEventListener('mouseup', handleMouseUp)
    return () => document.removeEventListener('mouseup', handleMouseUp)
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'rgba(30, 30, 30, 0.95)' }}>
      {/* 标题栏 - 拖拽区域 */}
      <div
        className="drag-region"
        style={{
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          flexShrink: 0,
          background: 'rgba(30, 30, 30, 0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, minWidth: 0 }}>
          <TabBar />
        </div>
        <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <button 
            onMouseDown={() => window.electronAPI.window.startDrag()} 
            title="拖拽移动窗口" 
            style={{ ...btnStyle, fontSize: '14px' }}
          >
            ☰
          </button>
          
          <button onClick={toggleControlPanel} title="控制面板 (Ctrl+Shift+P)" style={btnStyle}>⚙</button>
          <button onClick={() => window.electronAPI.window.minimize()} title="最小化" style={btnStyle}>─</button>
          <button 
          onClick={() => {
            window.electronAPI.window.toggleMaximize()
            setIsMaximized(!isMaximized)
          }} 
          title={isMaximized ? '还原' : '最大化'} 
          style={btnStyle}
        >
          {isMaximized ? '▢' : '□'}
        </button>
          <button onClick={() => window.close()} title="关闭窗口" style={{ ...btnStyle, color: '#ff6b6b' }}>✕</button>
        </div>
      </div>

      {showAddressBar && <AddressBar />}

      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <WebViewer />
      </div>

      {showControlPanel && <ControlPanel />}
      {showSettings && <SettingsPanel />}
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  width: '24px',
  height: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '4px',
  border: 'none',
  background: 'transparent',
  color: 'rgba(255,255,255,0.6)',
  fontSize: '12px',
  cursor: 'pointer',
}
