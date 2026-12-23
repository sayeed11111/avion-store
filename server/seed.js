// First-run data so the store and the admin panel are not empty.
import { baseProducts } from '../shared/catalog.js'
import { exec, key, redis } from './db.js'

const customers = [
  ['Amelia Vance', 'amelia.vance@example.com', '12 Elgin Crescent, London W11 2JA'],
  ['Oliver Grant', 'oliver.grant@example.com', '4 Harbour Street, Brighton BN1 2PQ'],
  ['Clara Chen', 'clara.chen@example.com', '88 Deansgate, Manchester M3 2ER'],
  ['Marcus Reed', 'marcus.reed@example.com', '17 Queen Street, Edinburgh EH2 1JX'],
  ['Sofia Lindqvist', 'sofia.lindqvist@example.com', '3 Park Row, Leeds LS1 5HD'],
  ['Hannah Moss', 'hannah.moss@example.com', '25 Clifton Road, Bristol BS8 1AB'],
  ['James Okafor', 'james.okafor@example.com', '61 Bold Street, Liverpool L1 4EZ'],
  ['Ella Fischer', 'ella.fischer@example.com', '9 Mill Lane, Cambridge CB2 1RX'],
  ['Noah Patel', 'noah.patel@example.com', '140 Broad Street, Birmingham B15 1AE'],
  ['Isla Murray', 'isla.murray@example.com', '2 Royal Crescent, Bath BA1 2LR'],
]

// Small deterministic random generator, so every fresh database looks the same.
function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedOrders(now = Date.now()) {
  const rand = rng(2026)
  const orders = []
  const day = 24 * 3600 * 1000
  let no = 1010
  // About 84 orders spread over the last 70 days, newest last.
  for (let i = 0; i < 84; i++) {
    const ageDays = 70 - (i * 70) / 84 - rand() * 0.8
    const createdAt = new Date(now - ageDays * day)
    const [name, email, address] = customers[Math.floor(rand() * customers.length)]
    const count = rand() < 0.75 ? 1 : 2
    const items = []
    for (let j = 0; j < count; j++) {
      const p = baseProducts[Math.floor(rand() * baseProducts.length)]
      if (items.some((it) => it.id === p.id)) continue
      items.push({ id: p.id, name: p.name, price: p.price, qty: rand() < 0.85 ? 1 : 2, imageKey: p.imageKey })
    }
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0)
    const status = ageDays > 9 ? 'Delivered' : ageDays > 3 ? 'Shipped' : 'Processing'
    const history = [{ status: 'Processing', at: createdAt.toISOString() }]
    if (status !== 'Processing') history.push({ status: 'Shipped', at: new Date(+createdAt + 1.2 * day).toISOString() })
    if (status === 'Delivered') history.push({ status: 'Delivered', at: new Date(+createdAt + 3.1 * day).toISOString() })
    orders.push({
      id: `AV-${++no}`,
      customer: name,
      email,
      address,
      items,
      subtotal,
      discount: 0,
      promo: null,
      total: subtotal,
      status,
      history,
      createdAt: createdAt.toISOString(),
    })
  }
  return { orders, lastNo: no }
}

let seeded = false

export async function ensureSeeded() {
  if (seeded) return
  // Only the first caller seeds; SET NX makes this safe when two requests arrive together.
  const first = await redis('SET', key('seeded'), new Date().toISOString(), 'NX')
  seeded = true
  if (first !== 'OK') return
  const { orders, lastNo } = seedOrders()
  const now = new Date().toISOString()
  const productFields = baseProducts.flatMap(({ stock: _stock, ...p }, order) => [p.id, JSON.stringify({ ...p, order })])
  const stockFields = baseProducts.flatMap((p) => [p.id, String(p.stock)])
  const orderFields = orders.flatMap((o) => [o.id, JSON.stringify(o)])
  const messages = [
    { id: '1', type: 'contact', name: 'Priya Shah', email: 'priya.shah@example.com', message: 'Hi! Does the Dandy Chair come in a darker leather? I would love one for my study.', read: false, createdAt: now },
    { id: '2', type: 'showroom', name: '', email: 'tom.becker@example.com', message: 'Showroom viewing request', read: false, createdAt: now },
    { id: '3', type: 'contact', name: 'Lucas Martin', email: 'lucas.martin@example.com', message: 'My vase set arrived beautifully packed — thank you. Will you restock the Nordic table soon?', read: true, createdAt: now },
  ]
  const subscribers = ['amelia.vance@example.com', 'noah.patel@example.com', 'isla.murray@example.com']
  await exec([
    ['HSET', key('products'), ...productFields],
    ['HSET', key('stock'), ...stockFields],
    ['HSET', key('orders'), ...orderFields],
    ['SET', key('orderSeq'), String(lastNo)],
    ['HSET', key('promos'), 'AVION10', JSON.stringify({ code: 'AVION10', percent: 10, active: true, createdAt: now })],
    ['HSET', key('messages'), ...messages.flatMap((m) => [m.id, JSON.stringify(m)])],
    ['SET', key('msgSeq'), '3'],
    ['HSET', key('subscribers'), ...subscribers.flatMap((email) => [email, JSON.stringify({ email, source: 'newsletter', createdAt: now })])],
  ])
}
