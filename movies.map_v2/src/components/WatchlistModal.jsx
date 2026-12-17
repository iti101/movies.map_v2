import { useCallback, useState } from 'react'
import { useWatchlist } from '../context/watchlist-context.js'
import { useDialog } from '../hooks/useDialog.js'
import Button from './Button.jsx'
import './WatchlistModal.css'

function WatchlistModal({ isOpen, onClose }) {
  const { createList } = useWatchlist()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const close = useCallback(() => {
    setName('')
    setError('')
    onClose()
  }, [onClose])

  useDialog({ open: isOpen, onClose: close })

  if (!isOpen) return null

  function handleSubmit(event) {
    event.preventDefault()
    const list = createList(name)
    if (!list) {
      setError('Enter a name for this list.')
      return
    }
    close()
  }

  return (
    <div className="watchlist-modal" role="presentation" onClick={close}>
      <form
        className="watchlist-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-list-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 id="create-list-title" className="watchlist-modal__title">
          New list
        </h2>
        <p className="watchlist-modal__subtitle">Give this collection a name.</p>
        <label className="watchlist-modal__label">
          Name
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            maxLength={60}
            required
            autoFocus
          />
        </label>
        {error && (
          <p className="watchlist-modal__error" role="alert">
            {error}
          </p>
        )}
        <div className="watchlist-modal__actions">
          <Button className="watchlist-modal__cancel" type="button" onClick={close}>
            Cancel
          </Button>
          <Button className="watchlist-modal__submit" type="submit" variant="solid">
            Create
          </Button>
        </div>
      </form>
    </div>
  )
}

export default WatchlistModal
