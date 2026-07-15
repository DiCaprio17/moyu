import { useEffect, useCallback } from 'react'

export function useMouseDetection() {
  const handleMouseEnter = useCallback(() => {
    window.electronAPI?.mouse?.enter?.()
  }, [])

  const handleMouseLeave = useCallback(() => {
    window.electronAPI?.mouse?.leave?.()
  }, [])

  useEffect(() => {
    document.addEventListener('mouseenter', handleMouseEnter)
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      document.removeEventListener('mouseenter', handleMouseEnter)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseEnter, handleMouseLeave])
}
