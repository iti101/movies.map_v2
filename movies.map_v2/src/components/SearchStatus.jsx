export default function SearchStatus({ status, error, label }) {
  if (status === 'loading') return <p className="search-message">Searching…</p>
  if (status === 'error') {
    return <p className="search-message search-message-error">{error}</p>
  }
  if (status === 'empty') {
    return <p className="search-message">No results found for “{label}”.</p>
  }
  return null
}
