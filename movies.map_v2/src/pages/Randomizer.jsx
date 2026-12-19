import { useState } from 'react'
import { discoverTmdb } from '../API/tmdb.js'
import { useGenres } from '../hooks/useGenres.js'
import './Randomizer.css'
import ResultView from './randomizer/ResultView.jsx'
import SetupPanel from './randomizer/SetupPanel.jsx'
import StepNav from './randomizer/StepNav.jsx'
import {
  MAX_RANDOM_PAGE,
  STEPS,
  namesList,
  randomInt,
  toggleGenre,
  typeLabel,
} from './randomizer/constants.js'

/**
 * Guided pick: wizard setup, then a result card from TMDB discover.
 * Step UI lives in `randomizer/` so this file only owns filter state and rolling.
 */
function Randomizer({ onSelect }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] = useState('setup')
  const [type, setType] = useState('movie')
  const [wantGenres, setWantGenres] = useState([])
  const [avoidGenres, setAvoidGenres] = useState([])
  const [person, setPerson] = useState(null)
  const [pool, setPool] = useState([])
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1
  const pick = pool[index] ?? null
  const canBrowse = pool.length > 1
  const hasResult = phase === 'result' && Boolean(pick)
  const genres = useGenres(type)
  const knownGenreIds = new Set(genres.map((genre) => genre.id))
  const activeWant = genres.length
    ? wantGenres.filter((genre) => knownGenreIds.has(genre.id))
    : wantGenres
  const activeAvoid = genres.length
    ? avoidGenres.filter((genre) => knownGenreIds.has(genre.id))
    : avoidGenres

  function resetPick() {
    setPool([])
    setIndex(0)
    setStatus('idle')
    setError('')
    setPhase('setup')
  }

  function changeType(next) {
    if (next === type) return
    setType(next)
    resetPick()
  }

  function changePerson(next) {
    if (next?.id === person?.id) return
    setPerson(next)
    resetPick()
  }

  async function roll() {
    setStatus('loading')
    setError('')

    const filters = {
      type,
      genres: activeWant,
      excludeGenres: activeAvoid,
      personId: person?.id,
    }

    try {
      const first = await discoverTmdb({ ...filters, page: 1 })
      const lastPage = Math.min(Math.max(first.totalPages || 1, 1), MAX_RANDOM_PAGE)
      const page = randomInt(1, lastPage)
      const { items } = page === 1 ? first : await discoverTmdb({ ...filters, page })

      if (!items.length) {
        setPool([])
        setIndex(0)
        setStatus('empty')
        setPhase('result')
        return
      }

      setPool(items)
      setIndex(randomInt(0, items.length - 1))
      setStatus('success')
      setPhase('result')
    } catch (err) {
      setPool([])
      setIndex(0)
      setStatus('error')
      setError(err.message || 'Something went wrong.')
      setPhase('result')
    }
  }

  function goToStep(nextIndex) {
    setStepIndex(Math.max(0, Math.min(STEPS.length - 1, nextIndex)))
    setPhase('setup')
  }

  function goNext() {
    if (isLastStep) {
      roll()
      return
    }
    setStepIndex((current) => current + 1)
  }

  function goBack() {
    if (phase === 'result') {
      setPhase('setup')
      setStepIndex(STEPS.length - 1)
      return
    }
    setStepIndex((current) => Math.max(0, current - 1))
  }

  function showPrevious() {
    if (!canBrowse) return
    setIndex((current) => (current - 1 + pool.length) % pool.length)
  }

  function showNext() {
    if (!canBrowse) return
    setIndex((current) => (current + 1) % pool.length)
  }

  function handleWant(genre) {
    setWantGenres((current) => toggleGenre(current, genre))
    setAvoidGenres((current) => current.filter((entry) => entry.id !== genre.id))
    resetPick()
  }

  function handleAvoid(genre) {
    setAvoidGenres((current) => toggleGenre(current, genre))
    setWantGenres((current) => current.filter((entry) => entry.id !== genre.id))
    resetPick()
  }

  function stepSummary(stepId) {
    if (stepId === 'type') return typeLabel(type)
    if (stepId === 'want') return namesList(activeWant, 'Open to anything')
    if (stepId === 'avoid') return namesList(activeAvoid, 'Nothing excluded')
    if (stepId === 'person') return person?.name || 'No one specific'
    return ''
  }

  return (
    <div className={`randomizer${hasResult ? ' randomizer--has-pick' : ''}`}>
      <header className="randomizer__intro">
        <h2 className="randomizer__title">Randomizer</h2>
        <p className="randomizer__lead">
          {hasResult
            ? 'Here’s a pick from your filters. Browse nearby titles or roll again.'
            : 'Answer a few quick prompts — then we’ll surprise you.'}
        </p>
      </header>

      <StepNav
        steps={STEPS}
        stepIndex={stepIndex}
        phase={phase}
        onGoToStep={goToStep}
      />

      {phase === 'setup' ? (
        <SetupPanel
          step={step}
          stepIndex={stepIndex}
          isLastStep={isLastStep}
          type={type}
          onType={changeType}
          genres={genres}
          activeWant={activeWant}
          activeAvoid={activeAvoid}
          onWant={handleWant}
          onAvoid={handleAvoid}
          person={person}
          onPerson={changePerson}
          status={status}
          onBack={goBack}
          onNext={goNext}
        />
      ) : (
        <ResultView
          stepSummary={stepSummary}
          onGoToStep={goToStep}
          status={status}
          error={error}
          pick={pick}
          onSelect={onSelect}
          canBrowse={canBrowse}
          onPrevious={showPrevious}
          onNextPick={showNext}
          onBack={goBack}
          onRoll={roll}
        />
      )}
    </div>
  )
}

export default Randomizer
