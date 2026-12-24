import { useEffect, useRef } from 'react'
import { startTaskRefresh } from '../refresh.js'

export function useTaskRefresh(refresh: () => void): void {
  const latest = useRef(refresh)
  latest.current = refresh
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    return startTaskRefresh(() => { latest.current() }, {
      isVisible: () => document.visibilityState === 'visible',
      setInterval: (callback, ms) => window.setInterval(callback, ms),
      clearInterval: handle => { window.clearInterval(handle) },
      addVisibilityListener: listener => { document.addEventListener('visibilitychange', listener) },
      removeVisibilityListener: listener => { document.removeEventListener('visibilitychange', listener) },
      addFocusListener: listener => { window.addEventListener('focus', listener) },
      removeFocusListener: listener => { window.removeEventListener('focus', listener) },
    })
  }, [])
}
