import { readJson, readStorage, removeStorage, writeJson, writeStorage } from '../../lib/storage.js'
import { request } from './client.js'

const TOKEN_KEY = 'noviToken'
const USER_KEY = 'noviUser'

function decodeTokenPayload(token) {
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
  const token = readStorage(TOKEN_KEY)
  if (!token || !isTokenValid(token)) {
    clearSession()
    return { isLoggedIn: false, token: null, user: null }
  }

  return { isLoggedIn: true, token, user: readJson(USER_KEY, null) }
}

export function saveSession({ token, user }) {
  writeStorage(TOKEN_KEY, token)
  writeJson(USER_KEY, user ?? null)
}

export function clearSession() {
  removeStorage(TOKEN_KEY)
  removeStorage(USER_KEY)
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
