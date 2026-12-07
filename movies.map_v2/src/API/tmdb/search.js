import { discoverTmdb } from './discover.js'
import { pageParams, tmdbPage, withYear } from './page.js'

const TMDB_SEARCH = {
  all: '/search/multi',
  movie: '/search/movie',
  tv: '/search/tv',
  person: '/search/person',
}

const MAX_RESULT_PAGES = 10

export function isValidYear(value) {
  return /^\d{4}$/.test(value)
}

/** Heading text: the typed query, year, or genre name if that is all they searched with. */
export function getSearchLabel({ query, year, genre }) {
  return query?.trim() || year || genre?.name || ''
}

/** Stable identity for a search so overlay state can stay keyed to one request. */
export function searchKeyOf({ query, type, year, genre } = {}) {
  return `${query ?? ''}|${type}|${year ?? ''}|${genre?.id ?? ''}`
}

/**
 * Extra local filters TMDB cannot always take as query params.
 * Genre after a text search, and year when type is “all” (multi search has no year field).
 */
export function applySearchFilters(items, { type, year, genre }) {
  let next = items
  if (genre) {
    next = next.filter((item) => item.genreIds.includes(genre.id))
  }
  if (year && type === 'all') {
    next = next.filter((item) => item.year === year)
  }
  return next
}

/** Text search. Year is sent only for movie/tv — not for “all” (multi) or people. */
export async function searchTmdb({ query, type, year, page = 1, signal } = {}) {
  const params = withYear(pageParams(page, { query }), type, year, 'year')
  return tmdbPage(TMDB_SEARCH[type], params, page, type, signal)
}

/** One TMDB page: search if there is a query, otherwise discover. */
export async function fetchTmdbPage({ query, type, year, genre, page = 1, signal } = {}) {
  const trimmed = query?.trim() ?? ''
  if (trimmed) {
    return searchTmdb({ query: trimmed, type, year, page, signal })
  }
  return discoverTmdb({ type, year, genre, page, signal })
}

/** Up to 10 pages for “See all”, then the same client-side year/genre filters. */
export async function searchTmdbAll({
  query,
  type,
  year,
  genre,
  maxPages = MAX_RESULT_PAGES,
  signal,
  seedItems,
  totalPages,
} = {}) {
  const hasSeed = Array.isArray(seedItems) && seedItems.length > 0 && Number(totalPages) > 0
  const first = hasSeed
    ? { items: seedItems, totalPages: Number(totalPages) }
    : await fetchTmdbPage({ query, type, year, genre, page: 1, signal })
  const pages = Math.min(first.totalPages, maxPages)

  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      fetchTmdbPage({ query, type, year, genre, page: i + 2, signal }),
    ),
  )

  const items = [first, ...rest].flatMap((result) => result.items)
  return applySearchFilters(items, { type, year, genre })
}
