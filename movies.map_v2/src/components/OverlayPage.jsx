import Button from './Button.jsx'
import './OverlayPage.css'

function classes(...parts) {
  return parts.filter(Boolean).join(' ')
}

/**
 * Full-screen overlay shared by results, detail, and watchlist.
 * `before` sits behind the inner column (detail backdrop).
 */
export default function OverlayPage({
  as: Tag = 'article',
  className,
  contentClass,
  onBack,
  before,
  children,
}) {
  return (
    <Tag className={classes('overlay-page', className)}>
      {before}
      <div className={classes('overlay-page__content', contentClass)}>
        <Button className="overlay-page__back" onClick={onBack}>
          Back
        </Button>
        {children}
      </div>
    </Tag>
  )
}
