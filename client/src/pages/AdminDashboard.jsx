import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'

export default function AdminDashboard() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (!token) return navigate('/admin/login')
    let mounted = true
    async function load() {
      try {
        const res = await fetch('/api/applications', { headers: { Authorization: `Bearer ${token}` } })
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('admin_token')
          return navigate('/admin/login')
        }
        if (!res.ok) throw new Error(`Server ${res.status}`)
        const data = await res.json()
        if (mounted) setApps(data.data || [])
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem('admin_token')
    navigate('/admin/login')
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>Admin Dashboard</h1>
        <div style={{ marginTop: 8 }}>
          <button onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {loading && <p className="status">Loading applications...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && (
        <section className="cards">
          {apps.length === 0 ? (
            <p className="status">No applications yet.</p>
          ) : (
            apps.map((a) => (
              <article key={a.id || a._id} className="card">
                <h3>{a.name} <small style={{ marginLeft: 8 }}>{a.email}</small></h3>
                <p>Scholarship: {a.scholarshipId}</p>
                <p>Submitted: {new Date(a.createdAt || a.createdAt).toLocaleString()}</p>
                {a.essay && <details><summary>Essay</summary><p>{a.essay}</p></details>}
              </article>
            ))
          )}
        </section>
      )}
    </div>
  )
}
