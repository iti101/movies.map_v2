import { applySearchFilters, fetchTmdbPage, searchTmdb, searchTmdbAll } from './search.js'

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

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j]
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

export async function getSearchSuggestion({ query, type, year, items, signal }) {
  const fromItems = getDidYouMeanSuggestion(query, items)
  if (fromItems || items?.length) return fromItems ?? ''

  const trimmed = query?.trim() ?? ''
  if (trimmed.length < 5) return ''

  const stub = trimmed.slice(0, Math.max(4, trimmed.length - 2))
  if (stub.length < 3 || stub.toLowerCase() === trimmed.toLowerCase()) return ''

  try {
    const fallback = await searchTmdb({ query: stub, type, year, signal })
    return getDidYouMeanSuggestion(trimmed, fallback.items) ?? ''
  } catch {
    return ''
  }
}

/** First page plus a did-you-mean hint, with the same local year/genre filters as the UI. */
export async function searchPageWithSuggestion({ query, type, year, genre, signal } = {}) {
  const { items, totalPages } = await fetchTmdbPage({ query, type, year, genre, signal })
  return {
    items: applySearchFilters(items, { type, year, genre }),
    totalPages: totalPages || 1,
    suggestion: await getSearchSuggestion({ query, type, year, items, signal }),
  }
}

/** All pages plus a did-you-mean hint, matching searchPageWithSuggestion. */
export async function searchAllWithSuggestion({
  query,
  type,
  year,
  genre,
  seedItems,
  totalPages,
  maxPages,
  signal,
} = {}) {
  const items = await searchTmdbAll({
    query,
    type,
    year,
    genre,
    seedItems,
    totalPages,
    maxPages,
    signal,
  })
  return {
    items,
    suggestion: await getSearchSuggestion({ query, type, year, items, signal }),
  }
}
