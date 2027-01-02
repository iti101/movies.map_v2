import { useState } from 'react'
import OverlayPage, { OverlayHeader } from '../components/OverlayPage.jsx'
import ResultGrid from '../components/ResultGrid.jsx'
import SearchStatus from '../components/SearchStatus.jsx'
import { getSearchLabel, getSearchSuggestion, searchTmdbAll } from '../API/tmdb.js'
import { useLoad } from '../hooks/useLoad.js'
import './SearchResultsPage.css'

/**
 * Full-screen “See all” overlay. Shows the first page immediately, then
 * replaces it with up to 10 TMDB pages. If that deeper fetch fails, keep the seed.
 */
function SearchResultsPage({ search, onBack, onSelect }) {
  const [source, setSource] = useState(search)
  const [suggestionQuery, setSuggestionQuery] = useState(null)
  if (search !== source) {
    setSource(search)
    setSuggestionQuery(null)
  }
  const activeSearch = suggestionQuery
    ? { ...search, query: suggestionQuery, results: [] }
    : search
  const seeded = activeSearch.results ?? []

  const { data, status, error } = useLoad(
    async () => {
      const items = await searchTmdbAll({
        query: activeSearch.query,
        type: activeSearch.type,
        year: activeSearch.year,
        genre: activeSearch.genre,
      })
      const suggestion =
        (await getSearchSuggestion({
          query: activeSearch.query,
          type: activeSearch.type,
          year: activeSearch.year,
          items,
        })) ?? ''
      return { items, suggestion }
    },
    [activeSearch],
    { empty: { items: seeded, suggestion: '' } },
  )

  const results = data?.items ?? seeded
  const suggestion = data?.suggestion ?? ''
  const displayStatus =
    results.length && (status === 'loading' || status === 'error') ? 'success' : status

  const label = getSearchLabel(activeSearch)
  const count = results.length
  const summary =
    count > 0
      ? `${count} result${count === 1 ? '' : 's'} for “${label}”`
      : `Results for “${label}”`

  return (
    <OverlayPage
      as="main"
      className="results-page"
      contentClass="results-page__inner"
      onBack={onBack}
    >
      <OverlayHeader size="hero" title="Results" lede={summary} />

      <SearchStatus
        status={displayStatus}
        error={error}
        label={label}
        suggestion={suggestion}
        onAcceptSuggestion={setSuggestionQuery}
      />

      {count > 0 && (
        <ResultGrid items={results} onSelect={onSelect} className="results-page__grid" />
      )}
    </OverlayPage>
  )
}

export default SearchResultsPage
