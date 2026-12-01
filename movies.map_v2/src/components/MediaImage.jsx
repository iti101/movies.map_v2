import { getImageSrcSet, getImageUrl } from '../API/tmdb.js'
import { cn } from '../lib/format.js'
import './MediaImage.css'

/**
 * TMDB still or logo. Posters get the 2:3 `.ui-media--poster` frame;
 * pass `kind="logo"` for square provider marks. Missing paths share
 * `.ui-media--placeholder` so callers do not restyle empty images.
 */
export default function MediaImage({
  path,
  size,
  alt,
  className,
  empty,
  lazy = false,
  sizes,
  kind = 'poster',
}) {
  const src = getImageUrl(path, size)
  const classes = cn('ui-media', kind === 'poster' && 'ui-media--poster', className)
  if (!src) {
    return (
      <span className={cn(classes, 'ui-media--placeholder')} aria-hidden="true">
        {empty}
      </span>
    )
  }
  return (
    <img
      className={classes}
      src={src}
      srcSet={getImageSrcSet(path, size)}
      sizes={sizes}
      alt={alt}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
    />
  )
}
