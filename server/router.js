// Every /api request lands here (see api/router.js and vercel.json).
import { categories, orderStatuses, productTypes } from '../shared/catalog.js'
import { checkLogin, issueToken, verifyToken } from './auth.js'
import { exec, hgetallJson, key, pairs, redis, usingRemote } from './db.js'
import { ensureSeeded } from './seed.js'

class HttpError extends Error {
  constructor(status, message, extra) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

const isEmail = (v) => typeof v === 'string' && v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
const text = (v, max) => String(v ?? '').trim().slice(0, max)
const clientIp = (request) => (request.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim()

// Simple fixed-window limit per IP and action, so forms cannot be flooded.
async function limit(request, action, max, seconds) {
  if (!usingRemote) return // local development and tests
  const k = key(`rl:${action}:${clientIp(request)}`)
  const count = await redis('INCR', k)
  if (count === 1) await redis('EXPIRE', k, String(seconds))
  if (count > max) throw new HttpError(429, 'Too many requests. Please wait a minute and try again.', { retryAfter: seconds })
}

async function body(request) {
  try {
    return await request.json()
  } catch {
    throw new HttpError(400, 'Invalid JSON body')
  }
}

// ---------- data access ----------
async function getProducts() {
  const [productsFlat, stockFlat] = await exec([
    ['HGETALL', key('products')],
    ['HGETALL', key('stock')],
  ])
  const stock = pairs(stockFlat)
  return Object.values(pairs(productsFlat))
    .map((v) => JSON.parse(v))
    .map((p) => ({ ...p, stock: Number(stock[p.id] ?? 0) }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

async function getOrder(id) {
  const raw = await redis('HGET', key('orders'), id)
  if (!raw) throw new HttpError(404, 'Order not found')
  return JSON.parse(raw)
}

async function getPromo(code) {
  const raw = await redis('HGET', key('promos'), String(code ?? '').trim().toUpperCase())
  return raw ? JSON.parse(raw) : null
}

function cleanProduct(input, existing = {}) {
  const p = { ...existing }
  if (input.name !== undefined) p.name = text(input.name, 80)
  if (!p.name || p.name.length < 3) throw new HttpError(400, 'Name must be at least 3 characters')
  if (input.price !== undefined) p.price = Math.round(Number(input.price))
  if (!(p.price > 0 && p.price < 100000)) throw new HttpError(400, 'Price must be between £1 and £99,999')
  if (input.category !== undefined) {
    if (!categories.some((c) => c.slug === input.category)) throw new HttpError(400, 'Unknown category')
    p.categories = [input.category, ...(existing.categories ?? []).filter((c) => c !== input.category)].slice(0, 2)
  }
  if (input.type !== undefined) {
    if (!productTypes.some((t) => t.slug === input.type)) throw new HttpError(400, 'Unknown product type')
    p.type = input.type
  }
  for (const [field, max] of [['designer', 60], ['material', 60], ['short', 140], ['description', 800], ['imageKey', 30]]) {
    if (input[field] !== undefined) p[field] = text(input[field], max)
  }
  if (input.dims) p.dims = { height: text(input.dims.height, 12) || '—', width: text(input.dims.width, 12) || '—', depth: text(input.dims.depth, 12) || '—' }
  return p
}

// ---------- routes ----------
const routes = {
  'GET products': async () => json(await getProducts()),

  'POST promo': async (request) => {
    await limit(request, 'promo', 30, 600)
    const { code } = await body(request)
    const promo = await getPromo(code)
    if (!promo || !promo.active) throw new HttpError(404, 'This code is not valid')
    return json({ code: promo.code, percent: promo.percent })
  },

  'POST orders': async (request) => {
    await limit(request, 'orders', 10, 600)
    const input = await body(request)
    const customer = text(input.customer, 80)
    const email = text(input.email, 200).toLowerCase()
    const address = text(input.address, 200)
    if (customer.length < 2) throw new HttpError(400, 'Please enter your name')
    if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email')
    if (address.length < 6) throw new HttpError(400, 'Please enter a delivery address')
    if (!Array.isArray(input.items) || !input.items.length || input.items.length > 30) throw new HttpError(400, 'Your bag is empty')

    const products = await getProducts()
    const items = input.items.map(({ id, qty }) => {
      const p = products.find((x) => x.id === id)
      const n = Math.floor(Number(qty))
      if (!p) throw new HttpError(409, 'A piece in your bag is no longer available')
      if (!(n >= 1 && n <= 99)) throw new HttpError(400, 'Invalid quantity')
      if (n > p.stock) throw new HttpError(409, `Only ${p.stock} × ${p.name} left in the studio`)
      return { id: p.id, name: p.name, price: p.price, qty: n, imageKey: p.imageKey }
    })

    let promo = null
    if (input.promo) {
      promo = await getPromo(input.promo)
      if (!promo || !promo.active) throw new HttpError(409, 'The promo code is no longer valid')
    }
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0)
    const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0
    const no = await redis('INCR', key('orderSeq'))
    const createdAt = new Date().toISOString()
    const order = {
      id: `AV-${no}`,
      customer,
      email,
      address,
      items,
      subtotal,
      discount,
      promo: promo?.code ?? null,
      total: subtotal - discount,
      status: 'Processing',
      history: [{ status: 'Processing', at: createdAt }],
      createdAt,
    }
    await exec([
      ['HSET', key('orders'), order.id, JSON.stringify(order)],
      ...items.map((it) => ['HINCRBY', key('stock'), it.id, String(-it.qty)]),
      ...(promo ? [['HINCRBY', key('promoUses'), promo.code, '1']] : []),
    ])
    return json(order, 201)
  },

  'POST messages': async (request) => {
    await limit(request, 'messages', 8, 600)
    const input = await body(request)
    const type = input.type === 'showroom' ? 'showroom' : 'contact'
    const email = text(input.email, 200).toLowerCase()
    if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email')
    const message = type === 'showroom' ? text(input.message, 2000) || 'Showroom viewing request' : text(input.message, 2000)
    if (type === 'contact' && message.length < 5) throw new HttpError(400, 'Please write a short message')
    const id = String(await redis('INCR', key('msgSeq')))
    const record = { id, type, name: text(input.name, 80), email, message, read: false, createdAt: new Date().toISOString() }
    await redis('HSET', key('messages'), id, JSON.stringify(record))
    return json({ ok: true }, 201)
  },

  'POST subscribe': async (request) => {
    await limit(request, 'subscribe', 8, 600)
    const input = await body(request)
    const email = text(input.email, 200).toLowerCase()
    if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email')
    const existing = await redis('HGET', key('subscribers'), email)
    if (!existing) {
      await redis('HSET', key('subscribers'), email, JSON.stringify({ email, source: text(input.source, 30) || 'newsletter', createdAt: new Date().toISOString() }))
    }
    return json({ ok: true, already: Boolean(existing) }, existing ? 200 : 201)
  },

  'POST admin/login': async (request) => {
    const k = key(`login-fails:${clientIp(request)}`)
    const fails = Number((await redis('GET', k)) ?? 0)
    if (fails >= 5) throw new HttpError(429, 'Too many attempts. Try again in 5 minutes.', { retryAfter: 300 })
    const { login, password, remember } = await body(request)
    if (!checkLogin(login, password)) {
      const [n] = await exec([['INCR', k], ['EXPIRE', k, '300']])
      throw new HttpError(401, 'Wrong login or password', { attemptsLeft: Math.max(0, 5 - n) })
    }
    await redis('DEL', k)
    return json(issueToken(Boolean(remember)))
  },

  // ---------- admin (token required) ----------
  'GET admin/data': async () => {
    const [products, orders, messages, subscribers, promos, usesFlat] = await Promise.all([
      getProducts(),
      hgetallJson('orders'),
      hgetallJson('messages'),
      hgetallJson('subscribers'),
      hgetallJson('promos'),
      redis('HGETALL', key('promoUses')),
    ])
    const uses = pairs(usesFlat)
    const newestFirst = (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    return json({
      products,
      orders: orders.sort(newestFirst),
      messages: messages.sort(newestFirst),
      subscribers: subscribers.sort(newestFirst),
      promos: promos.map((p) => ({ ...p, uses: Number(uses[p.code] ?? 0) })).sort(newestFirst),
    })
  },

  'PATCH admin/orders/:id': async (request, { id }) => {
    const { status } = await body(request)
    if (!orderStatuses.includes(status)) throw new HttpError(400, 'Unknown status')
    const order = await getOrder(id)
    if (order.status !== status) {
      order.status = status
      order.history = [...(order.history ?? []), { status, at: new Date().toISOString() }]
      await redis('HSET', key('orders'), id, JSON.stringify(order))
    }
    return json(order)
  },

  'POST admin/products': async (request) => {
    const input = await body(request)
    const product = cleanProduct(input, { categories: [], type: 'homeware', designer: 'Avion Studio', material: 'Studio edition', imageKey: 'studio', dims: { height: '—', width: '—', depth: '—' } })
    product.id = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!product.categories.length) product.categories = ['ceramics']
    product.short ||= 'New studio edition.'
    product.description ||= 'A new piece from the Avion studio, made in a small numbered batch.'
    product.added = Date.now()
    product.popularity = 50
    product.order = -Date.now()
    if (await redis('HGET', key('products'), product.id)) throw new HttpError(409, 'A piece with this name already exists')
    const stock = Math.max(0, Math.min(9999, Math.floor(Number(input.stock) || 0)))
    await exec([
      ['HSET', key('products'), product.id, JSON.stringify(product)],
      ['HSET', key('stock'), product.id, String(stock)],
    ])
    return json({ ...product, stock }, 201)
  },

  'PATCH admin/products/:id': async (request, { id }) => {
    const raw = await redis('HGET', key('products'), id)
    if (!raw) throw new HttpError(404, 'Piece not found')
    const input = await body(request)
    const product = cleanProduct(input, JSON.parse(raw))
    const commands = [['HSET', key('products'), id, JSON.stringify(product)]]
    if (input.stock !== undefined) commands.push(['HSET', key('stock'), id, String(Math.max(0, Math.min(9999, Math.floor(Number(input.stock) || 0))))])
    await exec(commands)
    return json((await getProducts()).find((p) => p.id === id))
  },

  'DELETE admin/products/:id': async (_request, { id }) => {
    await exec([
      ['HDEL', key('products'), id],
      ['HDEL', key('stock'), id],
    ])
    return json({ ok: true })
  },

  'PATCH admin/messages/:id': async (request, { id }) => {
    const raw = await redis('HGET', key('messages'), id)
    if (!raw) throw new HttpError(404, 'Message not found')
    const { read } = await body(request)
    const message = { ...JSON.parse(raw), read: Boolean(read) }
    await redis('HSET', key('messages'), id, JSON.stringify(message))
    return json(message)
  },

  'DELETE admin/messages/:id': async (_request, { id }) => {
    await redis('HDEL', key('messages'), id)
    return json({ ok: true })
  },

  'DELETE admin/subscribers/:id': async (_request, { id }) => {
    await redis('HDEL', key('subscribers'), id.toLowerCase())
    return json({ ok: true })
  },

  'POST admin/promos': async (request) => {
    const input = await body(request)
    const code = text(input.code, 20).toUpperCase()
    const percent = Math.round(Number(input.percent))
    if (!/^[A-Z0-9-]{3,20}$/.test(code)) throw new HttpError(400, 'Use 3–20 letters, digits or dashes')
    if (!(percent >= 1 && percent <= 90)) throw new HttpError(400, 'Discount must be 1–90%')
    if (await redis('HGET', key('promos'), code)) throw new HttpError(409, 'This code already exists')
    const promo = { code, percent, active: true, createdAt: new Date().toISOString() }
    await redis('HSET', key('promos'), code, JSON.stringify(promo))
    return json({ ...promo, uses: 0 }, 201)
  },

  'PATCH admin/promos/:id': async (request, { id }) => {
    const promo = await getPromo(id)
    if (!promo) throw new HttpError(404, 'Code not found')
    const { active } = await body(request)
    const next = { ...promo, active: Boolean(active) }
    await redis('HSET', key('promos'), promo.code, JSON.stringify(next))
    return json(next)
  },

  'DELETE admin/promos/:id': async (_request, { id }) => {
    await redis('HDEL', key('promos'), id.toUpperCase())
    return json({ ok: true })
  },
}

// Match "PATCH admin/orders/AV-1050" against "PATCH admin/orders/:id".
function match(method, path) {
  for (const [pattern, handler] of Object.entries(routes)) {
    const [m, p] = pattern.split(' ')
    if (m !== method) continue
    const a = p.split('/')
    const b = path.split('/')
    if (a.length !== b.length) continue
    const params = {}
    if (a.every((seg, i) => (seg.startsWith(':') ? ((params[seg.slice(1)] = decodeURIComponent(b[i])), true) : seg === b[i]))) {
      return { handler, params, admin: p.startsWith('admin/') && p !== 'admin/login' }
    }
  }
  return null
}

export async function handle(request) {
  try {
    const url = new URL(request.url)
    const path = (url.searchParams.get('path') ?? url.pathname.replace(/^\/api\/?/, '')).replace(/^\/+|\/+$/g, '')
    const found = match(request.method, path)
    if (!found) throw new HttpError(404, 'Not found')
    if (found.admin && !verifyToken(request.headers.get('authorization'))) throw new HttpError(401, 'Please sign in again')
    await ensureSeeded()
    return await found.handler(request, found.params)
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message, ...error.extra }, error.status)
    console.error(error)
    return json({ error: 'Something went wrong on the server' }, 500)
  }
}
