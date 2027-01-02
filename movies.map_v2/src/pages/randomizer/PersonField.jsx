import { useEffect, useId, useRef, useState } from 'react'
import { searchPeople } from '../../API/tmdb.js'
import { useLoad } from '../../hooks/useLoad.js'

const EMPTY_MATCHES = []

/** Debounced people search used on the Randomizer “Who” step. */
export default function PersonField({ person, onChange }) {
  const personFieldId = useId()
  const personBoxRef = useRef(null)
  const [personQuery, setPersonQuery] = useState('')
  const [dismissed, setDismissed] = useState(false)
  const trimmed = personQuery.trim()
  const searching = !person && trimmed.length >= 2
  const { data: personMatches, status: loadStatus } = useLoad(
    () => searchPeople(trimmed),
    [trimmed],
    { enabled: searching, delay: 280, empty: EMPTY_MATCHES },
  )
  const matches = personMatches ?? EMPTY_MATCHES
  const personStatus = !searching
    ? 'idle'
    : loadStatus === 'loading'
      ? 'loading'
      : matches.length
        ? 'ready'
        : 'empty'

  useEffect(() => {
    function onPointerDown(event) {
      if (!personBoxRef.current?.contains(event.target)) setDismissed(true)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function handleQueryChange(event) {
    setPersonQuery(event.target.value)
    setDismissed(false)
  }

  function selectPerson(match) {
    onChange(match)
    setPersonQuery(match.name)
  }

  function clearPerson() {
    onChange(null)
    setPersonQuery('')
  }

  return (
    <div className="randomizer__person" ref={personBoxRef}>
      {person ? (
        <div className="randomizer__person-picked">
          <span>{person.name}</span>
          <button
            type="button"
            className="randomizer__person-clear"
            onClick={clearPerson}
            aria-label={`Clear ${person.name}`}
          >
            ×
          </button>
        </div>
      ) : (
        <>
          <input
            id={personFieldId}
            className="randomizer__person-input"
            type="search"
            value={personQuery}
            onChange={handleQueryChange}
            placeholder="Actor or director name"
            aria-label="Filter by actor or director"
            autoComplete="off"
          />
          {personStatus === 'loading' && (
            <p className="randomizer__person-hint">Searching…</p>
          )}
          {personStatus === 'empty' && (
            <p className="randomizer__person-hint">No people found.</p>
          )}
          {!dismissed && matches.length > 0 && (
            <ul className="randomizer__person-matches" role="listbox">
              {matches.map((match) => (
                <li key={match.id}>
                  <button
                    type="button"
                    role="option"
                    onClick={() => selectPerson(match)}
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
