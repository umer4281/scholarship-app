import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [captchaRequired, setCaptchaRequired] = useState(false)
  const [captchaToken, setCaptchaToken] = useState(null)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const body = { username, password }
      if (captchaToken) body.captchaToken = captchaToken

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      // Handle CAPTCHA requirement (429 status)
      if (res.status === 429) {
        const err = await res.json()
        if (err.captchaRequired && err.captchaToken) {
          setCaptchaRequired(true)
          setCaptchaToken(err.captchaToken)
          setError('Too many failed attempts. Please verify by submitting again to proceed.')
          setLoading(false)
          return
        }
        throw new Error(err.error || 'Too many login attempts')
      }

      if (!res.ok) {
        const err = await res.json()
        setCaptchaRequired(false)
        setCaptchaToken(null)
        throw new Error(err.error || 'Login failed')
      }

      const data = await res.json()
      localStorage.setItem('admin_token', data.token)
      setCaptchaRequired(false)
      setCaptchaToken(null)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <article className="card">
        <h2>Admin Login</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {captchaRequired && (
            <div style={{ marginBottom: 12, padding: 8, backgroundColor: '#fff3cd', borderRadius: 4, fontSize: 14 }}>
              <strong>CAPTCHA verification required:</strong> You have exceeded the login attempt limit. Click submit again to proceed.
            </div>
          )}
          {error && <p className="status error">{error}</p>}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : captchaRequired ? 'Verify & Sign in' : 'Sign in'}
            </button>
          </div>
        </form>
      </article>
    </div>
  )
}

