import { cn } from '../lib/format.js'
import './DisplayType.css'

/**
 * Shared Fraunces heading. `as` is the element; `size` is the type scale
 * (`hero`, `feature`, `page`, `section`, `block`, `dialog`). Omit size for
 * the unscaled lockup (typewriter).
 */
export default function Display({
  as: Tag = 'h1',
  size,
  className,
  children,
  ...props
}) {
  return (
    <Tag className={cn('ui-display', size && `ui-display--${size}`, className)} {...props}>
      {children}
    </Tag>
  )
}
