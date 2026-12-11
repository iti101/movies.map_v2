import { cn } from '../lib/format.js'

function resolveStatus(status, error, items) {
  if (status === 'loading') return 'loading'
  if (status === 'error' && error) return 'error'
  if (Array.isArray(items) && items.length === 0) return 'empty'
  return status
}

/**
 * Shared loading / error / empty copy. Errors use role="alert". Extra class
 * names keep page-specific spacing (centered detail status vs body text vs
 * compact modal alerts). Pass `items` so an empty list becomes `empty`
 * without remapping status (errors still win when `error` is set).
 */
export default function StatusCopy({
  status,
  error,
  items,
  loading = 'Loading…',
  empty,
  className,
}) {
  const resolved = resolveStatus(status, error, items)
  const classes = cn('ui-status', className)

  if (resolved === 'loading') return <p className={classes}>{loading}</p>
  if (resolved === 'error' && error) {
    return (
      <p className={cn(classes, 'ui-status--error')} role="alert">
        {error}
      </p>
    )
  }
  if (resolved === 'empty' && empty) return <p className={classes}>{empty}</p>
  return null
}
