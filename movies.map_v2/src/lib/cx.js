/** Join class names, ignoring falsy values. */
export function cx(...values) {
  return values.flat(Infinity).filter(Boolean).join(' ')
}
