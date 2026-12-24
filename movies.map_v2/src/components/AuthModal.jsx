import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createAccount, login } from '../API/novi.js'
import visibilityIcon from '../assets/visibility_opsz24.svg'
import visibilityOffIcon from '../assets/visibility_off_opsz24.svg'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import './AuthModal.css'

function EyeIcon({ slashed }) {
  return (
    <img
      src={slashed ? visibilityOffIcon : visibilityIcon}
      alt=""
      aria-hidden="true"
    />
  )
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="dialog__field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-wrap">
        <input
          id={id}
          className="dialog__input"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
        />
        <button
          className="auth-visibility"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          <EyeIcon slashed={!visible} />
        </button>
      </div>
    </div>
  )
}

const INITIAL_FORM = {
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function isStrongPassword(password) {
  return password.length >= 8 && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)
}

function AuthModal({ open, onClose, onAuthenticated }) {
  const emailId = useId()
  const passwordId = useId()
  const usernameId = useId()
  const confirmId = useId()
  const firstFieldRef = useRef(null)

  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSignIn = mode === 'signin'

  const close = useCallback(() => {
    setMode('signin')
    setForm(INITIAL_FORM)
    setError('')
    setSubmitting(false)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => firstFieldRef.current?.focus(), 0)
    return () => window.clearTimeout(timer)
  }, [open, mode])

  function updateField(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
      if (error) setError('')
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
    setForm((current) => ({
      ...INITIAL_FORM,
      email: current.email,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const email = form.email.trim()
    const password = form.password
    const username = form.username.trim()

    if (!email || !password) {
      setError('Please fill in your email and password.')
      return
    }

    if (!isSignIn) {
      if (username.length < 2 || username.length > 40) {
        setError('Username must be between 2 and 40 characters.')
        return
      }
      if (!isStrongPassword(password)) {
        setError('Please choose a password that meets the requirements.')
        return
      }
      if (password !== form.confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setSubmitting(true)
    setError('')

    try {
      const session = isSignIn
        ? await login({ email, password })
        : await createAccount({ username, email, password })
      onAuthenticated(session)
      close()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title={isSignIn ? 'Sign in' : 'Create account'}
      closeLabel="Close"
    >
      {!isSignIn && (
        <p className="dialog__subtitle">
          Register with your email to save watchlists and write reviews.
        </p>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        {!isSignIn && (
          <div className="dialog__field">
            <label htmlFor={usernameId}>Username</label>
            <input
              ref={firstFieldRef}
              id={usernameId}
              className="dialog__input"
              type="text"
              value={form.username}
              onChange={updateField('username')}
              placeholder="Choose a username"
              autoComplete="username"
              minLength={2}
              maxLength={40}
              disabled={submitting}
            />
          </div>
        )}

        <div className="dialog__field">
          <label htmlFor={emailId}>Email</label>
          <input
            ref={isSignIn ? firstFieldRef : undefined}
            id={emailId}
            className="dialog__input"
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder={isSignIn ? undefined : 'you@example.com'}
            autoComplete="email"
            disabled={submitting}
          />
        </div>

        <PasswordField
          id={passwordId}
          label="Password"
          value={form.password}
          onChange={updateField('password')}
          placeholder={isSignIn ? undefined : 'Create a strong password'}
          autoComplete={isSignIn ? 'current-password' : 'new-password'}
          disabled={submitting}
        />

        {!isSignIn && (
          <>
            <ul className="auth-requirements">
              <li>At least 8 characters</li>
              <li>At least 1 number</li>
              <li>At least 1 special character</li>
            </ul>

            <PasswordField
              id={confirmId}
              label="Confirm password"
              value={form.confirmPassword}
              onChange={updateField('confirmPassword')}
              placeholder="Repeat your password"
              autoComplete="new-password"
              disabled={submitting}
            />
          </>
        )}

        {error && (
          <p className="dialog__error" role="alert">
            {error}
          </p>
        )}

        <Button
          className="auth-submit"
          type="submit"
          variant="solid"
          disabled={submitting}
        >
          {submitting
            ? isSignIn
              ? 'Signing in…'
              : 'Creating account…'
            : isSignIn
              ? 'Sign in'
              : 'Create account'}
        </Button>
      </form>

      <div className="auth-footer">
        {isSignIn ? (
          <p>
            Don&apos;t have an account?{' '}
            <button type="button" className="auth-link" onClick={() => switchMode('signup')}>
              Create an account
            </button>
          </p>
        ) : (
          <>
            <p>
              Already have an account?{' '}
              <button type="button" className="auth-link" onClick={() => switchMode('signin')}>
                Sign in
              </button>
            </p>
            <button type="button" className="auth-link" onClick={close}>
              Back to home
            </button>
          </>
        )}
      </div>
    </Dialog>
  )
}

export default AuthModal
