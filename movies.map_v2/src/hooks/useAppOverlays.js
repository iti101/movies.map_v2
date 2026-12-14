import { useEffect, useState } from 'react'
import { scrollToSection } from '../scrollToSection.js'

function currentState() {
  return window.history.state ?? {}
}

function pushState(patch, replace = false) {
  const next = replace ? patch : { ...currentState(), ...patch }
  window.history[replace ? 'replaceState' : 'pushState'](next, '')
}

function closeViaHistory(flag, fallback) {
  if (currentState()[flag]) {
    window.history.back()
  } else {
    fallback()
  }
}

/**
 * Overlay open/close is a history.pushState / popstate pair so Back works.
 * Results replace history state; detail and watchlist merge into it.
 */
export function useAppOverlays(session, setAuthOpen) {
  const [resultsSearch, setResultsSearch] = useState(null)
  const [detail, setDetail] = useState(null)
  const [watchlistOpen, setWatchlistOpen] = useState(false)

  function openResults(search) {
    setResultsSearch(search)
    window.history.pushState({ results: true }, '')
  }

  function closeResults() {
    closeViaHistory('results', () => setResultsSearch(null))
  }

  function openDetail(item) {
    if (!item?.id || !item.mediaType) return
    const next = { mediaType: item.mediaType, id: item.id }
    setDetail(next)
    pushState({ detail: next })
  }

  function closeDetail() {
    closeViaHistory('detail', () => setDetail(null))
  }

  function openWatchlist() {
    if (!session.isLoggedIn) {
      setAuthOpen(true)
      return
    }
    setWatchlistOpen(true)
    if (!currentState().watchlist) {
      pushState({ watchlist: true })
    }
  }

  function closeWatchlist() {
    closeViaHistory('watchlist', () => setWatchlistOpen(false))
  }

  function dismissOverlays() {
    setResultsSearch(null)
    setDetail(null)
    setWatchlistOpen(false)
    const state = currentState()
    if (state.results || state.detail || state.watchlist) {
      window.history.replaceState({}, '')
    }
  }

  function clearWatchlistHistory() {
    setWatchlistOpen(false)
    if (currentState().watchlist) {
      const next = { ...currentState() }
      delete next.watchlist
      window.history.replaceState(next, '')
    }
  }

  function handleFindTitle() {
    closeWatchlist()
    window.setTimeout(() => scrollToSection('search'), 0)
  }

  useEffect(() => {
    function onPopState() {
      const state = window.history.state
      setDetail(state?.detail ?? null)
      setWatchlistOpen(Boolean(state?.watchlist))
      if (!state?.results) setResultsSearch(null)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return {
    resultsSearch,
    detail,
    watchlistOpen,
    openResults,
    closeResults,
    openDetail,
    closeDetail,
    openWatchlist,
    closeWatchlist,
    dismissOverlays,
    clearWatchlistHistory,
    handleFindTitle,
  }
}
