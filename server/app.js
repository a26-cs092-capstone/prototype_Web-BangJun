import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { listMaterials } from './store.js'
import { api } from './api.js'
import { authRouter, requireAuth, seedAuth } from './auth.js'
import { securityHeaders } from './security.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const dist = path.join(root, 'web', 'dist')

try {
  const materials = await listMaterials()
  console.log(`[kedai] database ready: ${materials.length} bahan`)
  const seeded = await seedAuth()
  console.log(`[kedai] auth user ${seeded.username}${seeded.seeded ? ' dibuat' : ' siap'}`)
} catch (e) {
  console.error('[kedai] database connection failed:', e.message)
}

export const app = express()
app.disable('x-powered-by')
app.use(securityHeaders)
app.use(express.json({ limit: '1mb' }))
app.use('/api/v1/auth', authRouter)
app.use('/api/v1', requireAuth)
app.use('/api/v1', (req, res, next) => {
  const isMaterialWrite = req.method !== 'GET' && req.path.startsWith('/materials')
  if (isMaterialWrite && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin yang boleh mengubah data bahan baku.' })
  }
  next()
})
app.use('/api/v1', api)
app.use('/api/health', (req, res) => res.json({ ok: true }))

if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Endpoint tidak ditemukan.' })
    res.sendFile(path.join(dist, 'index.html'))
  })
} else {
  app.get('/', (req, res) => res.send('Jalankan `npm run build --prefix web` dulu untuk membuat frontend.'))
}

app.use((err, req, res, next) => {
  console.error('[kedai] error', err)
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' })
})
