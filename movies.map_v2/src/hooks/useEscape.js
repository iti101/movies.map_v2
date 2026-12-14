import { useEffect } from 'react'

export function useEscape(enabled, onEscape) {
  useEffect(() => {
    if (!enabled) return undefined

    function onKeyDown(event) {
      if (event.key === 'Escape') onEscape(event)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, onEscape])
}
