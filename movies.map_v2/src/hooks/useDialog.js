import { useEffect } from 'react'

/** Escape to close, and optionally lock body scroll while a dialog is open. */
export function useDialog({ open, onClose, lockScroll = true }) {
  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    if (lockScroll) document.body.style.overflow = 'hidden'

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      if (lockScroll) document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, lockScroll])
}
