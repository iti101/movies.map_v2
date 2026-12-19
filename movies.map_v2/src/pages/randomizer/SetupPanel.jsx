import Button from '../../components/Button.jsx'
import ChipRow from '../../components/ChipRow.jsx'
import PersonField from './PersonField.jsx'
import { STEPS, TYPE_OPTIONS } from './constants.js'

export default function SetupPanel({
  step,
  stepIndex,
  isLastStep,
  type,
  onType,
  genres,
  activeWant,
  activeAvoid,
  onWant,
  onAvoid,
  person,
  onPerson,
  status,
  onBack,
  onNext,
}) {
  return (
    <section
      key={step.id}
      className="randomizer__panel"
      aria-labelledby={`randomizer-step-${step.id}`}
    >
      <div className="randomizer__panel-copy">
        <p className="randomizer__panel-kicker">
          Step {step.number} of {STEPS.length}
        </p>
        <h3 id={`randomizer-step-${step.id}`} className="randomizer__panel-title">
          {step.title}
        </h3>
        <p className="randomizer__panel-hint">{step.hint}</p>
      </div>

      <div className="randomizer__choices">
        {step.id === 'type' && (
          <ChipRow
            className="randomizer__chips"
            items={TYPE_OPTIONS}
            isActive={(option) => type === option.id}
            onSelect={(option) => onType(option.id)}
          />
        )}

        {(step.id === 'want' || step.id === 'avoid') && (
          <ChipRow
            className="randomizer__genre-row"
            items={genres}
            isActive={(genre) =>
              (step.id === 'want' ? activeWant : activeAvoid).some(
                (entry) => entry.id === genre.id,
              )
            }
            onSelect={step.id === 'want' ? onWant : onAvoid}
          />
        )}

        {step.id === 'person' && <PersonField person={person} onChange={onPerson} />}
      </div>

      <div className="randomizer__actions">
        {stepIndex > 0 && (
          <Button className="randomizer__action" onClick={onBack}>
            Back
          </Button>
        )}
        {!isLastStep && step.id !== 'type' && (
          <Button className="randomizer__action" onClick={onNext}>
            Skip
          </Button>
        )}
        <Button
          className="randomizer__action randomizer__action--primary"
          variant="solid"
          onClick={onNext}
          disabled={status === 'loading'}
        >
          {isLastStep
            ? status === 'loading'
              ? 'Rolling…'
              : 'Surprise me'
            : 'Continue'}
        </Button>
      </div>
    </section>
  )
}
