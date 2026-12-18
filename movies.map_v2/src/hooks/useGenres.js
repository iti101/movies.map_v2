import { useEffect, useState } from 'react'
import { loadGenres } from '../API/tmdb.js'

/** Load TMDB genre chips for a media type. Disabled callers get an empty list. */
export function useGenres(type, enabled = true) {
  const [genres, setGenres] = useState([])

  useEffect(() => {
    if (!enabled) return undefined

    let cancelled = false
    loadGenres(type)
      .then((list) => {
        if (!cancelled) setGenres(list)
      })
      .catch(() => {
        if (!cancelled) setGenres([])
      })

    return () => {
      cancelled = true
    }
  }, [enabled, type])

  return enabled ? genres : []
}
