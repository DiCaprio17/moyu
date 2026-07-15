import { useAppStore } from '../stores/appStore'

export function TabBar() {
  const tabs = useAppStore((s) => s.tabs)
  const activeTabId = useAppStore((s) => s.activeTabId)
  const setActiveTab = useAppStore((s) => s.setActiveTab)
  const removeTab = useAppStore((s) => s.removeTab)
  const addTab = useAppStore((s) => s.addTab)

  if (tabs.length === 0) return null

  return (
    <div className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
      <button
        onClick={() => (window as any).webviewActions?.goBack?.()}
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-xs hover:bg-white/10 text-white/50 hover:text-white/70 transition-colors"
        title="后退"
      >
        ←
      </button>
      <button
        onClick={() => (window as any).webviewActions?.goForward?.()}
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-xs hover:bg-white/10 text-white/50 hover:text-white/70 transition-colors"
        title="前进"
      >
        →
      </button>
      <button
        onClick={() => (window as any).webviewActions?.reload?.()}
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-xs hover:bg-white/10 text-white/50 hover:text-white/70 transition-colors"
        title="刷新"
      >
        ↻
      </button>
      <div className="w-px h-4 bg-white/10 flex-shrink-0"></div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs cursor-pointer max-w-[140px] transition-colors ${
            tab.id === activeTabId
              ? 'bg-white/10 text-moyu-text'
              : 'text-white/50 hover:bg-white/5 hover:text-white/70'
          }`}
          onClick={() => setActiveTab(tab.id)}
        >
          <span className="truncate flex-1 min-w-0">
            {tab.title || tab.url || '新标签页'}
          </span>
          <button
            className="flex-shrink-0 w-4 h-4 flex items-center justify-center rounded-sm hover:bg-white/20 text-[10px] leading-none opacity-50 hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation()
              removeTab(tab.id)
            }}
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={() => addTab('about:blank')}
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-xs hover:bg-white/10 text-white/50 hover:text-white/70 transition-colors"
        title="新建标签页 (Ctrl+T)"
      >
        +
      </button>
    </div>
  )
}
