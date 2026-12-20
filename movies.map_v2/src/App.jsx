import { useLayoutEffect, useState } from 'react'
import './App.css'
import { clearSession, loadSession, saveSession } from './API/novi.js'
import AuthModal from './components/AuthModal.jsx'
import NavBar from './components/NavBar.jsx'
import Typewriter from './components/Typewriter.jsx'
import { WatchlistProvider } from './context/WatchlistContext.jsx'
import { useAppOverlays } from './hooks/useAppOverlays.js'
import DetailPage from './pages/DetailPage.jsx'
import SearchResultsPage from './pages/SearchResultsPage.jsx'
import Randomizer from './pages/Randomizer.jsx'
import SearchSection from './pages/SearchSection.jsx'
import Watchlist from './pages/Watchlist.jsx'

/** Last chosen theme, defaulting to dark if nothing (or anything else) is stored. */
function getStoredTheme() {
  return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
}

/** Paint CSS variables on <html> and remember the choice for the next visit. */
function applyTheme(theme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme
  localStorage.setItem('theme', theme)
}

/**
 * Shell for the three snap pages plus results, detail, and watchlist overlays.
 * Overlay Back behavior lives in useAppOverlays (history.pushState / popstate).
 */
function App() {
  'use no memo'
  const [session, setSession] = useState(loadSession)
  const [authOpen, setAuthOpen] = useState(false)
  const [theme, setTheme] = useState(getStoredTheme)
  const {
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
  } = useAppOverlays(session, setAuthOpen)

  useLayoutEffect(() => {
    applyTheme(theme)
  }, [theme])

  function handleToggleAuth() {
    if (session.isLoggedIn) {
      clearSession()
      setSession({ isLoggedIn: false, token: null, user: null })
      clearWatchlistHistory()
      return
    }
    setAuthOpen(true)
  }

  function handleAuthenticated(next) {
    saveSession(next)
    setSession({ isLoggedIn: true, token: next.token, user: next.user })
  }

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  return (
    <WatchlistProvider userId={session.user?.id}>
      <div className="app" data-theme={theme}>
        <NavBar
          isLoggedIn={session.isLoggedIn}
          theme={theme}
          onToggleAuth={handleToggleAuth}
          onToggleTheme={handleToggleTheme}
          onNavigate={dismissOverlays}
          onOpenWatchlist={openWatchlist}
        />
        <main className="snap-container">
          <section id="home" className="snap-section snap-section-1">
            <Typewriter />
          </section>
          <section id="search" className="snap-section snap-section-2">
            <SearchSection onSeeAll={openResults} onSelect={openDetail} />
          </section>
          <section id="randomizer" className="snap-section snap-section-3">
            <Randomizer onSelect={openDetail} />
          </section>
        </main>
        {resultsSearch && (
          <SearchResultsPage search={resultsSearch} onBack={closeResults} onSelect={openDetail} />
        )}
        {watchlistOpen && session.isLoggedIn && (
          <Watchlist
            onBack={closeWatchlist}
            onSelect={openDetail}
            onFindTitle={handleFindTitle}
          />
        )}
        {detail && (
          <DetailPage
            key={`${detail.mediaType}-${detail.id}`}
            mediaType={detail.mediaType}
            id={detail.id}
            onBack={closeDetail}
            onOpen={openDetail}
            isLoggedIn={session.isLoggedIn}
            user={session.user}
            token={session.token}
            onRequestLogin={() => setAuthOpen(true)}
          />
        )}
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    </WatchlistProvider>
  )
}

export default App
