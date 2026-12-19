import { useEffect, useId, useRef, useState } from 'react'
import { searchPeople } from '../../API/tmdb.js'

/** Debounced people search used on the Randomizer “Who” step. */
export default function PersonField({ person, onChange }) {
  const personFieldId = useId()
  const personBoxRef = useRef(null)
  const [personQuery, setPersonQuery] = useState('')
  const [personMatches, setPersonMatches] = useState([])
  const [personStatus, setPersonStatus] = useState('idle')

  useEffect(() => {
    if (person) return undefined

    const trimmed = personQuery.trim()
    if (trimmed.length < 2) return undefined

    let cancelled = false
    const timer = window.setTimeout(() => {
      searchPeople(trimmed)
        .then((matches) => {
          if (cancelled) return
          setPersonMatches(matches)
          setPersonStatus(matches.length ? 'ready' : 'empty')
        })
        .catch(() => {
          if (cancelled) return
          setPersonMatches([])
          setPersonStatus('empty')
        })
    }, 280)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [personQuery, person])

  useEffect(() => {
    function onPointerDown(event) {
      if (!personBoxRef.current?.contains(event.target)) {
        setPersonMatches([])
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function handleQueryChange(event) {
    const next = event.target.value
    setPersonQuery(next)
    if (next.trim().length < 2) {
      setPersonMatches([])
      setPersonStatus('idle')
    } else {
      setPersonStatus('loading')
    }
  }

  function selectPerson(match) {
    onChange(match)
    setPersonQuery(match.name)
    setPersonMatches([])
    setPersonStatus('idle')
  }

  function clearPerson() {
    onChange(null)
    setPersonQuery('')
    setPersonMatches([])
    setPersonStatus('idle')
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
          {personStatus === 'empty' && personQuery.trim().length >= 2 && (
            <p className="randomizer__person-hint">No people found.</p>
          )}
          {personMatches.length > 0 && (
            <ul className="randomizer__person-matches" role="listbox">
              {personMatches.map((match) => (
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
