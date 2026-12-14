const TMDB_API = 'https://api.themoviedb.org/3'
const SEARCH_ERROR = 'Movie search failed. Check your API key and try again.'

/** Vite inlines VITE_* at startup — restart the dev server after editing .env.local. */
export function getApiKey() {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY
  if (!apiKey) {
    throw new Error('Missing TMDB API key. Add VITE_TMDB_API_KEY to .env.local and restart the dev server.')
  }
  return apiKey
}

export async function tmdbGet(
  path,
  params = {},
  errorMessage = 'Could not load this page. Try again.',
) {
  const url = new URL(`${TMDB_API}${path}`)
  url.searchParams.set('api_key', getApiKey())
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') url.searchParams.set(key, String(value))
  }

  const response = await fetch(url)
  if (!response.ok) throw new Error(errorMessage)
  return response.json()
}

export function tmdbSearch(path, params = {}) {
  return tmdbGet(path, { include_adult: false, ...params }, SEARCH_ERROR)
}
