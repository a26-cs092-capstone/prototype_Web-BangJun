// Authentication for the Kedai Bang Jun prototype.
// Credentials live in PostgreSQL (app_users), sessions in app_sessions.
import crypto from 'node:crypto'
import { Router } from 'express'
import { query } from './store.js'
import { clientIp, loginBlocked, recordLoginAttempt } from './security.js'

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
  const rows = await query(
    `select s.token, s.username, u.role from app_sessions s
     join app_users u on u.username = s.username
     where s.token = $1 and s.expires_at > now() limit 1`,
    [token],
  )
  return rows[0] || null
}

export async function requireAuth(req, res, next) {
  try {
    const header = String(req.headers.authorization || '')
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    const session = await findSession(token)
    if (!session) return res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir.' })
    req.user = { username: session.username, role: session.role }
    req.sessionToken = session.token
    next()
  } catch (e) {
    next(e)
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Akses ditolak untuk peran akun ini.' })
    }
    next()
  }
}

export async function seedAuth() {
  const existing = await query('select username from app_users where username = $1 limit 1', [DEFAULT_USER.username])
  if (existing.length) return { seeded: false, username: DEFAULT_USER.username }
  await query(
    'insert into app_users (username, display_name, password_hash) values ($1, $2, $3)',
    [DEFAULT_USER.username, DEFAULT_USER.displayName, hashPassword(DEFAULT_USER.password)],
  )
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
    const ip = clientIp(req)
    if (await loginBlocked(ip, username)) {
      return res.status(429).json({ error: 'Terlalu banyak percobaan login. Coba lagi 15 menit lagi.' })
    }
    const user = (await query(
      'select username, display_name, password_hash, role from app_users where username = $1 limit 1',
      [username],
    ))[0]
    if (!user || !verifyPassword(password, user.password_hash)) {
      await recordLoginAttempt(ip, username, false)
      return res.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' })
    }
    await recordLoginAttempt(ip, username, true)
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
    await query(
      'insert into app_sessions (token, username, expires_at) values ($1, $2, $3)',
      [token, user.username, expiresAt],
    )
    res.json({
      token,
      expiresAt,
      user: { username: user.username, displayName: user.display_name || user.username, role: user.role },
    })
  } catch (e) {
    next(e)
  }
})

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = (await query(
      'select username, display_name, role from app_users where username = $1 limit 1',
      [req.user.username],
    ))[0]
    if (!user) return res.status(401).json({ error: 'Pengguna tidak ditemukan.' })
    res.json({ username: user.username, displayName: user.display_name || user.username, role: user.role })
  } catch (e) {
    next(e)
  }
})

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await query('delete from app_sessions where token = $1', [req.sessionToken])
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})
