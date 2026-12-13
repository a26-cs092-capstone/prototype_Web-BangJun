import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  getDailyStockStatusChartData,
  getStockOutChartGroups,
  getStockOutUnits,
  getWeeklyTransactionChartData,
} from '../../data/dashboardData'

const numberFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const statusChartColors = [
  'var(--color-primary)',
  'var(--color-success)',
  'var(--color-warning)',
  'var(--color-danger)',
  'var(--color-info)',
]

function formatDate(dateKey) {
  if (!dateKey) return '—'
  const [year, month, day] = dateKey.split('-').map(Number)
  if (!year || !month || !day) return '—'
  return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)))
}

function DateRangeControls({ prefix, startDate, endDate, onStartDateChange, onEndDateChange }) {
  return (
    <div className="dashboard-chart-date-range" role="group" aria-label="Filter rentang tanggal">
      <label>
        <span>Dari</span>
        <input
          type="date"
          aria-label={`${prefix}: tanggal mulai`}
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
        />
      </label>
      <label>
        <span>Sampai</span>
        <input
          type="date"
          aria-label={`${prefix}: tanggal akhir`}
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
        />
      </label>
    </div>
  )
}

function EmptyChartState({ children }) {
  return <p className="dashboard-chart-empty" role="status">{children}</p>
}

function ChartTooltipFrame({ children }) {
  return <div className="dashboard-chart-tooltip">{children}</div>
}

function StockOutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  const dateRange = item.firstTransactionDate && item.lastTransactionDate
    ? item.firstTransactionDate === item.lastTransactionDate
      ? formatDate(item.firstTransactionDate)
      : `${formatDate(item.firstTransactionDate)} – ${formatDate(item.lastTransactionDate)}`
    : 'Tanggal transaksi tidak tersedia'

  return (
    <ChartTooltipFrame>
      <strong>{item.materialName}</strong>
      <span>{numberFormatter.format(item.totalQuantity)} {item.unit} stok keluar</span>
      <small>Rentang transaksi tercatat: {dateRange}</small>
    </ChartTooltipFrame>
  )
}

function WeeklyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const week = payload[0].payload

  return (
    <ChartTooltipFrame>
      <strong>{week.periodLabel}</strong>
      <span>MASUK: {week.masuk} transaksi</span>
      <span>KELUAR: {week.keluar} transaksi</span>
      <small>Total: {week.total} transaksi</small>
    </ChartTooltipFrame>
  )
}

function StatusTooltip({ active, payload, statuses }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  return (
    <ChartTooltipFrame>
      <strong>{formatDate(row.date)}</strong>
      {statuses.map((status) => row[status] !== null && row[status] !== undefined && (
        <span key={status}>{status}: {numberFormatter.format(row[status])} bahan</span>
      ))}
    </ChartTooltipFrame>
  )
}

function SortSelect({ label, value, onChange, options }) {
  return (
    <label className="dashboard-chart-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}

function StockOutChart({ stockTransactions }) {
  const units = useMemo(() => getStockOutUnits(stockTransactions), [stockTransactions])
  const [selectedUnit, setSelectedUnit] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const activeUnit = selectedUnit === 'all' || units.includes(selectedUnit) ? selectedUnit : 'all'
  const groups = useMemo(() => getStockOutChartGroups(stockTransactions, {
    unit: activeUnit === 'all' ? 'all' : activeUnit,
    startDate,
    endDate,
    sortOrder,
  }), [stockTransactions, activeUnit, startDate, endDate, sortOrder])
  const chartItems = useMemo(() => {
    const items = groups.flatMap((group) => group.items.map((item) => ({
      ...item,
      axisLabel: activeUnit === 'all'
        ? `${item.chartLabel} (${item.unit})`
        : item.chartLabel,
    })))

    if (activeUnit === 'all') {
      const nameCollator = new Intl.Collator('id-ID', { sensitivity: 'base', numeric: true })
      items.sort((left, right) => {
        const quantityDifference = left.totalQuantity - right.totalQuantity
        if (quantityDifference !== 0) {
          return sortOrder === 'asc' ? quantityDifference : -quantityDifference
        }
        return nameCollator.compare(left.materialName, right.materialName)
          || nameCollator.compare(left.unit, right.unit)
      })
    }

    return items
  }, [groups, activeUnit, sortOrder])
  const hasAnyTransaction = stockTransactions.length > 0
  const hasStockOut = stockTransactions.some((transaction) => (
    transaction.type === 'Stok Keluar' || transaction.type === 'KELUAR'
  ))
  const invalidRange = Boolean(startDate && endDate && startDate > endDate)

  useEffect(() => {
    if (selectedUnit !== 'all' && !units.includes(selectedUnit)) {
      setSelectedUnit('all')
    }
  }, [selectedUnit, units])

  let emptyMessage = ''
  if (!hasAnyTransaction) emptyMessage = 'Belum ada transaksi stok untuk ditampilkan.'
  else if (!hasStockOut) emptyMessage = 'Belum ada transaksi Stok Keluar.'
  else if (invalidRange) emptyMessage = 'Tanggal mulai tidak boleh melewati tanggal akhir.'
  else emptyMessage = 'Tidak ada transaksi Stok Keluar yang sesuai dengan filter.'

  return (
    <article className="dashboard-visual-card dashboard-chart-card">
      <div className="dashboard-visual-header">
        <div>
          <h2 className="dashboard-visual-title">Stok Keluar berdasarkan Satuan</h2>
          <p className="dashboard-visual-description">Total stok keluar per bahan dalam satuan yang dipilih.</p>
        </div>
      </div>

      <div className="dashboard-chart-controls">
        {units.length > 0 && (
          <label className="dashboard-chart-control">
            <span>Satuan</span>
            <select value={activeUnit} onChange={(event) => setSelectedUnit(event.target.value)}>
              <option value="all">Semua Satuan</option>
              {units.map((option) => <option value={option} key={option}>{option}</option>)}
            </select>
          </label>
        )}
        <SortSelect
          label="Urutkan kuantitas"
          value={sortOrder}
          onChange={setSortOrder}
          options={[
            { value: 'desc', label: 'Kuantitas tertinggi' },
            { value: 'asc', label: 'Kuantitas terendah' },
          ]}
        />
        <DateRangeControls
          prefix="Stok keluar"
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      {chartItems.length === 0 ? (
        <EmptyChartState>{emptyMessage}</EmptyChartState>
      ) : (
        <>
          <div className="dashboard-chart-plot dashboard-stock-out-chart-plot" role="img" aria-label={`Total stok keluar per bahan${activeUnit === 'all' ? ' dengan satuan masing-masing' : ` dalam satuan ${activeUnit}`}`}>
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={chartItems} margin={{ top: 8, right: 12, bottom: 12, left: 0 }}>
                <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                <XAxis
                  type="category"
                  dataKey="axisLabel"
                  interval={0}
                  angle={-40}
                  textAnchor="end"
                  height={112}
                  tickMargin={8}
                  tick={{ fill: 'var(--color-neutral-soft)', fontSize: 9 }}
                />
                <YAxis
                  type="number"
                  tick={{ fill: 'var(--color-neutral-muted)', fontSize: 10 }}
                  tickFormatter={(value) => numberFormatter.format(value)}
                />
                <Tooltip content={<StockOutTooltip />} cursor={{ fill: 'var(--color-surface-soft)' }} />
                <Bar dataKey="totalQuantity" name="Stok Keluar" fill="var(--color-primary)" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </article>
  )
}

function WeeklyTransactionChart({ stockTransactions }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')
  const [visibleSeries, setVisibleSeries] = useState({ masuk: true, keluar: true })
  const data = useMemo(() => getWeeklyTransactionChartData(stockTransactions, {
    startDate,
    endDate,
    sortOrder,
  }), [stockTransactions, startDate, endDate, sortOrder])
  const hasAnyTransaction = stockTransactions.length > 0
  const invalidRange = Boolean(startDate && endDate && startDate > endDate)

  function toggleSeries(series) {
    setVisibleSeries((current) => ({ ...current, [series]: !current[series] }))
  }

  return (
    <article className="dashboard-visual-card dashboard-chart-card">
      <div className="dashboard-visual-header">
        <div>
          <h2 className="dashboard-visual-title">Jumlah Transaksi Stok per Minggu</h2>
          <p className="dashboard-visual-description">Jumlah transaksi masuk dan keluar, dikelompokkan Senin–Minggu (WITA).</p>
        </div>
      </div>

      <div className="dashboard-chart-controls">
        <DateRangeControls
          prefix="Transaksi mingguan"
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
        <SortSelect
          label="Urutan periode"
          value={sortOrder}
          onChange={setSortOrder}
          options={[
            { value: 'desc', label: 'Terbaru ke terlama' },
            { value: 'asc', label: 'Terlama ke terbaru' },
          ]}
        />
      </div>

      {data.length === 0 ? (
        <EmptyChartState>
          {!hasAnyTransaction
            ? 'Belum ada transaksi stok untuk ditampilkan.'
            : invalidRange
              ? 'Tanggal mulai tidak boleh melewati tanggal akhir.'
              : 'Tidak ada transaksi pada rentang tanggal ini.'}
        </EmptyChartState>
      ) : (
        <>
          <div className="dashboard-chart-legend" aria-label="Pilih seri transaksi yang ditampilkan">
            <button type="button" aria-pressed={visibleSeries.masuk} onClick={() => toggleSeries('masuk')}>
              <span className="dashboard-chart-legend-swatch dashboard-chart-legend-swatch--in" />
              MASUK
            </button>
            <button type="button" aria-pressed={visibleSeries.keluar} onClick={() => toggleSeries('keluar')}>
              <span className="dashboard-chart-legend-swatch dashboard-chart-legend-swatch--out" />
              KELUAR
            </button>
          </div>
          {!visibleSeries.masuk && !visibleSeries.keluar ? (
            <EmptyChartState>Pilih setidaknya satu jenis transaksi untuk melihat grafik.</EmptyChartState>
          ) : (
            <div className="dashboard-chart-plot" role="img" aria-label="Jumlah transaksi masuk dan keluar per minggu">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={data} margin={{ top: 12, right: 8, bottom: 8, left: -18 }}>
                  <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--color-neutral-muted)', fontSize: 10 }} interval="preserveStartEnd" />
                  <YAxis allowDecimals={false} tick={{ fill: 'var(--color-neutral-muted)', fontSize: 10 }} />
                  <Tooltip content={<WeeklyTooltip />} cursor={{ fill: 'var(--color-surface-soft)' }} />
                  {visibleSeries.masuk && (
                    <Line
                      type="linear"
                      dataKey="masuk"
                      name="MASUK"
                      stroke="var(--color-success)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: 'var(--color-success)' }}
                      activeDot={{ r: 5 }}
                    />
                  )}
                  {visibleSeries.keluar && (
                    <Line
                      type="linear"
                      dataKey="keluar"
                      name="KELUAR"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: 'var(--color-primary)' }}
                      activeDot={{ r: 5 }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </article>
  )
}

function DailyStockStatusChart({ stockStatusHistory }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')
  const [selectedStatuses, setSelectedStatuses] = useState(null)
  const history = useMemo(() => getDailyStockStatusChartData(stockStatusHistory, {
    startDate,
    endDate,
    sortOrder,
  }), [stockStatusHistory, startDate, endDate, sortOrder])
  const visibleStatuses = selectedStatuses === null
    ? history.statuses
    : history.statuses.filter((status) => selectedStatuses.includes(status))
  const invalidRange = Boolean(startDate && endDate && startDate > endDate)

  function toggleStatus(status) {
    setSelectedStatuses((current) => {
      const selected = current === null ? history.statuses : current
      return selected.includes(status)
        ? selected.filter((item) => item !== status)
        : [...selected, status]
    })
  }

  return (
    <article className="dashboard-visual-card dashboard-chart-card">
      <div className="dashboard-visual-header">
        <div>
          <h2 className="dashboard-visual-title">Jumlah Bahan per Status Setiap Hari</h2>
          <p className="dashboard-visual-description">Menunggu sumber snapshot status stok historis yang disepakati.</p>
        </div>
      </div>

      {stockStatusHistory.length === 0 ? (
        <EmptyChartState>Data historis status stok belum tersedia.</EmptyChartState>
      ) : (
        <>
          <div className="dashboard-chart-controls">
            <DateRangeControls
              prefix="Status stok harian"
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
            />
            <SortSelect
              label="Urutan tanggal"
              value={sortOrder}
              onChange={setSortOrder}
              options={[
                { value: 'desc', label: 'Terbaru ke terlama' },
                { value: 'asc', label: 'Terlama ke terbaru' },
              ]}
            />
          </div>

          {history.data.length === 0 ? (
            <EmptyChartState>
              {invalidRange
                ? 'Tanggal mulai tidak boleh melewati tanggal akhir.'
                : 'Tidak ada data historis status stok pada rentang tanggal ini.'}
            </EmptyChartState>
          ) : (
            <>
              <div className="dashboard-chart-legend" aria-label="Pilih status stok yang ditampilkan">
                {history.statuses.map((status, index) => (
                  <button
                    type="button"
                    key={status}
                    aria-pressed={visibleStatuses.includes(status)}
                    onClick={() => toggleStatus(status)}
                  >
                    <span className={`dashboard-chart-legend-swatch dashboard-chart-legend-swatch--${index % statusChartColors.length}`} />
                    {status}
                  </button>
                ))}
              </div>
              {visibleStatuses.length === 0 ? (
                <EmptyChartState>Pilih setidaknya satu status untuk melihat grafik.</EmptyChartState>
              ) : (
                <div className="dashboard-chart-plot" role="img" aria-label="Jumlah bahan baku per status untuk setiap tanggal">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={history.data} margin={{ top: 12, right: 12, bottom: 8, left: -18 }}>
                      <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                      <XAxis dataKey="dateLabel" tick={{ fill: 'var(--color-neutral-muted)', fontSize: 10 }} interval="preserveStartEnd" />
                      <YAxis allowDecimals={false} tick={{ fill: 'var(--color-neutral-muted)', fontSize: 10 }} />
                      <Tooltip content={<StatusTooltip statuses={visibleStatuses} />} />
                      {visibleStatuses.map((status) => {
                        const colorIndex = history.statuses.indexOf(status) % statusChartColors.length
                        return (
                          <Line
                            key={status}
                            type="linear"
                            dataKey={status}
                            name={status}
                            stroke={statusChartColors[colorIndex]}
                            strokeWidth={2}
                            dot={{ r: 3 }}
                            activeDot={{ r: 5 }}
                            connectNulls={false}
                          />
                        )
                      })}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </>
      )}
    </article>
  )
}

function DashboardCharts({ stockTransactions, stockStatusHistory = [] }) {
  return (
    <section className="dashboard-visualizations" aria-label="Grafik persediaan dan transaksi">
      <StockOutChart stockTransactions={stockTransactions} />
      <WeeklyTransactionChart stockTransactions={stockTransactions} />
      <DailyStockStatusChart stockStatusHistory={stockStatusHistory} />
    </section>
  )
}

export default DashboardCharts
