/**
 * Title reviews: list/create plus a short in-memory cache.
 */
import { request } from './client.js'

function asList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.content)) return data.content
  if (Array.isArray(data?.reviews)) return data.reviews
  return []
}

const REVIEWS_TTL_MS = 30_000
let reviewsCache = { token: null, list: null, at: 0 }

export function clearReviewsCache() {
  reviewsCache = { token: null, list: null, at: 0 }
}

async function loadReviews(token) {
  const now = Date.now()
  if (
    reviewsCache.list &&
    reviewsCache.token === token &&
    now - reviewsCache.at < REVIEWS_TTL_MS
  ) {
    return reviewsCache.list
  }
  const list = asList(await request('/api/reviews', { token }))
  reviewsCache = { token, list, at: now }
  return list
}

export async function getReviewsForMedia(mediaType, mediaId, token) {
  const list = await loadReviews(token)
  return list
    .filter(
      (review) => review.mediaType === mediaType && Number(review.mediaId) === Number(mediaId),
    )
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
}

export async function createReview({ userId, mediaType, mediaId, text, rating }, token) {
  const body = {
    userId,
    mediaType,
    mediaId: Number(mediaId),
  }
  const trimmed = text?.trim()
  if (trimmed) body.text = trimmed
  if (rating > 0) body.rating = Number(rating)
  const created = await request('/api/reviews', { method: 'POST', body, token })
  clearReviewsCache()
  return created
}
