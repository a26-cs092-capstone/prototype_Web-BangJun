// Small security layer: hardening headers and login throttling.
import { query } from './store.js'

const WINDOW_MINUTES = 15
const MAX_FAILURES = 10

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  next()
}

export function clientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  return forwarded || req.socket?.remoteAddress || 'unknown'
}

export async function loginBlocked(ip, username) {
  const rows = await query(
    `select count(*) as n from app_login_attempts
     where success = false
       and attempted_at > now() - make_interval(mins => $1)
       and (ip = $2 or username = $3)`,
    [WINDOW_MINUTES, ip, username],
  )
  return Number(rows[0].n) >= MAX_FAILURES
}

export async function recordLoginAttempt(ip, username, success) {
  await query(
    'insert into app_login_attempts (ip, username, success) values ($1, $2, $3)',
    [ip, username, success],
  )
  if (Math.random() < 0.1) {
    await query("delete from app_login_attempts where attempted_at < now() - interval '2 days'")
  }
}

export const LOGIN_LIMIT = { windowMinutes: WINDOW_MINUTES, maxFailures: MAX_FAILURES }
