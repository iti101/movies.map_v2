export const TYPE_OPTIONS = [
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV' },
  { id: 'all', label: 'All' },
]

export const STEPS = [
  {
    id: 'type',
    number: 1,
    label: 'Format',
    title: 'What are you in the mood for?',
    hint: 'Start with movies, TV, or both.',
  },
  {
    id: 'want',
    number: 2,
    label: 'Want',
    title: 'Anything you want to see?',
    hint: 'Pick genres to lean toward — or skip.',
  },
  {
    id: 'avoid',
    number: 3,
    label: "Don't want",
    title: 'Anything to leave out?',
    hint: 'Exclude genres you definitely don’t want.',
  },
  {
    id: 'person',
    number: 4,
    label: 'Who',
    title: 'Anyone specific?',
    hint: 'Optional — filter by an actor or director.',
  },
]

export const MAX_RANDOM_PAGE = 20

export function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function toggleGenre(list, genre) {
  return list.some((entry) => entry.id === genre.id)
    ? list.filter((entry) => entry.id !== genre.id)
    : [...list, genre]
}

export function namesList(list, empty = 'Any') {
  if (!list.length) return empty
  return list.map((entry) => entry.name).join(', ')
}

export function typeLabel(type) {
  return TYPE_OPTIONS.find((option) => option.id === type)?.label ?? 'Movies'
}
