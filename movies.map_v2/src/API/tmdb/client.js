/**
 * Shared TMDB HTTP + image helpers.
 * Search, details, and watch providers all go through `tmdbGet`.
 */
const TMDB_API = 'https://api.themoviedb.org/3'
const IMAGE_BASE = 'https://image.tmdb.org/t/p'

export const SEARCH_ERROR = 'Movie search failed. Check your API key and try again.'
export const DETAIL_ERROR = 'Could not load this page. Try again.'

export const MEDIA_LABELS = {
  movie: 'Movie',
  tv: 'TV',
  person: 'Person',
}

export function getImageUrl(path, size = 'w342') {
  if (!path) return null
  return `${IMAGE_BASE}/${size}${path}`
}

/** Vite inlines VITE_* at startup — restart the dev server after editing .env.local. */
function getApiKey() {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY
  if (!apiKey) {
    throw new Error('Missing TMDB API key. Add VITE_TMDB_API_KEY to .env.local and restart the dev server.')
  }
  return apiKey
}

function getYear(date) {
  return date?.slice(0, 4) ?? null
}

/** Flatten TMDB’s movie/TV/person shapes into the fields SearchCard expects. */
export function normalizeItem(item, fallbackType) {
  const mediaType = item.media_type || fallbackType
  if (mediaType === 'person') {
    return {
      id: item.id,
      mediaType,
      title: item.name,
      year: null,
      imagePath: item.profile_path,
      genreIds: [],
    }
  }

  return {
    id: item.id,
    mediaType,
    title: item.title || item.name,
    year: getYear(item.release_date || item.first_air_date),
    imagePath: item.poster_path,
    genreIds: item.genre_ids ?? [],
  }
}

async function fetchTmdbJson(url, message = SEARCH_ERROR) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(message)
  }
  return response.json()
}

/** Shared fetch. Pass `message` when a page/genre load should not look like a search error. */
export async function tmdbGet(path, params = {}, message = DETAIL_ERROR) {
  const url = new URL(`${TMDB_API}${path}`)
  url.searchParams.set('api_key', getApiKey())
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') url.searchParams.set(key, String(value))
  }
  return fetchTmdbJson(url, message)
}
