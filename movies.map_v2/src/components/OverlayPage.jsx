import { forwardRef } from 'react'
import Button from './Button.jsx'
import './OverlayPage.css'

function classes(...parts) {
  return parts.filter(Boolean).join(' ')
}

/**
 * Title block for overlay pages. Optional kicker above, lede below, extra beside.
 * `size="hero"` is the larger Results heading.
 */
export function OverlayHeader({ kicker, title, lede, extra, size = 'default' }) {
  return (
    <header
      className={classes(
        'overlay-header',
        extra && 'overlay-header--split',
        size === 'hero' && 'overlay-header--hero',
      )}
    >
      <div className="overlay-header__heading">
        {kicker && <p className="overlay-header__kicker">{kicker}</p>}
        <h1 className="overlay-header__title">{title}</h1>
        {lede && <p className="overlay-header__lede">{lede}</p>}
      </div>
      {extra}
    </header>
  )
}

/**
 * Full-screen overlay shared by results, detail, and watchlist.
 * `before` sits behind the inner column (detail backdrop).
 */
const OverlayPage = forwardRef(function OverlayPage(
  {
    as: Tag = 'article',
    className,
    contentClass,
    onBack,
    before,
    children,
  },
  ref,
) {
  return (
    <Tag ref={ref} className={classes('overlay-page', className)}>
      {before}
      <div className={classes('overlay-page__content', contentClass)}>
        <Button className="overlay-page__back" onClick={onBack}>
          Back
        </Button>
        {children}
      </div>
    </Tag>
  )
})

export default OverlayPage
