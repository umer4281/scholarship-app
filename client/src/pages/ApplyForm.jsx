import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import '../App.css'

export default function ApplyForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [essay, setEssay] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/scholarships/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, essay }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Application failed')
      }
      // success — navigate back to detail
      navigate(`/scholarships/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <article className="card">
        <h2>Apply for Scholarship</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Why you are a good fit (optional)</label>
            <textarea value={essay} onChange={(e) => setEssay(e.target.value)} rows={6} />
          </div>
          {error && <p className="status error">{error}</p>}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" disabled={loading} style={{ padding: '8px 14px' }}>{loading ? 'Submitting...' : 'Submit Application'}</button>
            <Link to={`/scholarships/${id}`} className="card-link">Cancel</Link>
          </div>
        </form>
      </article>
    </div>
  )
}
