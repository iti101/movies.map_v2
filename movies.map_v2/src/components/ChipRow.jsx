import Button from './Button.jsx'

/**
 * Toggle chips for type/genre filters.
 * Pass `className` to wrap the row; omit it to drop chips into an existing flex row.
 */
export default function ChipRow({
  className,
  items,
  isActive,
  onSelect,
  disabled = false,
}) {
  const chips = items.map((item) => (
    <Button
      key={item.id}
      active={Boolean(isActive?.(item))}
      onClick={() => onSelect(item)}
      disabled={disabled}
    >
      {item.label ?? item.name}
    </Button>
  ))

  if (!className) return <>{chips}</>
  return <div className={className}>{chips}</div>
}
