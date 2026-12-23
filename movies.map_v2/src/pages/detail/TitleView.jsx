import { formatDate, formatRuntime } from '../../lib/format.js'
import { uniquePeople } from '../../lib/list.js'
import { Cast, Facts, Rating, Related, Section, TrailerLink } from './bits.jsx'
import MediaImage from '../../components/MediaImage.jsx'
import Reviews from './Reviews.jsx'
import SeasonEpisodes from './SeasonEpisodes.jsx'
import WatchlistButton from './WatchlistButton.jsx'
import WhereToWatch from './WhereToWatch.jsx'

function movieFacts(item) {
  const date = formatDate(item.releaseDate)
  const directors = item.directors ?? []
  const runtime = formatRuntime(item.runtime)
  return [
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
}

function tvFacts(item) {
  const date = formatDate(item.firstAirDate)
  return [
    date && { label: 'First aired', value: date },
    item.genres.length > 0 && {
      label: item.genres.length > 1 ? 'Genres' : 'Genre',
      value: item.genres.join(', '),
    },
    item.createdBy.length > 0 && { label: 'Created by', value: item.createdBy.join(', ') },
  ].filter(Boolean)
}

export default function TitleView({ item, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const isTv = item.mediaType === 'tv'
  const facts = isTv ? tvFacts(item) : movieFacts(item)
  const people = isTv ? uniquePeople([...(item.directors ?? []), ...item.cast]) : item.cast

  return (
    <>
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
              <WatchlistButton
                item={item}
                user={user}
                isLoggedIn={isLoggedIn}
                onRequestLogin={onRequestLogin}
              />
              <TrailerLink url={item.trailerUrl} />
            </div>
          </div>
        </div>
      </header>

      <Section title="Storyline">
        <p className="detail__text">{item.overview || 'No synopsis available yet.'}</p>
      </Section>
      <Cast people={people} onOpen={onOpen} />
      {isTv && <SeasonEpisodes showId={item.id} seasons={item.seasons ?? []} />}
      <WhereToWatch title={item.title} watchByRegion={item.watch} />
      <Reviews
        item={item}
        isLoggedIn={isLoggedIn}
        user={user}
        token={token}
        onRequestLogin={onRequestLogin}
      />
      <Related
        title={isTv ? 'Similar titles' : 'Similar movies'}
        items={item.similar}
        onOpen={onOpen}
        rows={isTv}
      />
    </>
  )
}
