import { formatDate, formatRuntime, uniquePeople } from '../../lib/format.js'
import { Cast, Facts, Rating, Related, Section } from './blocks.jsx'
import MediaImage from './MediaImage.jsx'
import Reviews from './Reviews.jsx'
import SeasonEpisodes from './SeasonEpisodes.jsx'
import WatchlistButton from './WatchlistButton.jsx'
import WhereToWatch from './WhereToWatch.jsx'

function TrailerLink({ url }) {
  if (url) {
    return (
      <a className="detail__trailer" href={url} target="_blank" rel="noreferrer">
        Watch Trailer
      </a>
    )
  }
  return <span className="detail__trailer detail__trailer--disabled">No trailer yet</span>
}

function TitleHero({ item, facts, isLoggedIn, onRequestLogin }) {
  return (
    <header className="detail__header">
      <MediaImage
        className="detail__poster"
        path={item.posterPath}
        size="w500"
        alt={`${item.title} poster`}
        empty="No poster"
      />
      <div className="detail__intro">
        <h1 className="detail__title">{item.title}</h1>
        {item.tagline && <p className="detail__tagline">{item.tagline}</p>}
        <Facts facts={facts} />
        <div className="detail__actions">
          <Rating rating={item.rating} voteCount={item.voteCount} />
          <div className="detail__cta">
            <WatchlistButton item={item} isLoggedIn={isLoggedIn} onRequestLogin={onRequestLogin} />
            <TrailerLink url={item.trailerUrl} />
          </div>
        </div>
      </div>
    </header>
  )
}

function MediaLayout({
  item,
  facts,
  people,
  relatedTitle,
  relatedRows = false,
  extra,
  onOpen,
  isLoggedIn,
  user,
  token,
  onRequestLogin,
}) {
  return (
    <>
      <TitleHero item={item} facts={facts} isLoggedIn={isLoggedIn} onRequestLogin={onRequestLogin} />
      <Section title="Storyline">
        <p className="detail__text">{item.overview || 'No synopsis available yet.'}</p>
      </Section>
      <Cast people={people} onOpen={onOpen} />
      {extra}
      <WhereToWatch title={item.title} watchByRegion={item.watch} />
      <Reviews
        key={`${item.mediaType}-${item.id}`}
        item={item}
        isLoggedIn={isLoggedIn}
        user={user}
        token={token}
        onRequestLogin={onRequestLogin}
      />
      <Related title={relatedTitle} items={item.similar} onOpen={onOpen} rows={relatedRows} />
    </>
  )
}

export function TvView({ item, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const date = formatDate(item.firstAirDate)
  const facts = [
    date && { label: 'First aired', value: date },
    item.genres.length > 0 && {
      label: item.genres.length > 1 ? 'Genres' : 'Genre',
      value: item.genres.join(', '),
    },
    item.createdBy.length > 0 && { label: 'Created by', value: item.createdBy.join(', ') },
  ].filter(Boolean)

  return (
    <MediaLayout
      item={item}
      facts={facts}
      people={uniquePeople([...(item.directors ?? []), ...item.cast])}
      relatedTitle="Similar titles"
      relatedRows
      extra={<SeasonEpisodes showId={item.id} seasons={item.seasons ?? []} />}
      onOpen={onOpen}
      isLoggedIn={isLoggedIn}
      user={user}
      token={token}
      onRequestLogin={onRequestLogin}
    />
  )
}

export function TitleView({ item, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const date = formatDate(item.releaseDate)
  const directors = item.directors ?? []
  const runtime = formatRuntime(item.runtime)
  const facts = [
    date && { label: 'Release date', value: date },
    directors.length > 0 && {
      label: directors.length > 1 ? 'Directors' : 'Director',
      value: directors.join(', '),
    },
    runtime && { label: 'Runtime', value: runtime },
    item.genres.length > 0 && {
      label: item.genres.length > 1 ? 'Genres' : 'Genre',
      value: item.genres.join(', '),
    },
  ].filter(Boolean)

  return (
    <MediaLayout
      item={item}
      facts={facts}
      people={item.cast}
      relatedTitle="Similar movies"
      onOpen={onOpen}
      isLoggedIn={isLoggedIn}
      user={user}
      token={token}
      onRequestLogin={onRequestLogin}
    />
  )
}

export function PersonView({ person, onOpen }) {
  const facts = [
    person.birthday && { label: 'Born', value: formatDate(person.birthday) },
    person.deathday && { label: 'Died', value: formatDate(person.deathday) },
    person.placeOfBirth && { label: 'Place of birth', value: person.placeOfBirth },
  ].filter(Boolean)

  return (
    <>
      <header className="detail__header">
        <MediaImage
          className="detail__poster"
          path={person.profilePath}
          size="w500"
          alt={person.name}
          empty="No photo"
        />
        <div className="detail__intro">
          <h1 className="detail__title">{person.name}</h1>
          <Facts facts={facts} />
        </div>
      </header>

      <Section title="Biography">
        <p className="detail__text detail__text--bio">
          {person.biography || 'No biography available yet.'}
        </p>
      </Section>
      <Related title="Known for" items={person.knownFor} onOpen={onOpen} />
    </>
  )
}
