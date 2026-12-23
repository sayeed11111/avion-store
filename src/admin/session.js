// Keeps the admin token the server gave us. "Keep me signed in" uses localStorage, otherwise the tab's sessionStorage.
const KEY = 'avion.adminToken'

function read(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY))
    return s && s.expiresAt > Date.now() ? s.token : null
  } catch {
    return null
  }
}

export const getToken = () => read(sessionStorage) || read(localStorage)

export function saveToken({ token, expiresAt }, remember) {
  clearToken()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify({ token, expiresAt }))
}

export function clearToken() {
  sessionStorage.removeItem(KEY)
  localStorage.removeItem(KEY)
}
