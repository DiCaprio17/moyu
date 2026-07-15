import { useCallback } from 'react'
import { useAppStore } from '../stores/appStore'
import * as ipc from '../utils/ipc'

/**
 * 窗口尺寸控制 Hook
 */
export function useWindowSize() {
  const config = useAppStore((s) => s.config)
  const setConfig = useAppStore((s) => s.setConfig)

  const setPreset = useCallback((preset: string) => {
    const presets: Record<string, { width: number; height: number }> = {
      mini: { width: 300, height: 200 },
      small: { width: 400, height: 300 },
      medium: { width: 600, height: 450 },
      large: { width: 800, height: 600 },
    }
    const size = presets[preset]
    if (size) {
      ipc.setWindowSize(size.width, size.height)
      if (config) {
        const newConfig = { ...config, window: { ...config.window, preset } }
        setConfig(newConfig)
        ipc.saveConfig(newConfig)
      }
    }
  }, [config, setConfig])

  const setCustom = useCallback((width: number, height: number) => {
    ipc.setWindowSize(width, height)
  }, [])

  return { setPreset, setCustom }
}
