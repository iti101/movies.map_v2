import Button from '../../components/Button.jsx'
import MovieCard from '../../components/MovieCard.jsx'
import { STEPS } from './constants.js'

export default function ResultView({
  stepSummary,
  onGoToStep,
  status,
  error,
  pick,
  onSelect,
  canBrowse,
  onPrevious,
  onNextPick,
  onBack,
  onRoll,
}) {
  return (
    <section className="randomizer__result-view" aria-live="polite">
      <ul className="randomizer__summary">
        {STEPS.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              className="randomizer__summary-item"
              onClick={() => onGoToStep(entry.number - 1)}
            >
              <span className="randomizer__summary-step">{entry.number}</span>
              <span className="randomizer__summary-copy">
                <span className="randomizer__summary-label">{entry.label}</span>
                <span className="randomizer__summary-value">{stepSummary(entry.id)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="randomizer__result">
        {status === 'error' && (
          <p className="randomizer__message randomizer__message--error">{error}</p>
        )}

        {status === 'empty' && (
          <p className="randomizer__message">
            Nothing matched. Loosen a filter and try again.
          </p>
        )}

        {status === 'success' && pick && (
          <div className="randomizer__suggestion">
            <button
              type="button"
              className="randomizer__nav randomizer__nav--prev"
              aria-label="Previous suggestion"
              onClick={onPrevious}
              disabled={!canBrowse}
            >
              <span className="randomizer__nav-icon" aria-hidden="true" />
            </button>
            <ul className="randomizer__pick">
              <MovieCard item={pick} onSelect={onSelect} />
            </ul>
            <button
              type="button"
              className="randomizer__nav randomizer__nav--next"
              aria-label="Next suggestion"
              onClick={onNextPick}
              disabled={!canBrowse}
            >
              <span className="randomizer__nav-icon" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="randomizer__actions">
        <Button className="randomizer__action" onClick={onBack}>
          Adjust filters
        </Button>
        <Button
          className="randomizer__action randomizer__action--primary"
          variant="solid"
          onClick={onRoll}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Rolling…' : 'Surprise me again'}
        </Button>
      </div>
    </section>
  )
}
