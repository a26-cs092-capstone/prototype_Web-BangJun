// Proxy to the Python AI service (prototype-ai-stock-assistant).
import { Router } from 'express'
import { loadEnv } from './store.js'

const env = loadEnv()
const BASE = (process.env.AI_SERVICE_URL || env.AI_SERVICE_URL || '').replace(/\/+$/, '')
export const aiRouter = Router()

async function forward(path, { method = 'POST', body } = {}) {
  if (!BASE) {
    const error = new Error('Layanan AI belum dikonfigurasi (AI_SERVICE_URL kosong).')
    error.status = 503
    throw error
  }
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  })
  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = { error: text } }
  if (!response.ok) {
    const detail = Array.isArray(data?.detail)
      ? data.detail.map((item) => item?.msg || JSON.stringify(item)).join('; ')
      : data?.detail
    const error = new Error(detail || data?.error || `Layanan AI menolak permintaan (${response.status}).`)
    error.status = response.status
    throw error
  }
  return data
}

aiRouter.get('/health', async (req, res, next) => {
  try {
    res.json(await forward('/health', { method: 'GET' }))
  } catch (e) { next(e) }
})

aiRouter.post('/predict', async (req, res, next) => {
  try {
    res.json(await forward('/predict', { body: { features: req.body?.features || {} } }))
  } catch (e) { next(e) }
})

aiRouter.post('/assistant', async (req, res, next) => {
  try {
    res.json(await forward('/assistant', {
      body: {
        question: String(req.body?.question || ''),
        features: req.body?.features || null,
        stock_summary: req.body?.stockSummary || null,
      },
    }))
  } catch (e) { next(e) }
})
