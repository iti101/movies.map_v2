import { useEffect, useState } from 'react'

/**
 * Run `loader` whenever `deps` change. Responses from an older run are ignored.
 *
 * `enabled: false` skips the request and resets to `empty`.
 * `delay` waits before calling (typeahead).
 * `reset` clears `data` as soon as a new load starts (detail page).
 */
export function useLoad(
  loader,
  deps,
  { enabled = true, delay = 0, empty = null, reset = false } = {},
) {
  const [data, setData] = useState(empty)
  const [status, setStatus] = useState(enabled ? 'loading' : 'idle')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const timer = window.setTimeout(() => {
      if (cancelled) return

      if (!enabled) {
        setData(empty)
        setStatus('idle')
        setError('')
        return
      }

      setStatus('loading')
      setError('')
      if (reset) setData(empty)

      Promise.resolve()
        .then(() => loader())
        .then((next) => {
          if (cancelled) return
          setData(next)
          setStatus('success')
        })
        .catch((err) => {
          if (cancelled) return
          setData(empty)
          setStatus('error')
          setError(err.message || 'Something went wrong.')
        })
    }, delay)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
    // Callers pass a useEffect-style deps list; loader/empty are from this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, delay, reset, ...deps])

  return { data, status, error, setData }
}
