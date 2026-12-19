export default function StepNav({ steps, stepIndex, phase, onGoToStep }) {
  return (
    <nav className="randomizer__steps" aria-label="Filter steps">
      {steps.map((entry, index) => {
        const done = index < stepIndex || phase === 'result'
        const current = phase === 'setup' && index === stepIndex
        return (
          <button
            key={entry.id}
            type="button"
            className={[
              'randomizer__step',
              current && 'randomizer__step--current',
              done && 'randomizer__step--done',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => onGoToStep(index)}
            aria-current={current ? 'step' : undefined}
          >
            <span className="randomizer__step-number" aria-hidden="true">
              {entry.number}
            </span>
            <span className="randomizer__step-label">{entry.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
