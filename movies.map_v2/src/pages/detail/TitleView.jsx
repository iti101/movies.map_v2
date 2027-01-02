import { formatDate, formatRuntime } from '../../lib/format.js'
import { uniquePeople } from '../../lib/list.js'
import { Cast, DetailHero, Rating, Related, Section, TrailerLink } from './bits.jsx'
import { synopsis } from './copy.js'
import { fact, namesFact } from './facts.js'
import Reviews from './Reviews.jsx'
import SeasonEpisodes from './SeasonEpisodes.jsx'
import WatchlistButton from './WatchlistButton.jsx'
import WhereToWatch from './WhereToWatch.jsx'

function movieFacts(item) {
  return [
    fact('Release date', formatDate(item.releaseDate)),
    namesFact(item.directors, 'Director'),
    fact('Runtime', formatRuntime(item.runtime)),
    namesFact(item.genres, 'Genre'),
  ]
}

function tvFacts(item) {
  return [
    fact('First aired', formatDate(item.firstAirDate)),
    namesFact(item.genres, 'Genre'),
    fact('Created by', item.createdBy?.length ? item.createdBy.join(', ') : null),
  ]
}

export default function TitleView({ item, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const isTv = item.mediaType === 'tv'
  const facts = isTv ? tvFacts(item) : movieFacts(item)
  const people = isTv ? uniquePeople([...(item.directors ?? []), ...item.cast]) : item.cast

  return (
    <>
      <DetailHero
        path={item.posterPath}
        alt={`${item.title} poster`}
        empty="No poster"
        title={item.title}
        tagline={item.tagline}
        facts={facts}
      >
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
      </DetailHero>

      <Section title="Storyline">
        <p className="detail__text">{synopsis(item.overview)}</p>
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
