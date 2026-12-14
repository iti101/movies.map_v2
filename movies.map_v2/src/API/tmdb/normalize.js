export const IMAGE_BASE = 'https://image.tmdb.org/t/p'

export const MEDIA_LABELS = {
  movie: 'Movie',
  tv: 'TV',
  person: 'Person',
}

export function getImageUrl(path, size = 'w342') {
  if (!path) return null
  return `${IMAGE_BASE}/${size}${path}`
}

function getYear(date) {
  return date?.slice(0, 4) ?? null
}

/** Flatten TMDB’s movie/TV/person shapes into the fields MovieCard expects. */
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

export function mapPage(data, fallbackType, page) {
  return {
    items: (data.results ?? []).map((item) =>
      normalizeItem(item, fallbackType === 'all' ? item.media_type : fallbackType),
    ),
    page: data.page ?? page,
    totalPages: data.total_pages ?? 1,
  }
}
