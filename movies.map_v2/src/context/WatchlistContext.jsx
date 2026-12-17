import { useEffect, useMemo, useState } from 'react'
import {
  WATCHLISTS_CHANGED,
  addToWatchlist,
  createList as storeCreateList,
  deleteList as storeDeleteList,
  getLists,
  removeFromList,
} from '../API/watchlist.js'
import { WatchlistContext } from './watchlist-context.js'

export function WatchlistProvider({ userId, children }) {
  const [lists, setLists] = useState(() => getLists(userId))
  const [activeListId, setActiveListId] = useState(
    () => getLists(userId)[0]?.id ?? null,
  )

  useEffect(() => {
    function refresh() {
      const next = getLists(userId)
      setLists(next)
      setActiveListId((current) =>
        next.some((list) => list.id === current) ? current : (next[0]?.id ?? null),
      )
    }

    refresh()
    window.addEventListener(WATCHLISTS_CHANGED, refresh)
    return () => window.removeEventListener(WATCHLISTS_CHANGED, refresh)
  }, [userId])

  const activeList = lists.find((list) => list.id === activeListId) ?? null

  const value = useMemo(
    () => ({
      lists,
      activeList,
      activeListId,
      setActiveListId,
      removeItem(listId, item) {
        removeFromList(userId, listId, item)
      },
      deleteList(listId) {
        storeDeleteList(userId, listId)
      },
      createList(name) {
        const list = storeCreateList(userId, name)
        if (list) setActiveListId(list.id)
        return list
      },
      addItem(item) {
        return addToWatchlist(userId, item)
      },
      hasItem(item) {
        if (!item) return false
        return lists.some((list) =>
          list.items.some(
            (entry) =>
              entry.mediaType === item.mediaType && Number(entry.id) === Number(item.id),
          ),
        )
      },
    }),
    [lists, activeList, activeListId, userId],
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}
