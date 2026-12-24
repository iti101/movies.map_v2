import { useId } from 'react'
import { useDialog } from '../hooks/useDialog.js'
import './Dialog.css'

/**
 * Centered modal shell shared by AuthModal and WatchlistModal.
 * Owns the scrim, card, Escape/scroll-lock, click-outside, and optional close ×.
 * `as` is the card tag (`form` when the whole card submits).
 */
export default function Dialog({
  open,
  onClose,
  as: Tag = 'div',
  title,
  closeLabel,
  className,
  children,
  ...props
}) {
  const titleId = useId()
  useDialog({ open, onClose })

  if (!open) return null

  return (
    <div className="dialog-overlay" role="presentation" onClick={onClose}>
      <Tag
        className={['dialog', className].filter(Boolean).join(' ')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        {...props}
        onClick={(event) => {
          event.stopPropagation()
          props.onClick?.(event)
        }}
      >
        {closeLabel && (
          <button
            className="dialog__close"
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
          >
            ×
          </button>
        )}
        {title && (
          <h2 id={titleId} className="dialog__title">
            {title}
          </h2>
        )}
        {children}
      </Tag>
    </div>
  )
}
