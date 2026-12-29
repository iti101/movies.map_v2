import Button from './Button.jsx'
import './ChipRow.css'

/**
 * Toggle chips for type/genre filters.
 * Extra `children` sit in the same row (search Release date / Genre).
 * `narrow` caps the row at 36rem so randomizer chips do not span the panel.
 */
export default function ChipRow({
  className = '',
  items,
  isActive,
  onSelect,
  disabled = false,
  narrow = false,
  children,
}) {
  return (
    <div
      className={['chip-row', narrow && 'chip-row--narrow', className]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item) => (
        <Button
          key={item.id}
          active={Boolean(isActive?.(item))}
          onClick={() => onSelect(item)}
          disabled={disabled}
        >
          {item.label ?? item.name}
        </Button>
      ))}
      {children}
    </div>
  )
}
