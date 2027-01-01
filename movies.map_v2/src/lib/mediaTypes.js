/** Chip labels for movie / TV / all / person filters. */
export const MEDIA_TYPE_CHIPS = {
  movie: { id: 'movie', label: 'Movies' },
  tv: { id: 'tv', label: 'TV' },
  all: { id: 'all', label: 'All' },
  person: { id: 'person', label: 'People' },
}

/** Search chips include People. Order matches the search bar. */
export const SEARCH_TYPE_OPTIONS = [
  MEDIA_TYPE_CHIPS.all,
  MEDIA_TYPE_CHIPS.movie,
  MEDIA_TYPE_CHIPS.tv,
  MEDIA_TYPE_CHIPS.person,
]

/** Discover has no people endpoint. Order matches the randomizer format step. */
export const DISCOVER_TYPE_OPTIONS = [
  MEDIA_TYPE_CHIPS.movie,
  MEDIA_TYPE_CHIPS.tv,
  MEDIA_TYPE_CHIPS.all,
]

export function mediaTypeLabel(id) {
  return MEDIA_TYPE_CHIPS[id]?.label ?? MEDIA_TYPE_CHIPS.movie.label
}
