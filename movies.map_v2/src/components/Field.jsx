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
 * Text control. Pass `label` for the boxed modal layout; omit it for a
 * bare pill (search year, typeahead). `children` wraps a custom input,
 * except on `bar`, where it is the trailing slot (search submit).
 * Default variant is boxed; `pill` is the compact rounded field; `area`
 * is a textarea; `bar` is the composite search chrome.
 * `type="password"` adds a show/hide toggle.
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
  if (variant === 'bar') {
    return (
      <div className={cn('ui-field-bar', className)}>
        <input
          id={id}
          className={cn('ui-field-bar__input', fieldClassName)}
          type={type}
          {...props}
        />
        {children}
      </div>
    )
  }

  const Control = variant === 'area' ? 'textarea' : 'input'
  const classes = fieldClass(variant, label ? fieldClassName : cn(fieldClassName, className))
  const control =
    children ??
    (type === 'password' ? (
      <PasswordInput id={id} className={classes} {...props} />
    ) : (
      <Control id={id} className={classes} type={type} {...props} />
    ))

  if (!label) return control

  return (
    <div className={cn('ui-label', className)}>
      <label htmlFor={id}>{label}</label>
      {control}
    </div>
  )
}
