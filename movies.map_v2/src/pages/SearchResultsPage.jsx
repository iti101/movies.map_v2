import { useEffect, useState } from 'react'
import Button from '../components/Button.jsx'
import DidYouMean from '../components/DidYouMean.jsx'
import MovieCard from '../components/MovieCard.jsx'
import SearchStatus from '../components/SearchStatus.jsx'
import { getSearchLabel, getSearchSuggestion, searchTmdbAll } from '../API/tmdb.js'
import './SearchResultsPage.css'

function ResultsBody({ search, onSelect, onSuggestion }) {
  const preseeded = search.results ?? []
  const [results, setResults] = useState(preseeded)
  const [status, setStatus] = useState(preseeded.length ? 'success' : 'loading')
  const [error, setError] = useState('')
  const [suggestion, setSuggestion] = useState('')

  useEffect(() => {
    let cancelled = false

    searchTmdbAll({
      query: search.query,
      type: search.type,
      year: search.year,
      genre: search.genre,
    })
      .then(async (items) => {
        if (cancelled) return
        setResults(items)
        setStatus(items.length === 0 ? 'empty' : 'success')
        const nextSuggestion = await getSearchSuggestion({
          query: search.query,
          type: search.type,
          year: search.year,
          items,
        })
        if (!cancelled) setSuggestion(nextSuggestion ?? '')
      })
      .catch((err) => {
        if (cancelled || preseeded.length) return
        setStatus('error')
        setError(err.message || 'Something went wrong.')
      })

    return () => {
      cancelled = true
    }
  }, [search, preseeded.length])

  const label = getSearchLabel(search)
  const count = results.length
  const summary =
    count > 0
      ? `${count} result${count === 1 ? '' : 's'} for “${label}”`
      : `Results for “${label}”`

  return (
    <>
      <header className="results-page__header">
        <h1 className="results-page__title">Results</h1>
        <p className="results-page__query">{summary}</p>
      </header>

      <SearchStatus status={status} error={error} label={label} />

      {(status === 'empty' || status === 'success') && (
        <DidYouMean suggestion={suggestion} onAccept={onSuggestion} />
      )}

      {count > 0 && (
        <ul className="search-grid results-page__grid">
          {results.map((item) => (
            <MovieCard key={`${item.mediaType}-${item.id}`} item={item} onSelect={onSelect} />
          ))}
        </ul>
      )}
    </>
  )
}

/**
 * Full-screen “See all” overlay. Shows the first page immediately, then
 * replaces it with up to 10 TMDB pages. If that deeper fetch fails, keep the seed.
 */
function SearchResultsPage({ search, onBack, onSelect }) {
  const [activeSearch, setActiveSearch] = useState(search)
  const searchKey = `${activeSearch.query}|${activeSearch.type}|${activeSearch.year}|${activeSearch.genre?.id ?? ''}`

  return (
    <main className="results-page">
      <div className="results-page__inner">
        <Button className="results-page__back" onClick={onBack}>
          Back
        </Button>
        <ResultsBody
          key={searchKey}
          search={activeSearch}
          onSelect={onSelect}
          onSuggestion={(nextQuery) =>
            setActiveSearch({ ...activeSearch, query: nextQuery, results: [] })
          }
        />
      </div>
    </main>
  )
}

export default SearchResultsPage
