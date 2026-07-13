import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// ─── Middleware ───────────────────────────────────────
app.use(express.json())
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}))

// ─── Routes ──────────────────────────────────────────
app.use('/api/auth', authRoutes)

// ─── Health Check ─────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'InvoiceFlow API is running!' })
})

// ─── Start Server ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ API Server running on http://localhost:${PORT}`)
})