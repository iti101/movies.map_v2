export const MEDIA_LABELS = {
  movie: 'Movie',
  tv: 'TV',
  person: 'Person',
}

export function mediaKey(item) {
  return `${item.mediaType}-${item.id}`
}

export function mediaRef(item) {
  return { mediaType: item.mediaType, id: item.id }
}

export function personRef(id) {
  return { mediaType: 'person', id }
}

export function sameMedia(a, b) {
  return Boolean(
    a &&
      b &&
      a.mediaType === b.mediaType &&
      Number(a.id) === Number(b.id),
  )
}

const MEDIA_TYPE_OPTIONS = {
  all: { id: 'all', label: 'All' },
  movie: { id: 'movie', label: 'Movies' },
  tv: { id: 'tv', label: 'TV' },
  person: { id: 'person', label: 'People' },
}

function typeChips(...ids) {
  return ids.map((id) => MEDIA_TYPE_OPTIONS[id])
}

/** Search chips: All first, plus People. Randomizer: Movies first, no People. */
export const SEARCH_TYPES = typeChips('all', 'movie', 'tv', 'person')
export const RANDOMIZER_TYPES = typeChips('movie', 'tv', 'all')

export function mediaTypeLabel(id, fallback = MEDIA_TYPE_OPTIONS.movie.label) {
  return MEDIA_TYPE_OPTIONS[id]?.label ?? fallback
}
