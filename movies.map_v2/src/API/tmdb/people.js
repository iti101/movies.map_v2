import { searchTmdb } from './search.js'

export async function searchPeople(query, { signal } = {}) {
  const trimmed = String(query ?? '').trim()
  if (!trimmed) return []

  const { items } = await searchTmdb({ query: trimmed, type: 'person', signal })
  return items.slice(0, 6).map((person) => ({
    id: person.id,
    name: person.title,
    profilePath: person.imagePath ?? null,
  }))
}
