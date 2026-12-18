// Data access for the Kedai Bang Jun prototype.
// Talks to PostgreSQL directly (Supabase pooler or a local database).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Pool } = pg
const here = path.dirname(fileURLToPath(import.meta.url))
const envPath = path.join(here, '..', '.env')

export function loadEnv() {
  const out = {}
  if (!fs.existsSync(envPath)) return out
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
    if (m) out[m[1]] = m[2]
  }
  return out
}

const env = loadEnv()
const connectionString = process.env.DATABASE_URL || env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL harus ada di .env atau environment.')

// Return DATE columns as plain YYYY-MM-DD strings instead of JS Date objects.
pg.types.setTypeParser(1082, (value) => value)

const remote = /supabase|pooler\.supabase/i.test(connectionString)
export const pool = new Pool({
  connectionString,
  max: Number(process.env.DB_POOL_MAX || 5),
  ssl: remote ? { rejectUnauthorized: false } : undefined,
})

export async function query(text, params = []) {
  const result = await pool.query(text, params)
  return result.rows
}

const MATERIAL_COLUMNS = [
  'ingredient_id', 'ingredient_name', 'category', 'item_type', 'source_type',
  'purchase_unit_interview', 'stock_unit', 'is_stockable', 'unit_basis',
  'verification_status', 'data_source', 'is_synthetic', 'notes', 'stok_minimum',
  'is_aktif', 'updated_at',
]

const TRANSACTION_COLUMNS = [
  'transaction_id', 'transaction_date', 'ingredient_id', 'transaction_type',
  'quantity', 'unit', 'reason', 'data_source', 'is_synthetic', 'assumption_id',
  'notes', 'transaction_time',
]

function pickColumns(row, allowed) {
  return Object.entries(row).filter(([key]) => allowed.includes(key))
}

export async function listMaterials() {
  return query('select * from v_stok_bahan order by ingredient_id')
}

export async function getMaterial(id) {
  return (await query('select * from v_stok_bahan where ingredient_id = $1 limit 1', [id]))[0] || null
}

export async function getHistory(id) {
  return query(
    `select * from v_riwayat_stok
     where ingredient_id = $1
     order by transaction_date desc, transaction_id desc
     limit 20`,
    [id],
  )
}

function nextId(rows, key, prefix, width) {
  const last = rows[0]?.[key] || `${prefix}${'0'.repeat(width)}`
  const n = Number(String(last).replace(/\D/g, '')) + 1
  return `${prefix}${String(n).padStart(width, '0')}`
}

export async function nextMaterialId() {
  const rows = await query('select ingredient_id from bahan_baku order by ingredient_id desc limit 1')
  return nextId(rows, 'ingredient_id', 'B', 3)
}

export async function nextTransactionId() {
  const rows = await query('select transaction_id from transaksi_stok order by transaction_id desc limit 1')
  return nextId(rows, 'transaction_id', 'TX', 6)
}

export async function createMaterial(row) {
  const entries = pickColumns(row, MATERIAL_COLUMNS)
  if (entries.length === 0) return null
  const columns = entries.map(([key]) => key)
  const values = entries.map(([, value]) => value)
  const placeholders = values.map((_, index) => `$${index + 1}`)
  return (await query(
    `insert into bahan_baku (${columns.join(', ')}) values (${placeholders.join(', ')}) returning *`,
    values,
  ))[0]
}

export async function updateMaterial(id, patch) {
  const entries = pickColumns(patch, MATERIAL_COLUMNS)
  if (entries.length === 0) return getMaterial(id)
  const sets = entries.map(([key], index) => `${key} = $${index + 2}`)
  const values = entries.map(([, value]) => value)
  return (await query(
    `update bahan_baku set ${sets.join(', ')} where ingredient_id = $1 returning *`,
    [id, ...values],
  ))[0]
}

export async function listTransactions({ search, type, from, to, page, pageSize }) {
  const conditions = []
  const values = []
  if (type) {
    values.push(type)
    conditions.push(`transaction_type = $${values.length}`)
  }
  if (from) {
    values.push(from)
    conditions.push(`transaction_date >= $${values.length}`)
  }
  if (to) {
    values.push(to)
    conditions.push(`transaction_date <= $${values.length}`)
  }
  if (search) {
    values.push(`%${String(search).replace(/[%_]/g, ' ')}%`)
    conditions.push(`(ingredient_name ilike $${values.length} or coalesce(notes, '') ilike $${values.length})`)
  }
  const where = conditions.length ? `where ${conditions.join(' and ')}` : ''

  const total = Number((await query(`select count(*) as n from v_riwayat_stok ${where}`, values))[0].n)
  const items = await query(
    `select * from v_riwayat_stok ${where}
     order by transaction_date desc, transaction_id desc
     limit $${values.length + 1} offset $${values.length + 2}`,
    [...values, pageSize, (page - 1) * pageSize],
  )
  return { items, total }
}

export async function getTransaction(id) {
  return (await query('select * from v_riwayat_stok where transaction_id = $1 limit 1', [id]))[0] || null
}

export async function hasTransaction(ingredientId) {
  return (await query('select 1 from transaksi_stok where ingredient_id = $1 limit 1', [ingredientId])).length > 0
}

export async function createTransaction(row) {
  const entries = pickColumns(row, TRANSACTION_COLUMNS)
  if (entries.length === 0) return null
  const columns = entries.map(([key]) => key)
  const values = entries.map(([, value]) => value)
  const placeholders = values.map((_, index) => `$${index + 1}`)
  return (await query(
    `insert into transaksi_stok (${columns.join(', ')}) values (${placeholders.join(', ')}) returning *`,
    values,
  ))[0]
}

export async function dashboardSummary() {
  const rows = await query('select status, is_aktif from v_stok_bahan')
  const counts = {}
  for (const r of rows) if (r.is_aktif) counts[r.status] = (counts[r.status] || 0) + 1
  return {
    total: Object.values(counts).reduce((a, b) => a + b, 0),
    Normal: counts.Normal || 0,
    Menipis: counts.Menipis || 0,
    Kritis: counts.Kritis || 0,
    BELUM_DIATUR: counts.BELUM_DIATUR || 0,
  }
}

export async function dashboardAttention() {
  return query(
    `select * from v_stok_bahan
     where is_aktif = true and status in ('Menipis', 'Kritis')
     order by ingredient_id
     limit 8`,
  )
}
