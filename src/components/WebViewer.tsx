import { useRef, useEffect, useCallback } from 'react'
import { useAppStore } from '../stores/appStore'
import * as ipc from '../utils/ipc'

export function WebViewer() {
  const tabs = useAppStore((s) => s.tabs)
  const activeTabId = useAppStore((s) => s.activeTabId)
  const updateTab = useAppStore((s) => s.updateTab)
  const addTab = useAppStore((s) => s.addTab)
  const showScrollbar = useAppStore((s) => s.showScrollbar)
  const webviewRefs = useRef<Record<string, any>>({})
  const readyRefs = useRef<Record<string, boolean>>({})
  const loadedUrls = useRef<Record<string, string>>({})

  const reloadCurrentWebview = useCallback(() => {
    if (!activeTabId) return
    const webview = webviewRefs.current[activeTabId]
    if (webview) {
      webview.reload()
    }
  }, [activeTabId])

  const goBackCurrentWebview = useCallback(() => {
    if (!activeTabId) return
    const webview = webviewRefs.current[activeTabId]
    if (webview && webview.canGoBack()) {
      webview.goBack()
    }
  }, [activeTabId])

  const goForwardCurrentWebview = useCallback(() => {
    if (!activeTabId) return
    const webview = webviewRefs.current[activeTabId]
    if (webview && webview.canGoForward()) {
      webview.goForward()
    }
  }, [activeTabId])

  useEffect(() => {
    (window as any).webviewActions = {
      reload: reloadCurrentWebview,
      goBack: goBackCurrentWebview,
      goForward: goForwardCurrentWebview,
      navigateToUrl: (url: string) => {
        if (!activeTabId) return
        const webview = webviewRefs.current[activeTabId]
        if (webview) {
          loadedUrls.current[activeTabId] = url
          webview.loadURL(url)
        }
      },
    }
  }, [reloadCurrentWebview, goBackCurrentWebview, goForwardCurrentWebview])

  const applyScrollbarStyle = (webview: any) => {
    if (!webview) return
    const css = `
      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      ::-webkit-scrollbar-track {
        background: transparent;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(100, 100, 100, 0.3);
        border-radius: 4px;
        transition: background 0.2s ease;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(100, 100, 100, 0.7);
      }
    `
    webview.executeJavaScript(`
      (function() {
        var style = document.getElementById('__moyu_scrollbar_style');
        if (!style) {
          style = document.createElement('style');
          style.id = '__moyu_scrollbar_style';
          document.head.appendChild(style);
        }
        style.textContent = \`${css}\`;
      })()
    `).catch(() => {})
  }

  useEffect(() => {
    tabs.forEach((tab) => {
      const webview = webviewRefs.current[tab.id]
      if (webview && !webview._eventsAttached) {
        webview._eventsAttached = true

        webview.addEventListener('page-title-updated', (e: any) => {
          updateTab(tab.id, { title: e.title || '无标题' })
        })

        webview.addEventListener('did-fail-load', (e: any) => {
          console.error(`[WebViewer] Failed to load ${tab.url}:`, e.errorDescription)
        })

        webview.addEventListener('new-window', (e: any) => {
          e.preventDefault()
          const url = e.url
          if (url && url !== 'about:blank' && !url.startsWith('javascript:')) {
            addTab(url)
          }
        })

        webview.addEventListener('will-navigate', (e: any) => {
          const url = e.url
          if (url && url !== 'about:blank') {
            updateTab(tab.id, { url: url })
          }
        })

        webview.addEventListener('did-navigate', (e: any) => {
          const url = e.url
          if (url && url !== 'about:blank') {
            updateTab(tab.id, { url: url })
          }
        })

        webview.addEventListener('did-navigate-in-page', (e: any) => {
          const url = e.url
          if (url && url !== 'about:blank') {
            updateTab(tab.id, { url: url })
          }
        })

        webview.addEventListener('dom-ready', () => {
          console.log(`[WebViewer] dom-ready for ${tab.url}`)
          readyRefs.current[tab.id] = true
          applyScrollbarStyle(webview)
          try { webview.focus() } catch (_) {}
        })
      }
    })
  }, [tabs])

  // 切换活动标签时给 webview 焦点
  useEffect(() => {
    if (!activeTabId) return
    const webview = webviewRefs.current[activeTabId]
    if (webview && readyRefs.current[activeTabId]) {
      setTimeout(() => {
        try { webview.focus() } catch (_) {}
      }, 100)
    }
  }, [activeTabId])

  useEffect(() => {
    tabs.forEach((tab) => {
      if (readyRefs.current[tab.id]) {
        applyScrollbarStyle(webviewRefs.current[tab.id])
      }
    })
  }, [showScrollbar, tabs])

  if (tabs.length === 0) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🐟</p>
          <p style={{ fontSize: '0.875rem' }}>按 Ctrl+L 打开地址栏开始浏览</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId
        return (
          <div
            key={tab.id}
            style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              visibility: isActive ? 'visible' : 'hidden',
              zIndex: isActive ? 10 : 0,
            }}
          >
            {tab.url === 'about:blank' ? (
              <div style={{
                width: '100%', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(30, 30, 30, 0.95)', color: 'rgba(255,255,255,0.5)',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🐟</p>
                  <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>摸鱼快乐！</p>
                  <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>输入网址开始浏览</p>
                </div>
              </div>
            ) : (
              <webview
                ref={(el) => {
                  if (el) {
                    webviewRefs.current[tab.id] = el
                    readyRefs.current[tab.id] = false
                    el.setAttribute('allowpopups', 'true')
                    el.setAttribute('disablewebsecurity', 'false')
                    if (!loadedUrls.current[tab.id]) {
                      loadedUrls.current[tab.id] = tab.url
                    }
                  }
                }}
                src={loadedUrls.current[tab.id] || tab.url}
                webpreferences="contextIsolation=false,nodeIntegration=false,webSecurity=false,ignoreCertificateErrors=true,allowRunningInsecureContent=true,disableSiteIsolationTrials=true"
                partition="persist:moyu"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  outline: 'none',
                  pointerEvents: 'auto',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
