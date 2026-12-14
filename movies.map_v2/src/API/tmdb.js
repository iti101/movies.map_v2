/**
 * Talks to The Movie Database (TMDB).
 *
 * In plain English: if the user typed a title we *search*; if they only picked
 * a year/genre we *browse* popular titles (discover). Some filters go in the
 * URL; others are applied here after the JSON comes back. See docs/search.md.
 */
export { MEDIA_LABELS, getImageUrl } from './tmdb/normalize.js'
export {
  isValidYear,
  getSearchLabel,
  getDidYouMeanSuggestion,
  getSearchSuggestion,
  applySearchFilters,
  searchTmdb,
  discoverTmdb,
  fetchTmdbPage,
  searchTmdbAll,
  loadGenres,
  searchPeople,
} from './tmdb/search.js'
export {
  watchRegionName,
  getFallbackWatchRegions,
  getSavedWatchRegion,
  saveWatchRegion,
  getWatchRegions,
  providerWatchUrl,
} from './tmdb/watch.js'
export { getMovieDetails, getTvDetails, getTvSeason, getPersonDetails } from './tmdb/details.js'
