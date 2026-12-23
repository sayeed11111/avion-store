/*
  Tiny Redis client.
  - On Vercel: Upstash Redis over its REST API (env vars come from the Vercel Marketplace integration).
  - Locally (no env vars): the same commands run against a JSON file in .data/, so the site and
    the tests work offline and never touch the real database.
*/
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
export const PREFIX = process.env.AVION_DB_PREFIX || 'avion:'
export const usingRemote = Boolean(REST_URL && REST_TOKEN)

export const key = (name) => PREFIX + name

// ---------- Upstash REST ----------
async function remoteExec(commands) {
  const res = await fetch(`${REST_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  })
  if (!res.ok) throw new Error(`Database error ${res.status}`)
  const out = await res.json()
  return out.map((r) => {
    if (r.error) throw new Error(`Database error: ${r.error}`)
    return r.result
  })
}

// ---------- Local file (development) ----------
const FILE = process.env.AVION_DEV_DB || join(process.cwd(), '.data', 'dev-db.json')
let mem = null

function load() {
  if (mem) return mem
  try {
    mem = JSON.parse(readFileSync(FILE, 'utf8'))
  } catch {
    mem = {}
  }
  return mem
}

function save() {
  mkdirSync(dirname(FILE), { recursive: true })
  writeFileSync(FILE, JSON.stringify(mem))
}

const hash = (db, k) => (db[k] && typeof db[k] === 'object' ? db[k] : (db[k] = {}))

function localOne(db, [cmd, k, ...args]) {
  const ttl = (db.__ttl ??= {})
  if (ttl[k] && ttl[k] < Date.now()) {
    delete db[k]
    delete ttl[k]
  }
  switch (cmd.toUpperCase()) {
    case 'GET':
      return typeof db[k] === 'string' ? db[k] : null
    case 'SET': {
      if (args.includes('NX') && k in db) return null
      db[k] = String(args[0])
      return 'OK'
    }
    case 'DEL':
      return [k, ...args].reduce((n, x) => (x in db ? (delete db[x], delete ttl[x], n + 1) : n), 0)
    case 'EXISTS':
      return k in db ? 1 : 0
    case 'INCR':
    case 'INCRBY': {
      const next = Number(db[k] ?? 0) + Number(cmd.toUpperCase() === 'INCR' ? 1 : args[0])
      db[k] = String(next)
      return next
    }
    case 'EXPIRE':
      if (!(k in db)) return 0
      ttl[k] = Date.now() + Number(args[0]) * 1000
      return 1
    case 'HGET': {
      const h = db[k]
      return h && typeof h === 'object' && args[0] in h ? h[args[0]] : null
    }
    case 'HSET': {
      const h = hash(db, k)
      let added = 0
      for (let i = 0; i < args.length; i += 2) {
        if (!(args[i] in h)) added++
        h[args[i]] = String(args[i + 1])
      }
      return added
    }
    case 'HDEL': {
      const h = hash(db, k)
      return args.reduce((n, f) => (f in h ? (delete h[f], n + 1) : n), 0)
    }
    case 'HGETALL': {
      const h = db[k]
      return h && typeof h === 'object' ? Object.entries(h).flat() : []
    }
    case 'HINCRBY': {
      const h = hash(db, k)
      const next = Number(h[args[0]] ?? 0) + Number(args[1])
      h[args[0]] = String(next)
      return next
    }
    default:
      throw new Error(`Unsupported command in dev database: ${cmd}`)
  }
}

async function localExec(commands) {
  const db = load()
  const out = commands.map((c) => localOne(db, c))
  save()
  return out
}

// ---------- Public API ----------
export const exec = (commands) => (usingRemote ? remoteExec(commands) : localExec(commands))
export const redis = async (...command) => (await exec([command]))[0]

// HGETALL returns [field, value, field, value...]; turn it into { field: value }.
export function pairs(flat) {
  const out = {}
  for (let i = 0; i < (flat?.length ?? 0); i += 2) out[flat[i]] = flat[i + 1]
  return out
}

export async function hgetallJson(name) {
  return Object.values(pairs(await redis('HGETALL', key(name)))).map((v) => JSON.parse(v))
}
