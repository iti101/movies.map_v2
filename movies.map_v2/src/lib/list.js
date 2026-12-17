export function uniquePeople(people) {
  const seen = new Set()
  return people.filter((person) => {
    if (!person?.id || seen.has(person.id)) return false
    seen.add(person.id)
    return true
  })
}
