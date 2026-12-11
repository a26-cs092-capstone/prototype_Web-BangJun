// Authentication for the Kedai Bang Jun prototype.
// Credentials live in PostgreSQL (app_users), sessions in app_sessions.
import crypto from 'node:crypto'
import { Router } from 'express'
import { supabase } from './store.js'

const { request } = supabase
const SESSION_DAYS = 7
const DEFAULT_USER = { username: 'admin', password: 'admin123', displayName: 'Bang Jun' }

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored || '').split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const candidate = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
}

async function findSession(token) {
  if (!token) return null
  const rows = (await request('app_sessions', {
    params: {
      select: 'token,username,expires_at',
      token: `eq.${token}`,
      expires_at: `gt.${new Date().toISOString()}`,
      limit: 1,
    },
  })).data
  return rows?.[0] || null
}

export async function requireAuth(req, res, next) {
  try {
    const header = String(req.headers.authorization || '')
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    const session = await findSession(token)
    if (!session) return res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir.' })
    req.user = { username: session.username }
    req.sessionToken = session.token
    next()
  } catch (e) {
    next(e)
  }
}

export async function seedAuth() {
  const existing = await request('app_users', {
    params: { select: 'username', username: `eq.${DEFAULT_USER.username}`, limit: 1 },
  })
  if (existing.data?.length) return { seeded: false, username: DEFAULT_USER.username }
  await request('app_users', {
    method: 'POST',
    body: {
      username: DEFAULT_USER.username,
      display_name: DEFAULT_USER.displayName,
      password_hash: hashPassword(DEFAULT_USER.password),
    },
  })
  return { seeded: true, username: DEFAULT_USER.username }
}

export const authRouter = Router()

authRouter.post('/login', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    if (!username || !password) {
      return res.status(400).json({ error: 'Nama pengguna dan kata sandi wajib diisi.' })
    }
    const users = (await request('app_users', {
      params: { select: 'username,display_name,password_hash', username: `eq.${username}`, limit: 1 },
    })).data
    const user = users?.[0]
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' })
    }
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
    await request('app_sessions', {
      method: 'POST',
      body: { token, username: user.username, expires_at: expiresAt },
    })
    res.json({
      token,
      expiresAt,
      user: { username: user.username, displayName: user.display_name || user.username },
    })
  } catch (e) {
    next(e)
  }
})

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const rows = (await request('app_users', {
      params: {
        select: 'username,display_name',
        username: `eq.${req.user.username}`,
        limit: 1,
      },
    })).data
    const user = rows?.[0]
    if (!user) return res.status(401).json({ error: 'Pengguna tidak ditemukan.' })
    res.json({ username: user.username, displayName: user.display_name || user.username })
  } catch (e) {
    next(e)
  }
})

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await request('app_sessions', {
      method: 'DELETE',
      params: { token: `eq.${req.sessionToken}` },
    })
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})
