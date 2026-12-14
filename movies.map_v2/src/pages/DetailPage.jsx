import { useEffect, useState } from 'react'
import { getImageUrl, getMovieDetails, getPersonDetails, getTvDetails } from '../API/tmdb.js'
import Button from '../components/Button.jsx'
import { PersonView, TitleView, TvView } from './detail/MediaView.jsx'
import './DetailPage.css'

const LOADERS = {
  movie: getMovieDetails,
  tv: getTvDetails,
  person: getPersonDetails,
}

const VIEWS = {
  person: PersonView,
  tv: TvView,
  movie: TitleView,
}

function DetailPage({ mediaType, id, onBack, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const [item, setItem] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    document.querySelector('.detail')?.scrollTo(0, 0)

    const load = LOADERS[mediaType]
    if (!load) return undefined

    let cancelled = false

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

  const load = LOADERS[mediaType]
  const viewStatus = load ? status : 'error'
  const viewError = load ? error : 'Unknown title type.'
  const backdropUrl = getImageUrl(item?.backdropPath, 'w1280')
  const View = VIEWS[mediaType]
  const viewProps =
    mediaType === 'person'
      ? { person: item, onOpen }
      : { item, onOpen, isLoggedIn, user, token, onRequestLogin }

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

        {viewStatus === 'loading' && <p className="detail__status">Loading…</p>}
        {viewStatus === 'error' && <p className="detail__status detail__status--error">{viewError}</p>}
        {item && View && <View {...viewProps} />}
      </div>
    </article>
  )
}

export default DetailPage
