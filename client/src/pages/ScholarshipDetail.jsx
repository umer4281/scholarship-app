import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import '../App.css'

export default function ScholarshipDetail() {
  const { id } = useParams()
  const [scholarship, setScholarship] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const res = await fetch('/api/scholarships')
        if (!res.ok) throw new Error(`Server ${res.status}`)
        const data = await res.json()
        const found = (data.data || []).find((s) => s.id === id)
        if (mounted) setScholarship(found || null)
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [id])

  if (loading) return <div className="app"><p className="status">Loading...</p></div>
  if (error) return <div className="app"><p className="status error">{error}</p></div>
  if (!scholarship) return <div className="app"><p className="status">Scholarship not found.</p><p><Link to="/">Back</Link></p></div>

  return (
    <div className="app">
      <article className="card">
        <h2>{scholarship.name}</h2>
        <p className="meta"><span>{scholarship.amount}</span><span>Deadline: {scholarship.deadline}</span></p>
        <p>{scholarship.description}</p>
        <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
          <Link to="/">← Back to list</Link>
          <Link to={`/scholarships/${id}/apply`} className="card-link">Apply Now</Link>
        </div>
      </article>
    </div>
  )
}
