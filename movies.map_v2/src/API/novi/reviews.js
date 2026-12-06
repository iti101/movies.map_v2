import { createCachedResource } from '../../lib/cache.js'
import { request } from './client.js'

function asList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.content)) return data.content
  if (Array.isArray(data?.reviews)) return data.reviews
  return []
}

const reviewLists = createCachedResource()

function reviewsKey(token) {
  return token || 'anon'
}

function looksLikeReview(value) {
  return Boolean(value && typeof value === 'object' && value.mediaType != null && value.mediaId != null)
}

function loadAllReviews(token, { signal } = {}) {
  return reviewLists.load(
    reviewsKey(token),
    () => request('/api/reviews', { token }).then(asList),
    { signal },
  )
}

function rememberReview(token, review) {
  const key = reviewsKey(token)
  if (!looksLikeReview(review)) {
    reviewLists.delete(key)
    return
  }

  const list = reviewLists.get(key) ?? []
  reviewLists.set(
    key,
    [review, ...list.filter((entry) => entry.id !== review.id)],
  )
}

function reviewsForMedia(list, mediaType, mediaId) {
  return list
    .filter(
      (review) => review.mediaType === mediaType && Number(review.mediaId) === Number(mediaId),
    )
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
}

export async function getReviewsForMedia(mediaType, mediaId, token, { signal } = {}) {
  return reviewsForMedia(await loadAllReviews(token, { signal }), mediaType, mediaId)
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
  rememberReview(
    token,
    looksLikeReview(created)
      ? created
      : { ...body, ...created, createdAt: created?.createdAt ?? new Date().toISOString() },
  )
  const cached = reviewLists.get(reviewsKey(token))
  if (cached) return reviewsForMedia(cached, mediaType, mediaId)
  return getReviewsForMedia(mediaType, mediaId, token)
}
