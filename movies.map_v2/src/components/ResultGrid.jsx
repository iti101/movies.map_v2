import MovieCard from './MovieCard.jsx'

export default function ResultGrid({ items, onSelect, className = '' }) {
  return (
    <ul className={['search-grid', className].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <MovieCard key={`${item.mediaType}-${item.id}`} item={item} onSelect={onSelect} />
      ))}
    </ul>
  )
}
