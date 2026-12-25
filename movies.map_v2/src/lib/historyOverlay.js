/** Merge a patch into the current history state (results / detail / watchlist). */
export function pushOverlayState(patch) {
  window.history.pushState({ ...(window.history.state ?? {}), ...patch }, '')
}

export function replaceOverlayState(next = {}) {
  window.history.replaceState(next, '')
}

/** Prefer history.back() so popstate clears the overlay; otherwise hide it directly. */
export function closeOverlay(flag, onCleared) {
  if (window.history.state?.[flag]) {
    window.history.back()
  } else {
    onCleared()
  }
}
