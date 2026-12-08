import { useEffect, useRef } from 'react'
import { useEscape } from '../hooks/useEscape.js'
import { cn } from '../lib/format.js'
import Button from './Button.jsx'
import Display from './Display.jsx'
import './Modal.css'

/**
 * Title block shared by dialogs. Optional subtitle sits under the heading
 * the same way OverlayHeader’s lede sits under overlay titles.
 */
export function ModalHeader({ id, title, subtitle }) {
  return (
    <header className="modal-header">
      <Display as="h2" id={id} size="dialog" className="modal-title">
        {title}
      </Display>
      {subtitle && <p className="modal-subtitle">{subtitle}</p>}
    </header>
  )
}

export default function Modal({
  open,
  onClose,
  labelledBy,
  overlayClass,
  dialogClass,
  showClose = false,
  children,
}) {
  const dialogRef = useRef(null)

  useEscape(open, onClose)

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => {
      const root = dialogRef.current
      const focusable =
        root?.querySelector('input, textarea, select') ??
        root?.querySelector('button:not(.modal-close)')
      focusable?.focus()
    }, 0)
    return () => {
      document.body.style.overflow = previousOverflow
      window.clearTimeout(timer)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <div className={cn('modal-overlay', overlayClass)} onClick={onClose}>
      <div
        ref={dialogRef}
        className={cn('modal-dialog', dialogClass)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event) => event.stopPropagation()}
      >
        {showClose && (
          <Button className="modal-close" variant="icon" aria-label="Close" onClick={onClose}>
            ×
          </Button>
        )}
        {children}
      </div>
    </div>
  )
}
