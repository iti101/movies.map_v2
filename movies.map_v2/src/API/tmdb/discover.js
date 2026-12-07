import { bothMovieAndTv, pageParams, tmdbPage, withYear } from './page.js'

const TMDB_DISCOVER = {
  movie: '/discover/movie',
  tv: '/discover/tv',
}

function genreIds(value) {
  if (!value) return []
  const list = Array.isArray(value) ? value : [value]
  return list.map((entry) => entry?.id ?? entry).filter((id) => id != null)
}

/** Browse popular titles with optional year/genre/person in the TMDB URL (no search box text). */
async function discoverByMedia(
  mediaType,
  { year, genre, genres, excludeGenres, personId, page = 1, signal },
) {
  const params = withYear(
    pageParams(page, { sort_by: 'popularity.desc' }),
    mediaType,
    year,
    'primary_release_year',
  )

  const include = genreIds(genres?.length ? genres : genre)
  const exclude = genreIds(excludeGenres)
  // Pipe = OR for wants; comma = exclude any of these genres
  if (include.length) params.with_genres = include.join('|')
  if (exclude.length) params.without_genres = exclude.join(',')
  if (personId) params.with_people = String(personId)

  return tmdbPage(TMDB_DISCOVER[mediaType], params, page, mediaType, signal)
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
  signal,
} = {}) {
  if (type === 'person') {
    return { items: [], page: 1, totalPages: 0 }
  }

  const options = { year, genre, genres, excludeGenres, personId, page, signal }

  if (type === 'all') {
    const [movies, shows] = await bothMovieAndTv((mediaType) => discoverByMedia(mediaType, options))
    return {
      items: [...movies.items, ...shows.items],
      page,
      totalPages: Math.max(movies.totalPages, shows.totalPages),
    }
  }

  return discoverByMedia(type, options)
}
