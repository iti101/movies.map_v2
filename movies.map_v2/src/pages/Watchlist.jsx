import { useState } from 'react'
import Button from '../components/Button.jsx'
import Display from '../components/Display.jsx'
import OverlayPage, { OverlayHeader } from '../components/OverlayPage.jsx'
import ResultGrid from '../components/ResultGrid.jsx'
import Select from '../components/Select.jsx'
import WatchlistModal from '../components/WatchlistModal.jsx'
import { useWatchlist } from '../context/watchlist-context.js'
import { cn, pluralize } from '../lib/format.js'
import './Watchlist.css'

function Watchlist({ active, onBack, onSelect, onFindTitle }) {
  const {
    lists,
    activeList,
    activeListId,
    setActiveListId,
    removeItem,
    deleteList,
  } = useWatchlist()
  const [createOpen, setCreateOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const count = activeList?.items.length ?? 0

  function handleDeleteList() {
    if (!activeList) return
    if (!confirmDelete && count > 0) {
      setConfirmDelete(true)
      return
    }
    deleteList(activeList.id)
    setConfirmDelete(false)
  }

  return (
    <OverlayPage
      className="watchlist"
      contentClass="watchlist__content"
      active={active}
      onBack={onBack}
      labelledBy="watchlist-title"
    >
      <OverlayHeader id="watchlist-title" kicker="Your collections" title="Watchlist">
        <div className="watchlist__toolbar">
          <Button
            className="watchlist__create"
            variant="accent"
            onClick={() => {
              setConfirmDelete(false)
              setCreateOpen(true)
            }}
          >
            Create new list
          </Button>

          {lists.length > 1 && (
            <Select
              className="watchlist__select"
              ariaLabel="Choose a list"
              value={activeListId ?? ''}
              onChange={(nextId) => {
                setConfirmDelete(false)
                setActiveListId(nextId)
              }}
              options={lists.map((list) => ({
                value: list.id,
                label: `${list.name} · ${list.items.length}`,
              }))}
            />
          )}
        </div>
      </OverlayHeader>

      {lists.length === 0 && (
        <section className="watchlist__empty">
          <Display as="h2" size="dialog">No lists yet</Display>
          <p className="watchlist__empty-text">
            Create a list for movie nights, holidays, or any occasion, then add
            titles from a movie or show page.
          </p>
          <Button
            className="watchlist__create"
            variant="accent"
            onClick={() => setCreateOpen(true)}
          >
            Create new list
          </Button>
        </section>
      )}

      {activeList && (
        <section className="watchlist__list" aria-labelledby="watchlist-list-name">
          <div className="watchlist__list-header">
            <div>
              <Display as="h2" id="watchlist-list-name" size="section">
                {activeList.name}
              </Display>
              <p className="watchlist__count">{pluralize(count, 'title')}</p>
            </div>

            <Button
              className={cn('watchlist__delete', confirmDelete && 'watchlist__delete--confirm')}
              variant="link"
              onClick={handleDeleteList}
              onBlur={() => setConfirmDelete(false)}
            >
              {confirmDelete ? `Delete “${activeList.name}”?` : 'Delete list'}
            </Button>
          </div>

          {count === 0 ? (
            <p className="watchlist__empty-text">
              This list is empty.{' '}
              <Button variant="link" className="watchlist__link" onClick={onFindTitle}>
                Find a title
              </Button>{' '}
              and tap Add to watchlist.
            </p>
          ) : (
            <ResultGrid
              cardClassName="watchlist__tile"
              items={activeList.items}
              onSelect={onSelect}
              renderExtra={(item) => (
                <Button
                  variant="icon"
                  round
                  className="watchlist__remove"
                  color="#f4f6f8"
                  background="rgba(20, 20, 20, 0.72)"
                  hoverBackground="rgba(20, 20, 20, 0.9)"
                  fontSize="1.25rem"
                  aria-label={`Remove ${item.title} from ${activeList.name}`}
                  onClick={() => removeItem(activeList.id, item)}
                >
                  ×
                </Button>
              )}
            />
          )}
        </section>
      )}

      <WatchlistModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
    </OverlayPage>
  )
}

export default Watchlist
