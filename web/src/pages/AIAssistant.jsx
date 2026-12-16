import { useEffect, useRef, useState } from 'react'
import { Bot, Send, Sparkles, UserRound } from 'lucide-react'
import { api } from '../api/client'

const SUGGESTIONS = [
  'Bahan apa yang perlu dibeli besok?',
  'Jelaskan kenapa stok ini berstatus kritis.',
  'Bagaimana cara mengurangi bahan yang sering rusak?',
]

const STATUS_TO_MODEL = {
  Normal: 'AMAN',
  Menipis: 'MENIPIS',
  Kritis: 'SEGERA_BELI',
}

function formatStock(value) {
  if (value === null || value === undefined) return 'belum dicatat'
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value)
}

function AIAssistant({ materials = [] }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Halo! Saya AI Stock Assistant. Tanya soal stok bahan baku, saya bisa memprediksi status besok dan memberi saran tindakan.',
    },
  ])
  const [question, setQuestion] = useState('')
  const [materialId, setMaterialId] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  const activeMaterials = materials.filter((material) => material.active)
  const selected = activeMaterials.find((material) => material.id === materialId)

  function featuresFor(material) {
    if (!material) return null
    return {
      category: material.category || null,
      stock_unit: material.unit || null,
      closing_stock: material.currentStock,
      current_stock_status: STATUS_TO_MODEL[material.status] || null,
      is_synthetic: false,
    }
  }

  async function send(text) {
    const value = String(text ?? question).trim()
    if (!value || busy) return
    setMessages((current) => [...current, { role: 'user', text: value }])
    setQuestion('')
    setBusy(true)
    try {
      const result = await api.aiAssistant({
        question: value,
        features: featuresFor(selected),
      })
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
        <h1>AI Stock Assistant</h1>
        <p>Tanya kondisi stok, prediksi kebutuhan besok, dan saran tindakan.</p>
      </header>

      <section className="ai-card" aria-label="Asisten stok">
        <div className="ai-context">
          <label htmlFor="ai-material">Konteks bahan (opsional)</label>
          <select
            id="ai-material"
            value={materialId}
            onChange={(event) => setMaterialId(event.target.value)}
          >
            <option value="">Tanpa bahan tertentu</option>
            {activeMaterials.map((material) => (
              <option value={material.id} key={material.id}>{material.name}</option>
            ))}
          </select>
          {selected && (
            <span className="ai-context-stock">
              Stok {formatStock(selected.currentStock)} {selected.unit} · {selected.status}
            </span>
          )}
        </div>

        <div className="ai-messages" role="log" aria-live="polite">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`ai-message ai-message--${message.role}${message.error ? ' ai-message--error' : ''}`}
            >
              <span className="ai-avatar" aria-hidden="true">
                {message.role === 'user' ? <UserRound size={15} /> : <Bot size={15} />}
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
              <span className="ai-avatar" aria-hidden="true"><Bot size={15} /></span>
              <div className="ai-bubble ai-typing">Menganalisis stok…</div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="ai-suggestions">
          {SUGGESTIONS.map((suggestion) => (
            <button type="button" key={suggestion} onClick={() => send(suggestion)} disabled={busy}>
              {suggestion}
            </button>
          ))}
        </div>

        <form
          className="ai-composer"
          onSubmit={(event) => { event.preventDefault(); send() }}
        >
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Tulis pertanyaan tentang stok…"
            aria-label="Pertanyaan untuk asisten"
          />
          <button type="submit" disabled={busy || !question.trim()}>
            <Send size={16} aria-hidden="true" /> Kirim
          </button>
        </form>
      </section>
    </div>
  )
}

export default AIAssistant
