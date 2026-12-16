// API client for the Kedai Bang Jun backend (Express + PostgREST/Supabase).
const BASE = '/api/v1'
const TOKEN_KEY = 'kedai-bang-jun-token'

function readToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || window.sessionStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

let token = readToken()

export function getToken() {
  return token
}

export function setToken(value, persist = false) {
  token = value || ''
  try {
    window.localStorage.removeItem(TOKEN_KEY)
    window.sessionStorage.removeItem(TOKEN_KEY)
    if (token) (persist ? window.localStorage : window.sessionStorage).setItem(TOKEN_KEY, token)
  } catch {
    // Token tetap aktif di memori bila penyimpanan browser tidak tersedia.
  }
}

export function clearToken() {
  setToken('')
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth && token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }

  if (!response.ok) {
    const error = new Error(data?.error || `Permintaan gagal (${response.status}).`)
    error.status = response.status
    throw error
  }
  return data
}

function query(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const api = {
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: { username, password },
    auth: false,
  }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  materials: () => request('/materials'),
  material: (id) => request(`/materials/${encodeURIComponent(id)}`),
  createMaterial: (material) => request('/materials', { method: 'POST', body: material }),
  updateMaterial: (id, patch) => request(`/materials/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),

  transactions: (params) => request(`/transactions${query(params)}`),
  transaction: (id) => request(`/transactions/${encodeURIComponent(id)}`),
  stockIn: (payload) => request('/transactions/stock-in', { method: 'POST', body: payload }),
  stockOut: (payload) => request('/transactions/stock-out', { method: 'POST', body: payload }),

  summary: () => request('/dashboard/summary'),
  attention: () => request('/dashboard/attention'),

  aiHealth: () => request('/ai/health'),
  aiPredict: (features) => request('/ai/predict', { method: 'POST', body: { features } }),
  aiAssistant: (payload) => request('/ai/assistant', { method: 'POST', body: payload }),
}
