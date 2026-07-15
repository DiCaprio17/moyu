import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '../stores/appStore'

export function AddressBar() {
  const [url, setUrl] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const tabs = useAppStore((s) => s.tabs)
  const activeTabId = useAppStore((s) => s.activeTabId)
  const updateTab = useAppStore((s) => s.updateTab)
  const toggleAddressBar = useAppStore((s) => s.toggleAddressBar)
  const bookmarks = useAppStore((s) => s.config?.bookmarks || [])

  const activeTab = tabs.find((t) => t.id === activeTabId)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
    // 初始化当前 URL
    if (activeTab) {
      setUrl(activeTab.url === 'about:blank' ? '' : activeTab.url)
    }
  }, [activeTabId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim() || !activeTabId) return

    let finalUrl = url.trim()
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://') && !finalUrl.startsWith('about:')) {
      if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
        finalUrl = 'https://' + finalUrl
      } else {
        finalUrl = `https://www.google.com/search?q=${encodeURIComponent(finalUrl)}`
      }
    }

    updateTab(activeTabId, { url: finalUrl })
    ;(window as any).webviewActions?.navigateToUrl?.(finalUrl)
    toggleAddressBar()
  }

  const handleBookmarkClick = (bookmarkUrl: string) => {
    if (!activeTabId) return
    updateTab(activeTabId, { url: bookmarkUrl })
    ;(window as any).webviewActions?.navigateToUrl?.(bookmarkUrl)
    toggleAddressBar()
  }

  return (
    <div className="px-2 py-1.5 bg-moyu-bg/90 border-b border-white/5 flex-shrink-0">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <span className="text-xs text-moyu-accent">🔗</span>
        <input
          ref={inputRef}
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="输入网址或搜索内容..."
          className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-moyu-text placeholder-white/30 outline-none focus:border-moyu-accent/50"
        />
        <button
          type="submit"
          className="btn btn-primary text-xs px-3 py-1"
        >
          前往
        </button>
        <button
          type="button"
          onClick={toggleAddressBar}
          className="btn btn-secondary text-xs px-2 py-1"
        >
          ✕
        </button>
      </form>

      {/* 书签快速访问 */}
      {bookmarks.length > 0 && (
        <div className="flex items-center gap-1 mt-1.5 overflow-x-auto">
          <span className="text-xs text-white/30 flex-shrink-0">书签:</span>
          {bookmarks.map((bm, idx) => (
            <button
              key={idx}
              onClick={() => handleBookmarkClick(bm.url)}
              className="text-xs px-2 py-0.5 rounded bg-white/5 hover:bg-moyu-hover text-moyu-text/80 whitespace-nowrap transition-colors"
            >
              {bm.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
