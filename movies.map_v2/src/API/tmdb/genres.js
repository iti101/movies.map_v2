import { tmdbGet } from './client.js'
import { bothMovieAndTv } from './page.js'

const TMDB_GENRE = {
  movie: '/genre/movie/list',
  tv: '/genre/tv/list',
}

/** Genre chips. Type “all” merges movie + TV lists (there is no combined TMDB genre endpoint). */
export async function loadGenres(type, { signal } = {}) {
  if (type === 'all') {
    const [movies, shows] = await bothMovieAndTv((mediaType) => loadGenres(mediaType, { signal }))
    const byId = new Map()
    for (const genre of [...movies, ...shows]) {
      if (genre?.id != null) byId.set(genre.id, genre)
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'))
  }

  const path = type === 'tv' ? TMDB_GENRE.tv : TMDB_GENRE.movie
  const data = await tmdbGet(path, {}, { signal, errorMessage: 'Could not load genres.' })
  return data.genres ?? []
}
