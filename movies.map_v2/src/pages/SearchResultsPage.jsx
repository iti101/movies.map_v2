import { useEffect, useState } from 'react'
import Button from '../components/Button.jsx'
import ResultGrid from '../components/ResultGrid.jsx'
import SearchStatus from '../components/SearchStatus.jsx'
import { getSearchLabel, getSearchSuggestion, searchTmdbAll } from '../API/tmdb.js'
import './SearchResultsPage.css'

/**
 * Full-screen “See all” overlay. Shows the first page immediately, then
 * replaces it with up to 10 TMDB pages. If that deeper fetch fails, keep the seed.
 */
function SearchResultsPage({ search, onBack, onSelect }) {
  const [activeSearch, setActiveSearch] = useState(search)
  const seeded = activeSearch.results ?? []
  const [results, setResults] = useState(seeded)
  const [status, setStatus] = useState(seeded.length ? 'success' : 'loading')
  const [error, setError] = useState('')
  const [suggestion, setSuggestion] = useState('')

  useEffect(() => {
    setActiveSearch(search)
  }, [search])

  useEffect(() => {
    let cancelled = false
    const preseeded = activeSearch.results ?? []

    setResults(preseeded)
    setStatus(preseeded.length ? 'success' : 'loading')
    setError('')
    setSuggestion('')

    searchTmdbAll({
      query: activeSearch.query,
      type: activeSearch.type,
      year: activeSearch.year,
      genre: activeSearch.genre,
    })
      .then(async (items) => {
        if (cancelled) return
        setResults(items)
        setStatus(items.length === 0 ? 'empty' : 'success')
        const nextSuggestion = await getSearchSuggestion({
          query: activeSearch.query,
          type: activeSearch.type,
          year: activeSearch.year,
          items,
        })
        if (!cancelled) setSuggestion(nextSuggestion ?? '')
      })
      .catch((err) => {
        if (cancelled || preseeded.length) return
        setStatus('error')
        setError(err.message || 'Something went wrong.')
      })

    return () => { cancelled = true }
  }, [activeSearch])

  const label = getSearchLabel(activeSearch)
  const count = results.length
  const summary =
    count > 0
      ? `${count} result${count === 1 ? '' : 's'} for “${label}”`
      : `Results for “${label}”`

  return (
    <main className="results-page">
      <div className="results-page__inner">
        <Button className="results-page__back" onClick={onBack}>
          Back
        </Button>

        <header className="results-page__header">
          <h1 className="results-page__title">Results</h1>
          <p className="results-page__query">{summary}</p>
        </header>

        <SearchStatus
          status={status}
          error={error}
          label={label}
          suggestion={suggestion}
          onAcceptSuggestion={(nextQuery) =>
            setActiveSearch({ ...activeSearch, query: nextQuery, results: [] })
          }
        />

        {count > 0 && (
          <ResultGrid items={results} onSelect={onSelect} className="results-page__grid" />
        )}
      </div>
    </main>
  )
}

export default SearchResultsPage
