import { getImageUrl } from '../API/tmdb.js'

/** TMDB image or a placeholder that reuses `${className}--placeholder`. */
export default function MediaImage({ path, size, alt, className, empty, lazy = false }) {
  const src = getImageUrl(path, size)
  if (!src) {
    return (
      <span className={`${className} ${className}--placeholder`} aria-hidden="true">
        {empty}
      </span>
    )
  }
  return <img className={className} src={src} alt={alt} loading={lazy ? 'lazy' : undefined} />
}
