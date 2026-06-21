import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import Scholarship from './models/Scholarship.js'
import Application from './models/Application.js'

dotenv.config()

console.log('Configured ADMIN_USER:', process.env.ADMIN_USER ? process.env.ADMIN_USER : '(none)')
console.log('ADMIN_PASS set:', process.env.ADMIN_PASS ? 'yes' : 'no')
// Prepare admin password hash: prefer ADMIN_PASS_HASH env var, otherwise hash ADMIN_PASS
let ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH || null
if (!ADMIN_PASS_HASH && process.env.ADMIN_PASS) {
  ADMIN_PASS_HASH = bcrypt.hashSync(process.env.ADMIN_PASS, 10)
  console.log('Hashed ADMIN_PASS from env for runtime verification')
} else if (ADMIN_PASS_HASH) {
  console.log('Using ADMIN_PASS_HASH from env')
}

const app = express()
const port = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret'

// IP-based attempt tracking and CAPTCHA tokens
const loginAttempts = new Map() // { ip: { count: N, resetTime: timestamp } }
const captchaTokens = new Map() // { token: { ip: string, expiresAt: timestamp } }

function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown'
}

function logAttempt(ip, success, username = '') {
  const timestamp = new Date().toISOString()
  if (success) {
    console.log(`[AUTH] SUCCESS: ${username} from ${ip} at ${timestamp}`)
    loginAttempts.delete(ip)
  } else {
    const current = loginAttempts.get(ip) || { count: 0, resetTime: Date.now() + 15 * 60 * 1000 }
    current.count++
    loginAttempts.set(ip, current)
    console.log(`[AUTH] FAILED: ${username} from ${ip} (attempt ${current.count}) at ${timestamp}`)
    if (current.count >= 3) console.log(`[ALERT] IP ${ip} exceeded 3 failed attempts`)
  }
}

function generateCaptchaToken(ip) {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  captchaTokens.set(token, { ip, expiresAt: Date.now() + 5 * 60 * 1000 })
  setTimeout(() => captchaTokens.delete(token), 5 * 60 * 1000)
  return token
}

function validateCaptchaToken(token, ip) {
  const record = captchaTokens.get(token)
  if (!record || record.ip !== ip || record.expiresAt < Date.now()) {
    captchaTokens.delete(token)
    return false
  }
  captchaTokens.delete(token)
  return true
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
  if (!token) return res.status(401).json({ error: 'Missing token' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    return next()
  } catch (err) {
    return res.status(403).json({ error: 'Invalid token' })
  }
}

app.get('/', (req, res) => {
  res.json({ message: 'Skatching backend is ready' })
})

// In-memory fallback data (used when no MongoDB configured)
const scholarships = [
  {
    id: 'sch-001',
    name: 'Global Opportunity Scholarship',
    amount: '$1,500',
    deadline: '2026-12-01',
    description: 'Support for students who demonstrate leadership and academic excellence.',
  },
  {
    id: 'sch-002',
    name: 'Future Innovators Grant',
    amount: '$2,000',
    deadline: '2026-11-15',
    description: 'Award for students pursuing STEM and technology fields.',
  },
]

let dbConnected = false
const mongoUri = process.env.MONGO_URI
if (mongoUri) {
  mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
      dbConnected = true
      console.log('Connected to MongoDB')
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err.message)
    })
} else {
  console.log('No MONGO_URI provided — using in-memory data')
}

app.get('/api/scholarships', async (req, res) => {
  try {
    if (dbConnected) {
      const docs = await Scholarship.find().sort({ createdAt: -1 }).lean()
      return res.json({ data: docs })
    }
    return res.json({ data: scholarships })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Detail endpoint for a single scholarship
app.get('/api/scholarships/:id', async (req, res) => {
  const { id } = req.params
  try {
    if (dbConnected) {
      const doc = await Scholarship.findOne({ id }).lean()
      if (!doc) return res.status(404).json({ error: 'Scholarship not found' })
      return res.json({ data: doc })
    }
    const found = scholarships.find((s) => s.id === id)
    if (!found) return res.status(404).json({ error: 'Scholarship not found' })
    return res.json({ data: found })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Optional seed endpoint to populate the database with sample data
// Admin-only seed endpoint
app.post('/api/seed', authenticateToken, async (req, res) => {
  if (!dbConnected) return res.status(400).json({ error: 'MongoDB not configured. Set MONGO_URI.' })
  try {
    await Scholarship.deleteMany({})
    const inserted = await Scholarship.insertMany(scholarships)
    return res.json({ inserted: inserted.length })
  } catch (err) {
    console.error('Seeding error:', err)
    return res.status(500).json({ error: 'Seeding failed' })
  }
})

// Admin login — returns JWT for admin user
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs (express-rate-limit layer)
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later.' },
})

app.post('/api/auth/login', loginLimiter, (req, res) => {
  const ip = getClientIP(req)
  const { username, password, captchaToken } = req.body || {}
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' })
  const ADMIN_USER = process.env.ADMIN_USER || 'admin'
  
  // Check if CAPTCHA required (3+ failed attempts from this IP)
  const attempts = loginAttempts.get(ip)
  if (attempts && attempts.count >= 3 && !captchaToken) {
    const token = generateCaptchaToken(ip)
    console.log(`[AUTH] CAPTCHA required for IP ${ip}`)
    return res.status(429).json({ error: 'Too many attempts. CAPTCHA required.', captchaRequired: true, captchaToken: token })
  }
  
  // Validate CAPTCHA if provided
  if (captchaToken && !validateCaptchaToken(captchaToken, ip)) {
    logAttempt(ip, false, username)
    console.log(`[AUTH] Invalid CAPTCHA token from ${ip}`)
    return res.status(400).json({ error: 'Invalid or expired CAPTCHA' })
  }
  
  if (username !== ADMIN_USER) {
    logAttempt(ip, false, username)
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  // Verify password against hash
  if (!ADMIN_PASS_HASH) return res.status(500).json({ error: 'Admin password not configured' })
  const ok = bcrypt.compareSync(password, ADMIN_PASS_HASH)
  if (!ok) {
    logAttempt(ip, false, username)
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  
  logAttempt(ip, true, username)
  const token = jwt.sign({ username, ip }, JWT_SECRET, { expiresIn: '2h' })
  return res.json({ token })
})

// Admin-only: reset login attempts for an IP (for testing/recovery)
app.post('/api/auth/reset-attempts', authenticateToken, (req, res) => {
  const { ip } = req.body || {}
  if (!ip) return res.status(400).json({ error: 'IP address required' })
  loginAttempts.delete(ip)
  console.log(`[AUTH] Admin ${req.user.username} reset attempts for IP ${ip}`)
  return res.json({ message: `Attempts reset for ${ip}` })
})


// Admin-only: view submitted applications
app.get('/api/applications', authenticateToken, async (req, res) => {
  try {
    if (dbConnected) {
      const docs = await Application.find().sort({ createdAt: -1 }).lean()
      return res.json({ data: docs })
    }
    const apps = []
    scholarships.forEach((s) => {
      if (s.applications) apps.push(...s.applications)
    })
    return res.json({ data: apps })
  } catch (err) {
    console.error('Applications fetch error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Submit an application for a scholarship
app.post('/api/scholarships/:id/apply', async (req, res) => {
  const { id } = req.params
  const { name, email, essay } = req.body || {}
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' })
  try {
    if (dbConnected) {
      const appDoc = await Application.create({ scholarshipId: id, name, email, essay })
      return res.status(201).json({ data: appDoc })
    }
    // In-memory fallback: attach to scholarship entry
    const found = scholarships.find((s) => s.id === id)
    if (!found) return res.status(404).json({ error: 'Scholarship not found' })
    found.applications = found.applications || []
    const record = { id: `app-${Date.now()}`, scholarshipId: id, name, email, essay, createdAt: new Date() }
    found.applications.push(record)
    return res.status(201).json({ data: record })
  } catch (err) {
    console.error('Application error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
