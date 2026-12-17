import { useEffect, useState } from 'react'
import { getImageUrl, getMovieDetails, getPersonDetails, getTvDetails } from '../API/tmdb.js'
import Button from '../components/Button.jsx'
import PersonView from './detail/PersonView.jsx'
import TitleView from './detail/TitleView.jsx'
import './DetailPage.css'

const LOADERS = {
  movie: getMovieDetails,
  tv: getTvDetails,
  person: getPersonDetails,
}

function DetailPage({ mediaType, id, onBack, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const [item, setItem] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    const scroller = document.querySelector('.detail')
    scroller?.scrollTo(0, 0)

    const load = LOADERS[mediaType]
    if (!load) {
      setStatus('error')
      setError('Unknown title type.')
      return undefined
    }

    let cancelled = false
    setStatus('loading')
    setItem(null)
    setError('')

    load(id)
      .then((data) => {
        if (cancelled) return
        setItem(data)
        setStatus('success')
      })
      .catch((err) => {
        if (cancelled) return
        setStatus('error')
        setError(err.message || 'Could not load this page.')
      })

    return () => {
      cancelled = true
    }
  }, [mediaType, id])

  const backdropUrl = getImageUrl(item?.backdropPath, 'w1280')
  const auth = { isLoggedIn, user, token, onRequestLogin }

  return (
    <article className="detail">
      {backdropUrl && (
        <div
          className="detail__backdrop"
          style={{ backgroundImage: `url(${backdropUrl})` }}
          aria-hidden="true"
        />
      )}

      <div className="detail__content">
        <Button className="detail__back" onClick={onBack}>
          Back
        </Button>

        {status === 'loading' && <p className="detail__status">Loading…</p>}
        {status === 'error' && <p className="detail__status detail__status--error">{error}</p>}
        {item && mediaType === 'person' && <PersonView person={item} onOpen={onOpen} />}
        {item && (mediaType === 'movie' || mediaType === 'tv') && (
          <TitleView item={item} onOpen={onOpen} {...auth} />
        )}
      </div>
    </article>
  )
}

export default DetailPage
