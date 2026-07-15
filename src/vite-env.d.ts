/// <reference types="vite/client" />

interface Window {
  electronAPI: {
    window: {
      setSize: (width: number, height: number) => Promise<void>
      setOpacity: (opacity: number) => Promise<void>
      setAlwaysOnTop: (flag: boolean) => Promise<void>
      getBounds: () => Promise<{ x: number; y: number; width: number; height: number } | null>
      setClickThrough: (enabled: boolean) => Promise<void>
      setContentOpacity: (opacity: number) => Promise<void>
      setZoom: (zoom: number) => Promise<void>
      minimize: () => Promise<void>
      startDrag: () => Promise<void>
      stopDrag: () => Promise<void>
      setPosition: (x: number, y: number) => Promise<void>
      toggleMaximize: () => Promise<void>
      isMaximized: () => Promise<boolean>
      goBack: () => Promise<void>
      goForward: () => Promise<void>
      reload: () => Promise<void>
    }
    config: {
      save: (config: any) => Promise<void>
      load: () => Promise<any>
    }
    tray: {
      setVisible: (visible: boolean) => Promise<void>
    }
    camouflage: {
      apply: (preset: string) => Promise<void>
    }
    app: {
      hideAll: () => Promise<void>
      showAll: () => Promise<void>
      isHidden: () => Promise<boolean>
    }
    mouse: {
      enter: () => Promise<void>
      leave: () => Promise<void>
    }
    on: (channel: string, callback: (...args: any[]) => void) => void
    removeListener: (channel: string, callback: (...args: any[]) => void) => void
  }
}
