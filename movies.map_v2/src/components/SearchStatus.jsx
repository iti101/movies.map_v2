import DidYouMean from './DidYouMean.jsx'

/** Shared loading / error / empty copy plus optional Did you mean. */
export default function SearchStatus({
  status,
  error,
  label,
  suggestion,
  onAcceptSuggestion,
}) {
  return (
    <>
      {status === 'loading' && <p className="search-message">Searching…</p>}
      {status === 'error' && (
        <p className="search-message search-message-error">{error}</p>
      )}
      {status === 'empty' && (
        <p className="search-message">No results found for “{label}”.</p>
      )}
      {(status === 'empty' || status === 'success') && (
        <DidYouMean suggestion={suggestion} onAccept={onAcceptSuggestion} />
      )}
    </>
  )
}
