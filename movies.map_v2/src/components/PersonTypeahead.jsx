import { useEffect, useId, useRef, useState } from 'react'
import { searchPeople } from '../API/tmdb.js'
import { useAsync } from '../hooks/useAsync.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'
import Button from './Button.jsx'
import Field from './Field.jsx'
import { fieldClass } from './field-class.js'
import StatusCopy from './StatusCopy.jsx'
import './PersonTypeahead.css'

export default function PersonTypeahead({ value, query, onQueryChange, onSelect, onClear }) {
  const fieldId = useId()
  const boxRef = useRef(null)
  const debouncedQuery = useDebouncedValue(query, 280)
  const trimmed = value ? '' : debouncedQuery.trim()
  const enabled = trimmed.length >= 2
  const { data, status } = useAsync(
    (signal) => (enabled ? searchPeople(trimmed, { signal }) : Promise.resolve([])),
    [trimmed, enabled],
    { keepPreviousData: true },
  )
  const [dismissedQuery, setDismissedQuery] = useState(null)
  const dismissed = dismissedQuery === trimmed
  const people = dismissed ? [] : (data ?? [])

  useEffect(() => {
    function onPointerDown(event) {
      if (!boxRef.current?.contains(event.target)) setDismissedQuery(trimmed)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [trimmed])

  const liveHint = !value && query.trim().length >= 2
  const showMatches = liveHint && people.length > 0
  const showLoading = liveHint && enabled && status === 'loading' && people.length === 0
  const showEmpty = liveHint && enabled && !dismissed && status === 'success' && people.length === 0

  return (
    <div className="typeahead" ref={boxRef}>
      {value ? (
        <div className={fieldClass('pill', 'typeahead__picked')}>
          <span>{value.name}</span>
          <Button
            variant="icon"
            round
            className="typeahead__clear"
            color="text-muted"
            fontSize="1.25rem"
            onClick={onClear}
            aria-label={`Clear ${value.name}`}
          >
            ×
          </Button>
        </div>
      ) : (
        <>
          <Field
            id={fieldId}
            variant="pill"
            className="typeahead__input"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Actor or director name"
            aria-label="Filter by actor or director"
            autoComplete="off"
          />
          <StatusCopy
            status={showLoading ? 'loading' : showEmpty ? 'empty' : undefined}
            loading="Searching…"
            empty="No people found."
          />
          {showMatches && (
            <ul className="typeahead__matches" role="listbox">
              {people.map((match) => (
                <li key={match.id}>
                  <button
                    type="button"
                    role="option"
                    onClick={() => {
                      onSelect(match)
                      setDismissedQuery(trimmed)
                    }}
                  >
                    {match.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
