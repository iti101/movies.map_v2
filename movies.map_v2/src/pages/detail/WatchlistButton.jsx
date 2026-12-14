import { useState } from 'react'
import Button from '../../components/Button.jsx'
import { useWatchlist } from '../../context/watchlist-context.js'

export default function WatchlistButton({ item, isLoggedIn, onRequestLogin }) {
  const { isSaved, addItem } = useWatchlist()
  const [note, setNote] = useState({ id: item.id, text: '' })
  const saved = isLoggedIn && isSaved(item)
  const noteText = note.id === item.id ? note.text : ''

  function handleClick() {
    if (!isLoggedIn) {
      onRequestLogin()
      return
    }
    const result = addItem({
      id: item.id,
      mediaType: item.mediaType,
      title: item.title,
      imagePath: item.posterPath,
      year: (item.releaseDate || item.firstAirDate)?.slice(0, 4) ?? null,
    })
    if (!result) {
      onRequestLogin()
      return
    }
    setNote({
      id: item.id,
      text: result === 'already' ? 'Already in your watchlist' : 'Added to your watchlist',
    })
  }

  return (
    <div className="detail__watchlist">
      <Button variant="solid" onClick={handleClick}>
        {saved || noteText ? 'In watchlist' : 'Add to Watchlist'}
      </Button>
      {noteText && (
        <p className="detail__hint" role="status">
          {noteText}
        </p>
      )}
    </div>
  )
}
