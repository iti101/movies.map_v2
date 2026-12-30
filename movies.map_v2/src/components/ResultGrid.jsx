import MovieCard from './MovieCard.jsx'
import './ResultGrid.css'

/**
 * Poster card grid for search, watchlist, and related titles.
 * `cards` uses the 9rem detail/watchlist columns; `roomy` matches watchlist
 * row gap; `rows` is a two-row horizontal scroller. Per-item `children`
 * sit on each MovieCard (watchlist remove).
 */
export default function ResultGrid({
  items,
  onSelect,
  className = '',
  cards = false,
  roomy = false,
  rows = false,
  itemClassName = '',
  children,
}) {
  return (
    <ul
      className={[
        'poster-grid',
        cards && 'poster-grid--cards',
        roomy && 'poster-grid--roomy',
        rows && 'poster-grid--rows',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item) => (
        <MovieCard
          key={`${item.mediaType}-${item.id}`}
          className={itemClassName}
          item={item}
          onSelect={onSelect}
        >
          {typeof children === 'function' ? children(item) : children}
        </MovieCard>
      ))}
    </ul>
  )
}
