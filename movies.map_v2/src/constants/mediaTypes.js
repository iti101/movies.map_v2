export const MEDIA_TYPE_OPTIONS = {
  all: { id: 'all', label: 'All' },
  movie: { id: 'movie', label: 'Movies' },
  tv: { id: 'tv', label: 'TV' },
  person: { id: 'person', label: 'People' },
}

export const SEARCH_TYPE_OPTIONS = [
  MEDIA_TYPE_OPTIONS.all,
  MEDIA_TYPE_OPTIONS.movie,
  MEDIA_TYPE_OPTIONS.tv,
  MEDIA_TYPE_OPTIONS.person,
]

export const RANDOMIZER_TYPE_OPTIONS = [
  MEDIA_TYPE_OPTIONS.movie,
  MEDIA_TYPE_OPTIONS.tv,
  MEDIA_TYPE_OPTIONS.all,
]
