import { tmdbGet } from './client.js'
import { normalizeItem } from './normalize.js'

const SEARCH_ERROR = 'Movie search failed. Check your API key and try again.'

function searchOptions(signal) {
  return { signal, errorMessage: SEARCH_ERROR }
}

export function pageParams(page, extra = {}) {
  return { include_adult: 'false', page, ...extra }
}

export function withYear(params, mediaType, year, movieKey) {
  if (!year) return params
  if (mediaType === 'movie') params[movieKey] = year
  if (mediaType === 'tv') params.first_air_date_year = year
  return params
}

export function bothMovieAndTv(run) {
  return Promise.all([run('movie'), run('tv')])
}

function toTmdbPage(data, page, items) {
  return {
    items,
    page: data.page ?? page,
    totalPages: data.total_pages ?? 1,
  }
}

function mapPage(data, page, fallbackType) {
  return toTmdbPage(
    data,
    page,
    (data.results ?? []).map((item) =>
      normalizeItem(item, fallbackType === 'all' ? item.media_type : fallbackType),
    ),
  )
}

export async function tmdbPage(path, params, page, fallbackType, signal) {
  const data = await tmdbGet(path, params, searchOptions(signal))
  return mapPage(data, page, fallbackType)
}
