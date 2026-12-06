import { useState } from 'react'
import visibilityOffIcon from '../assets/visibility_off_opsz24.svg'
import visibilityIcon from '../assets/visibility_opsz24.svg'
import { cn } from '../lib/format.js'
import Button from './Button.jsx'
import { fieldClass } from './field-class.js'
import './Field.css'

function PasswordInput({ id, className, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="ui-field-password">
      <input
        id={id}
        className={className}
        type={visible ? 'text' : 'password'}
        {...props}
      />
      <Button
        className="ui-field-password__toggle"
        variant="icon"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        <img
          src={visible ? visibilityIcon : visibilityOffIcon}
          alt=""
          aria-hidden="true"
        />
      </Button>
    </div>
  )
}

/**
 * Labeled text control. Pass `children` to wrap a custom input.
 * Default variant is the boxed modal field; `area` renders a textarea.
 * `type="password"` adds a show/hide toggle. Pills still use `.ui-field` directly.
 */
export default function Field({
  id,
  label,
  variant = 'box',
  className,
  fieldClassName,
  children,
  type,
  ...props
}) {
  const Control = variant === 'area' ? 'textarea' : 'input'
  const classes = fieldClass(variant, fieldClassName)
  const control =
    children ??
    (type === 'password' ? (
      <PasswordInput id={id} className={classes} {...props} />
    ) : (
      <Control id={id} className={classes} type={type} {...props} />
    ))

  return (
    <div className={cn('ui-label', className)}>
      <label htmlFor={id}>{label}</label>
      {control}
    </div>
  )
}
