import { cn } from '../lib/format.js'
import { fieldClass } from './field-class.js'
import './Field.css'

/**
 * Labeled text control. Pass `children` to wrap a custom input (password + eye).
 * Default variant is the boxed modal field; `area` renders a textarea.
 * Pills still use `.ui-field` directly.
 */
export default function Field({
  id,
  label,
  variant = 'box',
  className,
  fieldClassName,
  children,
  ...props
}) {
  const Control = variant === 'area' ? 'textarea' : 'input'

  return (
    <div className={cn('ui-label', className)}>
      <label htmlFor={id}>{label}</label>
      {children ?? (
        <Control id={id} className={fieldClass(variant, fieldClassName)} {...props} />
      )}
    </div>
  )
}
