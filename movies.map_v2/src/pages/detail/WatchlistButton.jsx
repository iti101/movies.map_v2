import { useState } from 'react'
import Button from '../../components/Button.jsx'
import { useWatchlist } from '../../context/watchlist-context.js'

export default function WatchlistButton({ item, user, isLoggedIn, onRequestLogin }) {
  const { addItem, hasItem } = useWatchlist()
  const [note, setNote] = useState('')
  const [noteItemId, setNoteItemId] = useState(item.id)
  const saved = isLoggedIn && hasItem(item)

  if (item.id !== noteItemId) {
    setNoteItemId(item.id)
    setNote('')
  }

  function handleClick() {
    if (!isLoggedIn || user?.id == null) {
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
    setNote(result === 'already' ? 'Already in your watchlist' : 'Added to your watchlist')
  }

  return (
    <div className="detail__watchlist">
      <Button variant="solid" onClick={handleClick}>
        {saved || note ? 'In watchlist' : 'Add to Watchlist'}
      </Button>
      {note && (
        <p className="detail__hint" role="status">
          {note}
        </p>
      )}
    </div>
  )
}
