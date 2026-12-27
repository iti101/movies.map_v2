/**
 * Talks to The Movie Database (TMDB).
 *
 * In plain English: if the user typed a title we *search*; if they only picked
 * a year/genre we *browse* popular titles (discover). Some filters go in the
 * URL; others are applied after the JSON comes back. See docs/search.md.
 *
 * Modules: `tmdb/client` (HTTP + images), `tmdb/search` (query/discover/genres),
 * `tmdb/details` (movie/TV/person pages), `tmdb/watch` (where to watch).
 */
export { MEDIA_LABELS, getImageUrl } from './tmdb/client.js'
export {
  applySearchFilters,
  discoverTmdb,
  fetchTmdbPage,
  getDidYouMeanSuggestion,
  getSearchLabel,
  getSearchSuggestion,
  isValidYear,
  loadGenres,
  searchPeople,
  searchTmdb,
  searchTmdbAll,
} from './tmdb/search.js'
export { getMovieDetails, getPersonDetails, getTvDetails, getTvSeason } from './tmdb/details.js'
export {
  getFallbackWatchRegions,
  getSavedWatchRegion,
  getWatchRegions,
  providerWatchUrl,
  saveWatchRegion,
  watchRegionName,
} from './tmdb/watch.js'
