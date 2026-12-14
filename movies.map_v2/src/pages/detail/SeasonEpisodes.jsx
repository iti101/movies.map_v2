import { useEffect, useId, useState } from 'react'
import { getTvSeason } from '../../API/tmdb.js'
import Select from '../../components/Select.jsx'
import { useEscape } from '../../hooks/useEscape.js'
import { formatDate, formatRuntime } from '../../lib/format.js'
import { Section } from './blocks.jsx'

function defaultSeasonNumber(seasons) {
  if (!seasons.length) return null
  return seasons.find((season) => season.number >= 1)?.number ?? seasons[0].number
}

function EpisodeList({ showId, seasonNumber }) {
  const [episodes, setEpisodes] = useState([])
  const [openEpisodeId, setOpenEpisodeId] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEscape(openEpisodeId != null, () => setOpenEpisodeId(null))

  useEffect(() => {
    let cancelled = false

    getTvSeason(showId, seasonNumber)
      .then((list) => {
        if (cancelled) return
        setEpisodes(list)
        setStatus('success')
      })
      .catch((err) => {
        if (cancelled) return
        setEpisodes([])
        setStatus('error')
        setError(err.message || 'Could not load episodes.')
      })

    return () => {
      cancelled = true
    }
  }, [showId, seasonNumber])

  if (status === 'loading') return <p className="detail__text">Loading episodes…</p>
  if (status === 'error') return <p className="detail__status detail__status--error">{error}</p>
  if (episodes.length === 0) {
    return <p className="detail__text">No episodes listed for this season.</p>
  }

  return (
    <ol className="detail__episodes">
      {episodes.map((episode) => {
        const aired = formatDate(episode.airDate)
        const runtime = formatRuntime(episode.runtime)
        const meta = [aired, runtime].filter(Boolean).join(' · ')
        const isOpen = openEpisodeId === episode.id

        return (
          <li
            key={episode.id}
            className={`detail__episode${isOpen ? ' detail__episode--open' : ''}`}
          >
            <button
              type="button"
              className="detail__episode-toggle"
              aria-expanded={isOpen}
              onClick={() => setOpenEpisodeId(isOpen ? null : episode.id)}
            >
              <span className="detail__episode-number">E{episode.number}</span>
              <span className="detail__episode-name">{episode.name}</span>
              {meta && <span className="detail__episode-meta">{meta}</span>}
            </button>
            {isOpen && (
              <p className="detail__episode-overview">
                {episode.overview || 'No synopsis available yet.'}
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default function SeasonEpisodes({ showId, seasons }) {
  const selectId = useId()
  const [seasonNumber, setSeasonNumber] = useState(() => defaultSeasonNumber(seasons))

  if (!seasons.length) return null

  return (
    <Section
      title="Episodes"
      extra={
        <label className="detail__region" htmlFor={selectId}>
          <span className="detail__kicker">Season</span>
          <Select
            id={selectId}
            className="detail__select"
            value={seasonNumber ?? ''}
            onChange={(next) => setSeasonNumber(Number(next))}
            options={seasons.map((season) => ({
              value: season.number,
              label: `${season.name} · ${season.episodeCount} ${
                season.episodeCount === 1 ? 'episode' : 'episodes'
              }`,
            }))}
          />
        </label>
      }
    >
      {seasonNumber != null && (
        <EpisodeList key={seasonNumber} showId={showId} seasonNumber={seasonNumber} />
      )}
    </Section>
  )
}
