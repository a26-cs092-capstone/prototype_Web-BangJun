import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import StokMasuk from './pages/StokMasuk'
import StokKeluar from './pages/StokKeluar'
import BahanBaku from './pages/BahanBaku'
import TambahBahanBaku from './pages/TambahBahanBaku'
import EditBahanBaku from './pages/EditBahanBaku'
import DetailBahanBaku from './pages/DetailBahanBaku'
import RiwayatTransaksi from './pages/RiwayatTransaksi'
import DetailTransaksi from './pages/DetailTransaksi'
import AIAssistant from './pages/AIAssistant'
import { ToastProvider, useToast } from './components/ui/ToastProvider'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Login from './pages/Login'
import { api } from './api/client'

function Placeholder({ title }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-main">
        {title}
      </h1>
      <p className="mt-2 text-sm text-text-muted">
        Halaman sedang dalam tahap pengembangan.
      </p>
    </div>
  )
}

const STATUS_LABELS = { BELUM_DIATUR: 'Belum ditentukan' }

function normalizeMaterial(row) {
  return {
    ...row,
    currentStock: row.currentStock === null || row.currentStock === undefined
      ? null
      : Number(row.currentStock),
    minimumStock: row.minimumStock === null || row.minimumStock === undefined
      ? null
      : Number(row.minimumStock),
    status: STATUS_LABELS[row.status] || row.status,
  }
}

function DataRoutes() {
  const { isAuthenticated } = useAuth()
  const { notify } = useToast()
  const [materials, setMaterials] = useState([])
  const [stockTransactions, setStockTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    const [materialRows, transactionPage] = await Promise.all([
      api.materials(),
      api.transactions({ pageSize: 5000 }),
    ])
    setMaterials(materialRows.map(normalizeMaterial))
    setStockTransactions(transactionPage.items)
  }

  useEffect(() => {
    if (!isAuthenticated) {
      setMaterials([])
      setStockTransactions([])
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    refresh()
      .catch((error) => {
        if (!cancelled) {
          notify({ type: 'error', title: 'Gagal memuat data', message: error.message })
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  async function run(action) {
    try {
      await action()
      await refresh()
      return true
    } catch (error) {
      notify({ type: 'error', title: 'Gagal menyimpan', message: error.message })
      return false
    }
  }

  const saveMaterial = (values, materialId) => run(() => (
    materialId ? api.updateMaterial(materialId, values) : api.createMaterial(values)
  ))
  const archiveMaterial = (materialId) => run(() => api.updateMaterial(materialId, { active: false }))
  const recordStockIn = (payload) => run(() => api.stockIn(payload))
  const recordStockOut = (payload) => run(() => api.stockOut(payload))

  if (loading && isAuthenticated) {
    return (
      <div className="materials-page">
        <p className="materials-description">Memuat data persediaan…</p>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route
          path="/"
          element={<Dashboard materials={materials} stockTransactions={stockTransactions} />}
        />

        <Route
          path="/bahan-baku"
          element={
            <BahanBaku
              materials={materials}
              archiveMaterial={archiveMaterial}
            />
          }
        />

        <Route
          path="/bahan-baku/tambah"
          element={<TambahBahanBaku materials={materials} saveMaterial={saveMaterial} />}
        />
        <Route
          path="/bahan-baku/:materialId/edit"
          element={<EditBahanBaku materials={materials} saveMaterial={saveMaterial} />}
        />
        <Route
          path="/bahan-baku/:materialId"
          element={<DetailBahanBaku materials={materials} stockTransactions={stockTransactions} />}
        />

        <Route
          path="/stok-masuk"
          element={
            <StokMasuk
              materials={materials}
              recordStockIn={recordStockIn}
            />
          }
        />

        <Route
          path="/stok-keluar"
          element={
            <StokKeluar
              materials={materials}
              recordStockOut={recordStockOut}
            />
          }
        />

        <Route
          path="/riwayat-transaksi"
          element={<RiwayatTransaksi stockTransactions={stockTransactions} />}
        />
        <Route
          path="/riwayat-transaksi/:id"
          element={<DetailTransaksi stockTransactions={stockTransactions} />}
        />

        <Route
          path="/ai-assistant"
          element={<AIAssistant materials={materials} />}
        />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <DataRoutes />
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
