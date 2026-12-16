import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  Bot,
  ChevronRight,
  Eye,
  Package,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { api } from '../api/client'

const SUGGESTIONS = [
  'Bahan apa yang perlu segera dibeli?',
  'Bagaimana kondisi stok saat ini?',
  'Bahan apa yang berisiko kehabisan?',
]

const STATUS_NOTE = {
  Normal: 'Stok berada di atas batas minimum.',
  Menipis: 'Stok mendekati batas minimum.',
  Kritis: 'Stok berada di bawah batas minimum.',
  'Belum ditentukan': 'Stok minimum belum diatur.',
}

const STATUS_CLASS = {
  Normal: 'aman',
  Menipis: 'menipis',
  Kritis: 'kritis',
  'Belum ditentukan': 'belum',
}

const STATUS_ORDER = { Kritis: 0, Menipis: 1, 'Belum ditentukan': 2, Normal: 3 }

function formatStock(value) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value)
}

function SummaryCard({ icon: Icon, label, value, sub, variant }) {
  return (
    <article className={`ai-summary-card ai-summary-card--${variant}`}>
      <div className="ai-summary-top">
        <span>{label}</span>
        <Icon size={16} aria-hidden="true" />
      </div>
      <strong>{value}</strong>
      <small>{sub}</small>
    </article>
  )
}

function AIAssistant({ materials = [] }) {
  const activeMaterials = materials.filter((material) => material.active)
  const riskCount = activeMaterials.filter((material) => ['Menipis', 'Kritis'].includes(material.status)).length
  const safeCount = activeMaterials.filter((material) => material.status === 'Normal').length
  const watchCount = activeMaterials.filter((material) => material.status === 'Belum ditentukan').length
  const analysisRows = [...activeMaterials]
    .sort((left, right) => (STATUS_ORDER[left.status] ?? 9) - (STATUS_ORDER[right.status] ?? 9))
    .slice(0, 6)

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Halo Bang Jun! Saya siap membantu menganalisis persediaan bahan baku Kedai Bang Jun. Tanyakan kondisi stok atau minta saran pembelian.',
    },
  ])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  async function send(text) {
    const value = String(text ?? question).trim()
    if (!value || busy) return
    const stockSummary = {
      total: activeMaterials.length,
      risk: riskCount,
      safe: safeCount,
      watch: watchCount,
      materials: activeMaterials.map((material) => ({
        name: material.name,
        stock: material.currentStock,
        unit: material.unit,
        minimum: material.minimumStock,
        status: material.status,
      })),
      critical: activeMaterials
        .filter((material) => ['Menipis', 'Kritis'].includes(material.status))
        .slice(0, 8)
        .map((material) => ({
          name: material.name,
          stock: material.currentStock,
          unit: material.unit,
          minimum: material.minimumStock,
          status: material.status,
        })),
    }
    setMessages((current) => [...current, { role: 'user', text: value }])
    setQuestion('')
    setBusy(true)
    try {
      const result = await api.aiAssistant({ question: value, stockSummary })
      setMessages((current) => [...current, {
        role: 'assistant',
        text: result?.answer || 'Asisten tidak mengembalikan jawaban.',
        prediction: result?.prediction,
      }])
    } catch (error) {
      setMessages((current) => [...current, {
        role: 'assistant',
        text: `Maaf, asisten sedang tidak bisa dihubungi: ${error.message}`,
        error: true,
      }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ai-page">
      <header className="ai-heading">
        <div className="ai-heading-title">
          <h1>AI Stock Assistant</h1>
          <span className="ai-beta">Beta</span>
        </div>
        <p>Analisis cerdas untuk membantu memantau kondisi dan kebutuhan persediaan bahan baku Kedai Bang Jun.</p>
      </header>

      <section className="ai-summary" aria-label="Ringkasan persediaan">
        <SummaryCard icon={Package} label="Total Bahan Baku" value={activeMaterials.length} sub="Bahan baku aktif" variant="default" />
        <SummaryCard icon={ShieldAlert} label="Stok Berisiko" value={riskCount} sub="Perlu perhatian" variant="risk" />
        <SummaryCard icon={ShieldCheck} label="Stok Aman" value={safeCount} sub="Kondisi normal" variant="safe" />
        <SummaryCard icon={Eye} label="Dalam Pengawasan" value={watchCount} sub="Perlu dipantau" variant="watch" />
      </section>

      <div className="ai-grid">
        <section className="ai-card ai-analysis" aria-label="Analisis kondisi persediaan">
          <div className="ai-card-heading">
            <div>
              <h2>Analisis Kondisi Persediaan</h2>
              <p>Ringkasan kondisi stok bahan baku berdasarkan jumlah stok saat ini dan batas minimum.</p>
            </div>
            <span className="ai-simulation">Data Simulasi</span>
          </div>

          <div className="ai-table-scroll">
            <table className="ai-table">
              <thead>
                <tr>
                  <th scope="col">Bahan Baku</th>
                  <th scope="col">Stok Saat Ini</th>
                  <th scope="col">Stok Min.</th>
                  <th scope="col">Status</th>
                  <th scope="col">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {analysisRows.map((material) => (
                  <tr key={material.id}>
                    <td className="ai-table-name">{material.name}</td>
                    <td className="ai-table-stock">{formatStock(material.currentStock)} <small>{material.unit}</small></td>
                    <td className="ai-table-minimum">{formatStock(material.minimumStock)} <small>{material.unit}</small></td>
                    <td>
                      <span className={`ai-status ai-status--${STATUS_CLASS[material.status] || 'belum'}`}>
                        <i aria-hidden="true" /> {material.status}
                      </span>
                    </td>
                    <td className="ai-table-note">{STATUS_NOTE[material.status] || 'Status belum tersedia.'}</td>
                  </tr>
                ))}
                {analysisRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="ai-table-empty">Belum ada bahan baku.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="ai-analysis-footer">
            <p>* Data yang ditampilkan merupakan simulasi untuk kebutuhan pengembangan sistem.</p>
            <Link to="/bahan-baku">Lihat Semua Bahan Baku <ChevronRight size={14} /></Link>
          </div>
        </section>

        <section className="ai-card ai-chat" aria-label="Tanyakan tentang persediaan">
          <div className="ai-chat-heading">
            <span className="ai-chat-icon" aria-hidden="true"><Bot size={16} /></span>
            <div>
              <h2>Tanyakan tentang Persediaan</h2>
              <p>Ajukan pertanyaan atau minta saran soal stok bahan baku.</p>
            </div>
          </div>

          <div className="ai-messages" role="log" aria-live="polite">
            <div className="ai-messages-meta">
              <strong>KB AI Assistant</strong>
              <span>Hari ini</span>
            </div>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`ai-message ai-message--${message.role}${message.error ? ' ai-message--error' : ''}`}
              >
                <span className="ai-avatar" aria-hidden="true">
                  {message.role === 'user' ? <UserRound size={14} /> : <Bot size={14} />}
                </span>
                <div className="ai-bubble">
                  <p>{message.text}</p>
                  {message.prediction && (
                    <span className={`ai-prediction ai-prediction--${String(message.prediction.status || '').toLowerCase().replaceAll('_', '-')}`}>
                      <Sparkles size={12} aria-hidden="true" />
                      Prediksi {message.prediction.label} · {Math.round((message.prediction.confidence || 0) * 100)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="ai-message ai-message--assistant">
                <span className="ai-avatar" aria-hidden="true"><Bot size={14} /></span>
                <div className="ai-bubble ai-typing">Menganalisis stok…</div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-suggestions">
            <p>Pertanyaan yang disarankan</p>
            {SUGGESTIONS.map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => send(suggestion)} disabled={busy}>
                <Sparkles size={13} aria-hidden="true" />
                <span>{suggestion}</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            ))}
          </div>

          <form className="ai-composer" onSubmit={(event) => { event.preventDefault(); send() }}>
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Tanyakan sesuatu atau ajukan pertanyaan…"
              aria-label="Pertanyaan untuk asisten"
            />
            <button type="submit" aria-label="Kirim pertanyaan" disabled={busy || !question.trim()}>
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default AIAssistant
