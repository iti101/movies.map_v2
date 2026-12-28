/**
 * Shared Novi HTTP helpers.
 * Session (login/account) and reviews both go through `request`.
 */
const PROJECT_HEADER = 'novi-education-project-id'

function getProjectId() {
  const projectId = import.meta.env.VITE_NOVI_PROJECT_ID
  if (!projectId) {
    throw new Error(
      'Missing NOVI project ID. Add VITE_NOVI_PROJECT_ID to .env.local and restart the dev server.',
    )
  }
  return projectId
}

function getBaseUrl() {
  if (import.meta.env.DEV) return '/novi-api'
  return (
    import.meta.env.VITE_NOVI_API_URL ||
    'https://novi-backend-api-wgsgz.ondigitalocean.app'
  ).replace(/\/$/, '')
}

function authHeaders(token) {
  const headers = {
    'Content-Type': 'application/json',
    [PROJECT_HEADER]: getProjectId(),
  }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

async function readErrorMessage(response) {
  const fallback =
    response.status === 401
      ? 'Invalid email or password.'
      : response.status === 400
        ? 'That account could not be created. The email may already be in use.'
        : response.status === 403
          ? 'You are not allowed to do that.'
          : 'Something went wrong. Please try again.'

  try {
    const data = await response.json()
    return data.detail || data.message || data.title || fallback
  } catch {
    return fallback
  }
}

export async function request(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: authHeaders(token),
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  if (response.status === 204) return null

  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
