/*
  Admin login for a site without a server.
  Only a SHA-256 hash of the password is stored here, never the password itself.
  To change the password, run (in the project folder):
    node -e "console.log(require('crypto').createHash('sha256').update('avion-studio:' + 'NEW_PASSWORD').digest('hex'))"
  and paste the result into ADMIN_HASH below.
  Note: this keeps casual visitors out of the panel. Real protection of shared data
  would need a server; here all admin changes stay in each visitor's own browser anyway.
*/
const SALT = 'avion-studio:'
const ADMIN_HASH = '401d2deabbff0b0bebcc38d3678b5dfb7b282fc0294af8fdbafc4d67cffbbb98'

const SESSION_KEY = 'avion.adminSession'
const LOCK_KEY = 'avion.adminLock'
const SESSION_HOURS = 8
export const MAX_ATTEMPTS = 5
const LOCK_SECONDS = 30

export const canVerify = () => typeof crypto !== 'undefined' && !!crypto.subtle

async function sha256(text) {
  const data = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(data)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function checkPassword(password) {
  return (await sha256(SALT + password)) === ADMIN_HASH
}

function readSession(storage) {
  try {
    const s = JSON.parse(storage.getItem(SESSION_KEY))
    return s && s.until > Date.now()
  } catch {
    return false
  }
}

export function isSignedIn() {
  return readSession(sessionStorage) || readSession(localStorage)
}

export function signIn(remember) {
  const value = JSON.stringify({ until: Date.now() + SESSION_HOURS * 3600 * 1000 })
  ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, value)
  localStorage.removeItem(LOCK_KEY)
}

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
}

// Wrong-password counter: after MAX_ATTEMPTS the form is locked for LOCK_SECONDS.
export function readLock() {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY)) ?? { fails: 0, until: 0 }
  } catch {
    return { fails: 0, until: 0 }
  }
}

export function registerFail() {
  const lock = readLock()
  const fails = lock.until && lock.until < Date.now() ? 1 : lock.fails + 1
  const next = fails >= MAX_ATTEMPTS ? { fails: 0, until: Date.now() + LOCK_SECONDS * 1000 } : { fails, until: 0 }
  localStorage.setItem(LOCK_KEY, JSON.stringify(next))
  return next
}
