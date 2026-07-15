import { useCallback } from 'react'
import { useAppStore } from '../stores/appStore'
import * as ipc from '../utils/ipc'

/**
 * 透明度控制 Hook
 */
export function useTransparency() {
  const windowOpacity = useAppStore((s) => s.windowOpacity)
  const setWindowOpacityStore = useAppStore((s) => s.setWindowOpacity)
  const contentOpacity = useAppStore((s) => s.contentOpacity)
  const setContentOpacityStore = useAppStore((s) => s.setContentOpacity)

  const setWindowOpacity = useCallback((opacity: number) => {
    const clamped = Math.max(0, Math.min(100, opacity))
    setWindowOpacityStore(clamped)
    ipc.setWindowOpacity(clamped)
  }, [setWindowOpacityStore])

  const setContentOpacity = useCallback((opacity: number) => {
    const clamped = Math.max(0, Math.min(100, opacity))
    setContentOpacityStore(clamped)
    ipc.setContentOpacity(clamped)
  }, [setContentOpacityStore])

  const adjustOpacity = useCallback((delta: number) => {
    const newOpacity = Math.max(0, Math.min(100, windowOpacity + delta))
    setWindowOpacity(newOpacity)
  }, [windowOpacity, setWindowOpacity])

  const setClickThrough = useCallback((enabled: boolean) => {
    ipc.setClickThrough(enabled)
  }, [])

  return {
    windowOpacity,
    contentOpacity,
    setWindowOpacity,
    setContentOpacity,
    adjustOpacity,
    setClickThrough,
  }
}
