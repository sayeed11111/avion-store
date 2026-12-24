import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

/*
  The admin login and password are checked here, on the server.
  On Vercel set ADMIN_PASSWORD (the password) and ADMIN_SECRET (any long random string).
  The login is "admin" unless ADMIN_LOGIN says otherwise; case and spaces around it are ignored.
  Without them (local development) the default studio password works.
*/
const SALT = 'avion-studio:'
const DEFAULT_LOGIN = 'admin'
const DEFAULT_HASH = '401d2deabbff0b0bebcc38d3678b5dfb7b282fc0294af8fdbafc4d67cffbbb98'
const TOKEN_HOURS = 8

const sha256 = (text) => createHash('sha256').update(text).digest('hex')
const expectedHash = () => (process.env.ADMIN_PASSWORD ? sha256(SALT + process.env.ADMIN_PASSWORD) : DEFAULT_HASH)
const secret = () => process.env.ADMIN_SECRET || `dev-only:${expectedHash()}`

function safeEqual(a, b) {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && timingSafeEqual(x, y)
}

const normalLogin = (login) => String(login ?? '').trim().toLowerCase()
const expectedLogin = () => normalLogin(process.env.ADMIN_LOGIN || DEFAULT_LOGIN)

const checkPassword = (password) => safeEqual(sha256(SALT + String(password ?? '')), expectedHash())

// Both are always checked, so the answer does not reveal which one was wrong.
export function checkLogin(login, password) {
  const loginOk = safeEqual(normalLogin(login), expectedLogin())
  const passwordOk = checkPassword(password)
  return loginOk && passwordOk
}

const sign = (payload) => createHmac('sha256', secret()).update(payload).digest('base64url')

export function issueToken(remember = false) {
  const exp = Date.now() + (remember ? 7 * 24 : TOKEN_HOURS) * 3600 * 1000
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url')
  return { token: `${payload}.${sign(payload)}`, expiresAt: exp }
}

export function verifyToken(header) {
  const token = String(header ?? '').replace(/^Bearer\s+/i, '')
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeEqual(sign(payload), signature)) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return data.role === 'admin' && data.exp > Date.now()
  } catch {
    return false
  }
}
