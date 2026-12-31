import { useEffect, useId, useState } from 'react'
import { getTvSeason } from '../../API/tmdb.js'
import { formatDate, formatRuntime } from '../../lib/format.js'
import { LabeledSelect, Section } from './bits.jsx'
import { synopsis } from './copy.js'

function defaultSeasonNumber(seasons) {
  if (!seasons.length) return null
  return seasons.find((season) => season.number >= 1)?.number ?? seasons[0].number
}

export default function SeasonEpisodes({ showId, seasons }) {
  const selectId = useId()
  const [seasonNumber, setSeasonNumber] = useState(() => defaultSeasonNumber(seasons))
  const [episodes, setEpisodes] = useState([])
  const [openEpisodeId, setOpenEpisodeId] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (seasonNumber == null) {
      setEpisodes([])
      setStatus('idle')
      return undefined
    }

    let cancelled = false
    setStatus('loading')
    setError('')
    setOpenEpisodeId(null)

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

  useEffect(() => {
    if (openEpisodeId == null) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpenEpisodeId(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [openEpisodeId])

  if (!seasons.length) return null

  return (
    <Section
      title="Episodes"
      extra={
        <LabeledSelect
          id={selectId}
          label="Season"
          value={seasonNumber ?? ''}
          onChange={(event) => setSeasonNumber(Number(event.target.value))}
        >
          {seasons.map((season) => (
            <option key={season.number} value={season.number}>
              {season.name} · {season.episodeCount}{' '}
              {season.episodeCount === 1 ? 'episode' : 'episodes'}
            </option>
          ))}
        </LabeledSelect>
      }
    >
      {status === 'loading' && <p className="detail__text">Loading episodes…</p>}
      {status === 'error' && <p className="detail__status detail__status--error">{error}</p>}
      {status === 'success' && episodes.length === 0 && (
        <p className="detail__text">No episodes listed for this season.</p>
      )}
      {status === 'success' && episodes.length > 0 && (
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
                    {synopsis(episode.overview)}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </Section>
  )
}
