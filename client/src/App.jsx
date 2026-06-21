import { useEffect, useState } from 'react'
import { Link, Routes, Route } from 'react-router-dom'
import './App.css'
import ScholarshipDetail from './pages/ScholarshipDetail.jsx'
import ApplyForm from './pages/ApplyForm.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

function Home() {
  const [scholarships, setScholarships] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function loadScholarships() {
      try {
        const response = await fetch('/api/scholarships')
        if (!response.ok) throw new Error(`Server error: ${response.status}`)
        const result = await response.json()
        if (mounted) setScholarships(result.data || [])
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadScholarships()
    return () => { mounted = false }
  }, [])

  return (
    <div className="app">
      <header className="hero">
        <h1>Skatching Scholarships</h1>
        <p>Browse the latest scholarship opportunities for students.</p>
      </header>

      {loading && <p className="status">Loading scholarships...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && (
        <section className="cards">
          {scholarships.length === 0 ? (
            <p className="status">No scholarships available yet.</p>
          ) : (
            scholarships.map((s) => (
              <article key={s.id} className="card">
                <h2>
                  <Link to={`/scholarships/${s.id}`} className="card-link">{s.name}</Link>
                </h2>
                <p className="meta">
                  <span>{s.amount}</span>
                  <span>Deadline: {s.deadline}</span>
                </p>
                <p>{s.description}</p>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/scholarships/:id" element={<ScholarshipDetail />} />
      <Route path="/scholarships/:id/apply" element={<ApplyForm />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
    </Routes>
  )
}

export default App
