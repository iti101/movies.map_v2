import { loadGenres } from '../API/tmdb.js'
import { useLoad } from './useLoad.js'

const EMPTY = []

/** Load TMDB genre chips for a media type. Disabled callers get an empty list. */
export function useGenres(type, enabled = true) {
  const { data } = useLoad(() => loadGenres(type), [type], { enabled, empty: EMPTY })
  return enabled ? (data ?? EMPTY) : EMPTY
}
