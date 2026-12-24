import { useCallback, useState } from 'react'
import { useWatchlist } from '../context/watchlist-context.js'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import './WatchlistModal.css'

function WatchlistModal({ open, onClose }) {
  const { createList } = useWatchlist()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const close = useCallback(() => {
    setName('')
    setError('')
    onClose()
  }, [onClose])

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
    <Dialog as="form" open={open} onClose={close} title="New list" onSubmit={handleSubmit}>
      <p className="dialog__subtitle">Give this collection a name.</p>
      <label className="dialog__field">
        Name
        <input
          className="dialog__input"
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
        <p className="dialog__error" role="alert">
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
    </Dialog>
  )
}

export default WatchlistModal
