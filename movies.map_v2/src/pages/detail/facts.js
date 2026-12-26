/** One definition-list row, or null when there is nothing to show. */
export function fact(label, value) {
  return value ? { label, value } : null
}

/** Joined names with Genre / Genres (or Director / Directors) labelling. */
export function namesFact(names, singular, plural = `${singular}s`) {
  if (!names?.length) return null
  return fact(names.length > 1 ? plural : singular, names.join(', '))
}
