import { auth } from './firebase'
import { getIdToken } from 'firebase/auth'

export async function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers || {})

  const token = auth.currentUser
    ? await getIdToken(auth.currentUser, true).catch(() => null)
    : null

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  return fetch(url, { ...options, headers })
}
