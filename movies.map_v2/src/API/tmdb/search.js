/**
 * Text search, discover browse, did-you-mean, and genre lists.
 * See docs/search.md for which filters go in the URL vs after the JSON.
 */
import { SEARCH_ERROR, normalizeItem, tmdbGet } from './client.js'

const MAX_RESULT_PAGES = 10

export function isValidYear(value) {
  return /^\d{4}$/.test(value)
}

/** Heading text: the typed query, or the year if that is all they searched with. */
export function getSearchLabel({ query, year }) {
  return query?.trim() || year || ''
}

function normalizeTitle(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/^(the|a|an)\s+/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function levenshtein(a, b) {
  if (a === b) return 0
  if (!a) return b.length
  if (!b) return a.length

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array(b.length + 1)

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]
  }

  return prev[b.length]
}

export function getDidYouMeanSuggestion(query, items) {
  const q = normalizeTitle(query)
  if (q.length < 3 || !items?.length) return null

  const titles = items.map((item) => item.title).filter(Boolean)
  if (titles.some((title) => normalizeTitle(title) === q)) return null

  const maxDist = Math.max(1, Math.round(q.length * 0.34))
  let bestTitle = null
  let bestDist = Infinity

  for (const title of titles.slice(0, 10)) {
    const n = normalizeTitle(title)
    if (!n || n.startsWith(`${q} `) || q.startsWith(`${n} `)) continue

    const dist = levenshtein(q, n)
    if (dist > 0 && dist <= maxDist && dist < bestDist) {
      bestTitle = title
      bestDist = dist
    }
  }

  return bestTitle
}

export async function getSearchSuggestion({ query, type, year, items }) {
  const fromItems = getDidYouMeanSuggestion(query, items)
  if (fromItems || items?.length) return fromItems ?? null

  const trimmed = query?.trim() ?? ''
  if (trimmed.length < 5) return null

  const stub = trimmed.slice(0, Math.max(4, trimmed.length - 2))
  if (stub.length < 3 || stub.toLowerCase() === trimmed.toLowerCase()) return null

  try {
    const fallback = await searchTmdb({ query: stub, type, year })
    return getDidYouMeanSuggestion(trimmed, fallback.items)
  } catch {
    return null
  }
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
export async function searchTmdb({ query, type, year, page = 1 }) {
  const path = `/search/${type === 'all' ? 'multi' : type}`
  const params = {
    query,
    include_adult: 'false',
    page,
  }
  if (year && type === 'movie') params.year = year
  if (year && type === 'tv') params.first_air_date_year = year

  const data = await tmdbGet(path, params, SEARCH_ERROR)
  return {
    items: (data.results ?? []).map((item) =>
      normalizeItem(item, type === 'all' ? item.media_type : type),
    ),
    page: data.page ?? page,
    totalPages: data.total_pages ?? 1,
  }
}

function genreIds(value) {
  if (!value) return []
  const list = Array.isArray(value) ? value : [value]
  return list.map((entry) => entry?.id ?? entry).filter((id) => id != null)
}

/** Browse popular titles with optional year/genre/person in the TMDB URL (no search box text). */
async function discoverByMedia(
  mediaType,
  { year, genre, genres, excludeGenres, personId, page = 1 },
) {
  const params = {
    include_adult: 'false',
    page,
    sort_by: 'popularity.desc',
  }
  if (year && mediaType === 'movie') params.primary_release_year = year
  if (year && mediaType === 'tv') params.first_air_date_year = year

  const include = genreIds(genres?.length ? genres : genre)
  const exclude = genreIds(excludeGenres)
  // Pipe = OR for wants; comma = exclude any of these genres
  if (include.length) params.with_genres = include.join('|')
  if (exclude.length) params.without_genres = exclude.join(',')
  if (personId) params.with_people = personId

  const data = await tmdbGet(`/discover/${mediaType}`, params, SEARCH_ERROR)
  return {
    items: (data.results ?? []).map((item) => normalizeItem(item, mediaType)),
    page: data.page ?? page,
    totalPages: data.total_pages ?? 1,
  }
}

/** Discover wrapper: people are unsupported; “all” fetches movie + TV in parallel. */
export async function discoverTmdb({
  type,
  year,
  genre,
  genres,
  excludeGenres,
  personId,
  page = 1,
}) {
  if (type === 'person') {
    return { items: [], page: 1, totalPages: 0 }
  }

  const options = { year, genre, genres, excludeGenres, personId, page }

  if (type === 'all') {
    const [movies, shows] = await Promise.all([
      discoverByMedia('movie', options),
      discoverByMedia('tv', options),
    ])
    return {
      items: [...movies.items, ...shows.items],
      page,
      totalPages: Math.max(movies.totalPages, shows.totalPages),
    }
  }

  return discoverByMedia(type, options)
}

/** One TMDB page: search if there is a query, otherwise discover. */
export async function fetchTmdbPage({ query, type, year, genre, page = 1 }) {
  const trimmed = query?.trim() ?? ''
  if (trimmed) {
    return searchTmdb({ query: trimmed, type, year, page })
  }
  return discoverTmdb({ type, year, genre, page })
}

/** Up to 10 pages for “See all”, then the same client-side year/genre filters. */
export async function searchTmdbAll({ query, type, year, genre, maxPages = MAX_RESULT_PAGES }) {
  const first = await fetchTmdbPage({ query, type, year, genre, page: 1 })
  const pages = Math.min(first.totalPages, maxPages)

  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      fetchTmdbPage({ query, type, year, genre, page: i + 2 }),
    ),
  )

  const items = [first, ...rest].flatMap((r) => r.items)
  return applySearchFilters(items, { type, year, genre })
}

const genreCache = new Map()

/** Genre chips. Type “all” merges movie + TV. Lists are cached for the session. */
export async function loadGenres(type) {
  const key = type === 'tv' ? 'tv' : type === 'all' ? 'all' : 'movie'
  const cached = genreCache.get(key)
  if (cached) return cached

  const request = (async () => {
    if (key === 'all') {
      const [movies, shows] = await Promise.all([loadGenres('movie'), loadGenres('tv')])
      const byId = new Map()
      for (const genre of [...movies, ...shows]) {
        if (genre?.id != null) byId.set(genre.id, genre)
      }
      return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'))
    }

    const data = await tmdbGet(`/genre/${key}/list`, {}, 'Could not load genres.')
    return data.genres ?? []
  })().catch((err) => {
    genreCache.delete(key)
    throw err
  })

  genreCache.set(key, request)
  return request
}

export async function searchPeople(query) {
  const trimmed = String(query ?? '').trim()
  if (!trimmed) return []

  const data = await tmdbGet(
    '/search/person',
    {
      query: trimmed,
      include_adult: 'false',
      page: 1,
    },
    SEARCH_ERROR,
  )
  return (data.results ?? []).slice(0, 6).map((person) => ({
    id: person.id,
    name: person.name,
    profilePath: person.profile_path ?? null,
  }))
}
