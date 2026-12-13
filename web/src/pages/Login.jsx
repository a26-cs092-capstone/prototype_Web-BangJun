import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import logoBangJun from '../assets/logo-bang-jun.png'
import gambarAyamKatsu from '../assets/gambar-ayam-katsu.jpg'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { isAuthenticated, signIn } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    try {
      const formData = new FormData(event.currentTarget)
      const result = await signIn(
        String(formData.get('username') || ''),
        String(formData.get('password') || ''),
        rememberMe,
      )
      if (result.ok) navigate('/', { replace: true })
      else setError(result.error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-content">
          <div className="login-brand">
            <img src={logoBangJun} alt="" className="login-brand-logo" />
            <div>
              <p className="login-brand-name">Kedai Bang Jun</p>
              <p className="login-brand-caption">Sistem Stok Kedai</p>
            </div>
          </div>

          <div className="login-heading">
            <h1 id="login-title">Selamat Datang Kembali</h1>
            <p>Masuk untuk mengelola persediaan bahan baku Kedai Bang Jun.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="login-username">Nama Pengguna atau Email</label>
              <div className="login-input-wrap">
                <UserRound size={18} aria-hidden="true" />
                <input id="login-username" name="username" type="text" autoComplete="username" placeholder="Masukkan nama pengguna atau email" required />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Kata Sandi</label>
              <div className="login-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan kata sandi" required />
                <button type="button" className="login-password-toggle" aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="login-remember">
              <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
              <span>Ingat saya di perangkat ini</span>
            </label>

            {error && (
              <p className="login-error" role="alert">{error}</p>
            )}

            <button type="submit" className="btn-primary login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Memproses…' : 'Masuk'}
            </button>
          </form>

          <p className="login-footer">© 2026 Kedai Bang Jun <span aria-hidden="true">•</span> Sistem Inventaris Internal</p>
        </div>
      </section>

      <aside className="login-image-panel" aria-label="Hidangan Kedai Bang Jun">
        <img src={gambarAyamKatsu} alt="Hidangan ayam katsu Kedai Bang Jun" />
      </aside>
    </main>
  )
}

export default Login
