/**
 * Talks to the Novi education API (auth, profiles, reviews).
 *
 * Modules: `novi/client` (HTTP), `novi/session` (JWT + account),
 * `novi/reviews` (list/create with a short cache).
 */
export {
  clearSession,
  createAccount,
  createProfile,
  createUser,
  decodeTokenPayload,
  getMyProfile,
  isTokenValid,
  loadSession,
  login,
  saveSession,
} from './novi/session.js'
export { createReview, getReviewsForMedia } from './novi/reviews.js'
