/**
 * Novi JWT session, login, and account creation.
 * Logout also drops the reviews cache so the next user does not see stale rows.
 */
import { request } from './client.js'
import { clearReviewsCache } from './reviews.js'

const TOKEN_KEY = 'noviToken'
const USER_KEY = 'noviUser'
const LOGGED_IN_KEY = 'isLoggedIn'

export function decodeTokenPayload(token) {
  if (!token) return null
  try {
    const payload = token.split('.')[1]
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(normalized))
  } catch {
    return null
  }
}

export function isTokenValid(token) {
  const payload = decodeTokenPayload(token)
  if (!payload) return false
  if (!payload.exp) return true
  return payload.exp * 1000 > Date.now() + 5000
}

function readUserId(source) {
  const value = source?.id ?? source?.userId ?? source?.sub
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : value ?? null
}

function firstItem(data) {
  if (!data) return null
  return Array.isArray(data) ? (data[0] ?? null) : data
}

function readUsername(source) {
  if (!source) return null
  if (typeof source.username === 'string' && source.username.trim()) {
    return source.username.trim()
  }
  return null
}

export function loadSession() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token || !isTokenValid(token)) {
    clearSession()
    return { isLoggedIn: false, token: null, user: null }
  }

  let user = null
  try {
    user = JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    // Keep user as null when the stored profile is not valid JSON.
  }

  return { isLoggedIn: true, token, user }
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user ?? null))
  localStorage.setItem(LOGGED_IN_KEY, 'true')
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.setItem(LOGGED_IN_KEY, 'false')
  clearReviewsCache()
}

export async function login({ email, password }) {
  const data = await request('/api/login', {
    method: 'POST',
    body: { email, password },
  })

  const token = data?.token
  if (!token) {
    throw new Error('Login succeeded but no token was returned.')
  }

  const payload = decodeTokenPayload(token)
  const roles = data.user?.roles?.length
    ? data.user.roles
    : payload?.role
      ? [payload.role]
      : []
  const user = {
    email: data.user?.email ?? email,
    roles,
    id: readUserId(data.user) ?? readUserId(payload),
  }

  try {
    const profile = await getMyProfile(token, user.id)
    const username = readUsername(profile)
    if (username) user.username = username
  } catch {
    // Profile is extra data; login still succeeds without it.
  }

  return { token, user }
}

export async function createUser({ email, password, roles = ['user'] }) {
  return request('/api/users', {
    method: 'POST',
    body: { email, password, roles },
  })
}

export async function createProfile({ userId, username, token }) {
  return request('/api/profiles', {
    method: 'POST',
    token,
    body: { userId, username },
  })
}

export async function getMyProfile(token, userId) {
  if (userId == null) return null
  const data = await request(`/api/users/${userId}/profiles`, { token })
  return firstItem(data)
}

export async function createAccount({ username, email, password }) {
  const created = await createUser({ email, password, roles: ['user'] })
  const session = await login({ email, password })
  const userId = readUserId(created) ?? session.user.id

  if (username && userId != null) {
    try {
      const profile = await createProfile({ userId, username, token: session.token })
      return {
        token: session.token,
        user: {
          ...session.user,
          id: userId,
          username: readUsername(profile) ?? username,
        },
      }
    } catch {
      // Account auth still succeeds if the extra profile row cannot be stored.
    }
  }

  return {
    token: session.token,
    user: {
      ...session.user,
      id: userId,
      username,
    },
  }
}
