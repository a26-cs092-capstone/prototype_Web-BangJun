// QA otomatis untuk API fullstack Kedai Bang Jun.
// Jalankan: node qa/api-tests.mjs [baseUrl]
import fs from 'node:fs'
import path from 'node:path'

const BASE = (process.argv[2] || process.env.QA_BASE_URL || 'https://kedai-bang-jun.vercel.app').replace(/\/$/, '')
const API = `${BASE}/api/v1`
const results = []
let token = ''
let testMaterialId = null

async function call(pathname, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth && token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API}${pathname}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { status: response.status, data, headers: response.headers }
}

async function test(name, run) {
  try {
    const detail = await run()
    results.push({ name, status: 'LULUS', detail: detail || '' })
    console.log(`LULUS  ${name}`)
  } catch (error) {
    results.push({ name, status: 'GAGAL', detail: error.message })
    console.log(`GAGAL  ${name}: ${error.message}`)
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message)
}

await test('Login dengan kredensial salah ditolak', async () => {
  const r = await call('/auth/login', { method: 'POST', auth: false, body: { username: 'admin', password: 'salah' } })
  expect(r.status === 401, `diharapkan 401, dapat ${r.status}`)
  return 'HTTP 401, pesan kredensial salah'
})

await test('Login valid mengembalikan token', async () => {
  const r = await call('/auth/login', { method: 'POST', auth: false, body: { username: 'admin', password: 'admin123' } })
  expect(r.status === 200 && r.data?.token, `diharapkan token, dapat ${r.status}`)
  token = r.data.token
  return `token diterima untuk user ${r.data.user.username}`
})

await test('Akses data tanpa token ditolak', async () => {
  const r = await call('/materials', { auth: false })
  expect(r.status === 401, `diharapkan 401, dapat ${r.status}`)
  return 'HTTP 401'
})

await test('Security headers aktif', async () => {
  const r = await call('/materials', { auth: false })
  const required = ['x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy']
  const missing = required.filter((header) => !r.headers.get(header))
  expect(missing.length === 0, `header hilang: ${missing.join(', ')}`)
  return required.map((h) => `${h}=${r.headers.get(h)}`).join(', ')
})

await test('Daftar bahan baku tampil', async () => {
  const r = await call('/materials')
  expect(r.status === 200 && Array.isArray(r.data) && r.data.length > 0, `status ${r.status}`)
  return `${r.data.length} bahan`
})

await test('Tambah bahan baku valid', async () => {
  const r = await call('/materials', { method: 'POST', body: { name: `QA Uji Otomatis ${Date.now()}`, unit: 'kg', minimumStock: 2 } })
  expect(r.status === 201 && r.data?.id, `diharapkan 201, dapat ${r.status}: ${JSON.stringify(r.data)}`)
  testMaterialId = r.data.id
  return `dibuat ${r.data.id} (${r.data.name})`
})

await test('Ubah data bahan baku', async () => {
  const newName = `QA Uji Otomatis Edit ${Date.now()}`
  const r = await call(`/materials/${testMaterialId}`, { method: 'PATCH', body: { name: newName } })
  expect(r.status === 200 && r.data.name === newName, `status ${r.status}: ${JSON.stringify(r.data)}`)
  return `${testMaterialId} diubah namanya`
})

await test('Tolak bahan dengan nama kosong', async () => {
  const r = await call('/materials', { method: 'POST', body: { name: '   ', unit: 'kg', minimumStock: 1 } })
  expect(r.status === 400, `diharapkan 400, dapat ${r.status}`)
  return r.data?.error || 'HTTP 400'
})

await test('Tolak bahan dengan stok minimum negatif', async () => {
  const r = await call('/materials', { method: 'POST', body: { name: `QA Negatif ${Date.now()}`, unit: 'kg', minimumStock: -5 } })
  expect(r.status === 400, `diharapkan 400, dapat ${r.status}`)
  return r.data?.error || 'HTTP 400'
})

await test('Stok masuk menambah saldo', async () => {
  const before = (await call(`/materials/${testMaterialId}`)).data.currentStock
  const r = await call('/transactions/stock-in', {
    method: 'POST',
    body: { materialId: testMaterialId, quantity: 5, unit: 'kg', date: '2026-12-18', time: '10:00', notes: 'QA stok masuk' },
  })
  expect(r.status === 201, `diharapkan 201, dapat ${r.status}: ${JSON.stringify(r.data)}`)
  const after = (await call(`/materials/${testMaterialId}`)).data.currentStock
  expect(after === before + 5, `saldo ${before} -> ${after}, diharapkan +5`)
  return `${r.data.id}: saldo ${before} -> ${after}`
})

await test('Stok keluar mengurangi saldo', async () => {
  const before = (await call(`/materials/${testMaterialId}`)).data.currentStock
  const r = await call('/transactions/stock-out', {
    method: 'POST',
    body: { materialId: testMaterialId, quantity: 2, unit: 'kg', reason: 'Penggunaan operasional', date: '2026-12-18', time: '10:05', notes: 'QA stok keluar' },
  })
  expect(r.status === 201, `diharapkan 201, dapat ${r.status}: ${JSON.stringify(r.data)}`)
  const after = (await call(`/materials/${testMaterialId}`)).data.currentStock
  expect(after === before - 2, `saldo ${before} -> ${after}, diharapkan -2`)
  return `${r.data.id}: saldo ${before} -> ${after}`
})

await test('Tolak stok keluar melebihi saldo', async () => {
  const r = await call('/transactions/stock-out', {
    method: 'POST',
    body: { materialId: testMaterialId, quantity: 999, unit: 'kg', reason: 'Penggunaan operasional', date: '2026-12-18', time: '10:06' },
  })
  expect(r.status === 400, `diharapkan 400, dapat ${r.status}`)
  return r.data?.error
})

await test('Tolak satuan yang tidak sesuai', async () => {
  const r = await call('/transactions/stock-out', {
    method: 'POST',
    body: { materialId: testMaterialId, quantity: 1, unit: 'pcs', reason: 'Penggunaan operasional', date: '2026-12-18', time: '10:07' },
  })
  expect(r.status === 400, `diharapkan 400, dapat ${r.status}`)
  return r.data?.error
})

await test('Tolak transaksi tanpa tanggal/waktu', async () => {
  const r = await call('/transactions/stock-in', {
    method: 'POST',
    body: { materialId: testMaterialId, quantity: 1, unit: 'kg', notes: 'tanpa tanggal' },
  })
  expect(r.status === 400, `diharapkan 400, dapat ${r.status}`)
  return r.data?.error
})

await test('Riwayat transaksi memuat transaksi baru', async () => {
  const r = await call('/transactions?search=QA&pageSize=20')
  expect(r.status === 200 && r.data.total >= 2, `total ${r.data?.total}`)
  return `${r.data.total} transaksi cocok`
})

await test('Dashboard summary mengikuti data', async () => {
  const r = await call('/dashboard/summary')
  expect(r.status === 200 && typeof r.data.total === 'number', `status ${r.status}`)
  return JSON.stringify(r.data)
})

await test('Dashboard attention hanya Menipis/Kritis', async () => {
  const r = await call('/dashboard/attention')
  const invalid = r.data.filter((item) => !['Menipis', 'Kritis'].includes(item.status))
  expect(r.status === 200 && invalid.length === 0, `status tidak valid: ${invalid.length}`)
  return `${r.data.length} bahan perlu perhatian`
})

await test('AI predict dengan input valid', async () => {
  const r = await call('/ai/predict', {
    method: 'POST',
    body: { features: { days_of_stock: 1.2, closing_stock: 2.5, stock_unit: 'kg', category: 'Protein' } },
  })
  expect(r.status === 200 && ['AMAN', 'MENIPIS', 'SEGERA_BELI'].includes(r.data.status), `status ${r.status}: ${JSON.stringify(r.data)}`)
  return `${r.data.label} (${Math.round(r.data.confidence * 100)}%)`
})

await test('AI predict menolak input tidak valid', async () => {
  const r = await call('/ai/predict', { method: 'POST', body: { features: 'bukan objek' } })
  expect(r.status === 422, `diharapkan 422, dapat ${r.status}`)
  return 'HTTP 422 dari validasi skema'
})

await test('AI assistant menjawab dengan konteks stok', async () => {
  const materials = (await call('/materials')).data.filter((m) => m.active)
  const stockSummary = {
    total: materials.length,
    safe: materials.filter((m) => m.status === 'Normal').length,
    materials: materials.map((m) => ({ name: m.name, stock: m.currentStock, unit: m.unit, minimum: m.minimumStock, status: m.status })),
  }
  const r = await call('/ai/assistant', {
    method: 'POST',
    body: { question: 'Berapa total bahan baku yang dipantau?', stockSummary },
  })
  expect(r.status === 200 && typeof r.data.answer === 'string' && r.data.answer.length > 10, `status ${r.status}`)
  return `provider ${r.data.provider}: ${r.data.answer.slice(0, 120)}`
})

await test('Arsip bahan uji', async () => {
  const r = await call(`/materials/${testMaterialId}`, { method: 'PATCH', body: { active: false } })
  expect(r.status === 200 && r.data.active === false, `status ${r.status}`)
  return `${testMaterialId} diarsipkan`
})

const summary = {
  base: BASE,
  ranAt: new Date().toISOString(),
  total: results.length,
  passed: results.filter((r) => r.status === 'LULUS').length,
  failed: results.filter((r) => r.status === 'GAGAL').length,
  results,
}

const outDir = path.resolve(import.meta.dirname)
fs.writeFileSync(path.join(outDir, 'last-run.json'), JSON.stringify(summary, null, 2))
console.log(`\n${summary.passed}/${summary.total} lulus, ${summary.failed} gagal`)
process.exit(summary.failed ? 1 : 0)
