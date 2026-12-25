import { useEffect } from 'react'

/** Run `onEscape` on Escape while `enabled` is true. */
export function useEscape(onEscape, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined

    function onKeyDown(event) {
      if (event.key === 'Escape') onEscape()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onEscape, enabled])
}
