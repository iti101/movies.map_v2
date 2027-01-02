import MediaImage from '../../components/MediaImage.jsx'
import ResultGrid from '../../components/ResultGrid.jsx'

export function DetailHero({ path, alt, empty, title, tagline, facts, children }) {
  return (
    <header className="detail__header">
      <MediaImage
        className="detail__poster"
        path={path}
        size="w500"
        alt={alt}
        empty={empty}
      />
      <div className="detail__intro">
        <h1 className="detail__title">{title}</h1>
        {tagline && <p className="detail__tagline">{tagline}</p>}
        <Facts facts={facts} />
        {children}
      </div>
    </header>
  )
}

export function Facts({ facts }) {
  const rows = facts.filter(Boolean)
  if (!rows.length) return null
  return (
    <dl className="detail__facts">
      {rows.map((row) => (
        <div key={row.label} className="detail__fact">
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Rating({ rating, voteCount }) {
  return (
    <div className="detail__rating-block">
      <p className="detail__kicker">User rating</p>
      {rating ? (
        <p className="detail__rating">
          <span className="detail__rating-score">{rating.toFixed(1)}</span>
          <span className="detail__muted">/ 10 · {voteCount.toLocaleString('en-US')} ratings</span>
        </p>
      ) : (
        <p className="detail__muted">Not rated yet</p>
      )}
    </div>
  )
}

export function Section({ title, children, extra }) {
  return (
    <section className="detail__section">
      <div className="detail__section-head">
        <h2 className="detail__section-title">{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  )
}

export function TrailerLink({ url }) {
  if (url) {
    return (
      <a className="detail__trailer" href={url} target="_blank" rel="noreferrer">
        Watch Trailer
      </a>
    )
  }
  return <span className="detail__trailer detail__trailer--disabled">No trailer yet</span>
}

export function Cast({ people, onOpen }) {
  if (!people?.length) return null
  return (
    <Section title="Cast">
      <ul className="detail__cast">
        {people.map((member) => (
          <li key={`${member.character}-${member.id}`}>
            <button
              type="button"
              className="detail__cast-card"
              onClick={() => onOpen({ mediaType: 'person', id: member.id })}
            >
              <MediaImage
                className="detail__cast-photo"
                path={member.profilePath}
                size="w185"
                alt={member.name}
                empty="No photo"
                lazy
              />
              <span className="detail__cast-name">{member.name}</span>
              {member.character && <span className="detail__muted">{member.character}</span>}
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Related({ title, items, onOpen, rows = false }) {
  if (!items?.length) return null
  return (
    <Section title={title}>
      <ResultGrid items={items} onSelect={onOpen} cards rows={rows} />
    </Section>
  )
}

export function LabeledSelect({ id, label, value, onChange, children }) {
  return (
    <label className="detail__region" htmlFor={id}>
      <span className="detail__kicker">{label}</span>
      <select id={id} className="detail__select" value={value} onChange={onChange}>
        {children}
      </select>
    </label>
  )
}
