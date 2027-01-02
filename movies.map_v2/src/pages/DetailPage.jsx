import { useEffect, useRef } from 'react'
import { getImageUrl, getMovieDetails, getPersonDetails, getTvDetails } from '../API/tmdb.js'
import OverlayPage from '../components/OverlayPage.jsx'
import { useLoad } from '../hooks/useLoad.js'
import PersonView from './detail/PersonView.jsx'
import TitleView from './detail/TitleView.jsx'
import './DetailPage.css'

const LOADERS = {
  movie: getMovieDetails,
  tv: getTvDetails,
  person: getPersonDetails,
}

function DetailPage({ mediaType, id, onBack, onOpen, isLoggedIn, user, token, onRequestLogin }) {
  const pageRef = useRef(null)
  const load = LOADERS[mediaType]
  const { data: item, status, error } = useLoad(
    () => load(id),
    [mediaType, id],
    { enabled: Boolean(load), reset: true },
  )

  useEffect(() => {
    pageRef.current?.scrollTo(0, 0)
  }, [mediaType, id])

  const backdropUrl = getImageUrl(item?.backdropPath, 'w1280')
  const auth = { isLoggedIn, user, token, onRequestLogin }

  return (
    <OverlayPage
      ref={pageRef}
      className="detail"
      contentClass="detail__content"
      onBack={onBack}
      before={
        backdropUrl ? (
          <div
            className="detail__backdrop"
            style={{ backgroundImage: `url(${backdropUrl})` }}
            aria-hidden="true"
          />
        ) : null
      }
    >
      {!load && <p className="detail__status detail__status--error">Unknown title type.</p>}
      {status === 'loading' && <p className="detail__status">Loading…</p>}
      {status === 'error' && <p className="detail__status detail__status--error">{error}</p>}
      {item && mediaType === 'person' && <PersonView person={item} onOpen={onOpen} />}
      {item && (mediaType === 'movie' || mediaType === 'tv') && (
        <TitleView item={item} onOpen={onOpen} {...auth} />
      )}
    </OverlayPage>
  )
}

export default DetailPage
