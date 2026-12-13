
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  CircleAlert,
} from 'lucide-react'

const summaryCards = [
  {
    id: 1,
    title: 'Total Bahan Baku',
    status: null,
    description: 'item',
    icon: Package,
    variant: 'default',
  },
  {
    id: 2,
    title: 'Stok Normal',
    status: 'Normal',
    description: 'item aman',
    icon: CheckCircle2,
    variant: 'normal',
  },
  {
    id: 3,
    title: 'Stok Menipis',
    status: 'Menipis',
    description: 'item waspada',
    icon: AlertTriangle,
    variant: 'warning',
  },
  {
    id: 4,
    title: 'Stok Kritis',
    status: 'Kritis',
    description: 'butuh belanja',
    icon: CircleAlert,
    variant: 'critical',
  },
]

export function getDashboardSummary(materials) {
  const activeMaterials = materials.filter((material) => material.active)

  return summaryCards.map((card) => ({
    ...card,
    value: String(card.status
      ? activeMaterials.filter((material) => material.status === card.status).length
      : activeMaterials.length),
  }))
}

export function getDashboardAttentionItems(materials) {
  return materials
    .filter((material) => material.active && ['Menipis', 'Kritis'].includes(material.status))
    .sort((left, right) => (left.status === 'Kritis' ? -1 : 0) - (right.status === 'Kritis' ? -1 : 0))
}

const DASHBOARD_TRANSACTION_LIMIT = 8

function byNewestFirst(left, right) {
  return `${right.date}T${right.time}`.localeCompare(`${left.date}T${left.time}`)
    || String(right.id).localeCompare(String(left.id))
}

export function getDashboardTransactions(stockTransactions) {
  return [...stockTransactions]
    .sort(byNewestFirst)
    .slice(0, DASHBOARD_TRANSACTION_LIMIT)
}

const idCollator = new Intl.Collator('id-ID', { sensitivity: 'base', numeric: true })

function isValidDateKey(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false

  const [, yearValue, monthValue, dayValue] = match
  const year = Number(yearValue)
  const month = Number(monthValue)
  const day = Number(dayValue)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
}

function isWithinDateRange(date, startDate, endDate) {
  if (!startDate && !endDate) return true
  if (!isValidDateKey(date)) return false
  return (!startDate || date >= startDate) && (!endDate || date <= endDate)
}

function isStockOut(transaction) {
  return transaction.type === 'Stok Keluar' || transaction.type === 'KELUAR'
}

function isStockIn(transaction) {
  return transaction.type === 'Stok Masuk' || transaction.type === 'MASUK'
}

function compareQuantity(left, right, sortOrder) {
  const difference = left.totalQuantity - right.totalQuantity
  if (difference !== 0) return sortOrder === 'asc' ? difference : -difference
  return idCollator.compare(left.materialName, right.materialName)
    || idCollator.compare(left.materialId, right.materialId)
}

function formatChartDate(dateKey, options = { day: '2-digit', month: 'short' }) {
  if (!isValidDateKey(dateKey)) return dateKey || 'Tanggal tidak tersedia'
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day)))
}

export function getStockOutUnits(stockTransactions) {
  return [...new Set(stockTransactions
    .filter(isStockOut)
    .map((transaction) => transaction.unit)
    .filter((unit) => typeof unit === 'string' && unit.trim()))]
    .sort(idCollator.compare)
}

export function getStockOutChartGroups(
  stockTransactions,
  { unit = 'all', startDate = '', endDate = '', sortOrder = 'desc' } = {},
) {
  if (startDate && endDate && startDate > endDate) return []

  const groups = new Map()

  stockTransactions
    .filter((transaction) => isStockOut(transaction)
      && (unit === 'all' || transaction.unit === unit)
      && isWithinDateRange(transaction.date, startDate, endDate)
      && typeof transaction.materialId === 'string'
      && transaction.materialId
      && typeof transaction.materialName === 'string'
      && transaction.materialName
      && typeof transaction.unit === 'string'
      && transaction.unit
      && Number.isFinite(transaction.quantity)
      && transaction.quantity > 0)
    .forEach((transaction) => {
      const groupKey = JSON.stringify([transaction.unit, transaction.materialId])
      const current = groups.get(groupKey)
      if (!current) {
        groups.set(groupKey, {
          materialId: transaction.materialId,
          materialName: transaction.materialName,
          latestNameDate: transaction.date || '',
          unit: transaction.unit,
          totalQuantity: transaction.quantity,
          firstTransactionDate: isValidDateKey(transaction.date) ? transaction.date : '',
          lastTransactionDate: isValidDateKey(transaction.date) ? transaction.date : '',
        })
        return
      }

      current.totalQuantity += transaction.quantity
      if (transaction.date && transaction.date >= current.latestNameDate) {
        current.materialName = transaction.materialName
        current.latestNameDate = transaction.date
      }
      if (isValidDateKey(transaction.date)) {
        if (!current.firstTransactionDate || transaction.date < current.firstTransactionDate) {
          current.firstTransactionDate = transaction.date
        }
        if (!current.lastTransactionDate || transaction.date > current.lastTransactionDate) {
          current.lastTransactionDate = transaction.date
        }
      }
    })

  const byUnit = new Map()
  for (const item of groups.values()) {
    const items = byUnit.get(item.unit) || []
    items.push({
      ...item,
      chartLabel: item.materialName.length > 23
        ? `${item.materialName.slice(0, 20)}…`
        : item.materialName,
    })
    byUnit.set(item.unit, items)
  }

  return [...byUnit.entries()]
    .sort(([leftUnit], [rightUnit]) => idCollator.compare(leftUnit, rightUnit))
    .map(([groupUnit, items]) => ({
      unit: groupUnit,
      items: items.sort((left, right) => compareQuantity(left, right, sortOrder)),
    }))
}

function getMondayDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const daysFromMonday = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - daysFromMonday)
  return date.toISOString().slice(0, 10)
}

function addDays(dateKey, days) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return date.toISOString().slice(0, 10)
}

export function getWeeklyTransactionChartData(
  stockTransactions,
  { startDate = '', endDate = '', sortOrder = 'desc' } = {},
) {
  if (startDate && endDate && startDate > endDate) return []

  const weeks = new Map()
  stockTransactions
    .filter((transaction) => (isStockIn(transaction) || isStockOut(transaction))
      && isWithinDateRange(transaction.date, startDate, endDate))
    .forEach((transaction) => {
      if (!isValidDateKey(transaction.date)) return
      const weekStart = getMondayDateKey(transaction.date)
      const week = weeks.get(weekStart) || { weekStart, masuk: 0, keluar: 0 }
      if (isStockIn(transaction)) week.masuk += 1
      else week.keluar += 1
      weeks.set(weekStart, week)
    })

  return [...weeks.values()]
    .sort((left, right) => sortOrder === 'asc'
      ? left.weekStart.localeCompare(right.weekStart)
      : right.weekStart.localeCompare(left.weekStart))
    .map((week) => {
      const weekEnd = addDays(week.weekStart, 6)
      return {
        ...week,
        weekEnd,
        label: formatChartDate(week.weekStart),
        periodLabel: `${formatChartDate(week.weekStart, { day: '2-digit', month: 'long', year: 'numeric' })} – ${formatChartDate(weekEnd, { day: '2-digit', month: 'long', year: 'numeric' })}`,
        total: week.masuk + week.keluar,
      }
    })
}

/**
 * Bentuk data tampilan yang disiapkan untuk histori status:
 * [{ date: 'YYYY-MM-DD', status: string, count: number }].
 * Nama status diteruskan apa adanya; helper ini tidak memetakan istilah frontend/Data Science.
 */
export function getDailyStockStatusChartData(
  stockStatusHistory,
  { startDate = '', endDate = '', sortOrder = 'asc' } = {},
) {
  if (startDate && endDate && startDate > endDate) return { statuses: [], data: [] }

  const rowsByDate = new Map()
  const statuses = new Set()

  stockStatusHistory
    .filter((item) => isValidDateKey(item.date)
      && isWithinDateRange(item.date, startDate, endDate)
      && typeof item.status === 'string'
      && item.status.trim()
      && Number.isFinite(item.count)
      && item.count >= 0)
    .forEach((item) => {
      statuses.add(item.status)
      const row = rowsByDate.get(item.date) || {
        date: item.date,
        dateLabel: formatChartDate(item.date),
      }
      row[item.status] = item.count
      rowsByDate.set(item.date, row)
    })

  const sortedStatuses = [...statuses].sort(idCollator.compare)
  const data = [...rowsByDate.values()]
    .sort((left, right) => sortOrder === 'desc'
      ? right.date.localeCompare(left.date)
      : left.date.localeCompare(right.date))
    .map((row) => {
      const completeRow = { ...row }
      sortedStatuses.forEach((status) => {
        if (!(status in completeRow)) completeRow[status] = null
      })
      return completeRow
    })

  return { statuses: sortedStatuses, data }
}
