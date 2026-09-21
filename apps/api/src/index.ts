import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import clientRoutes from './routes/client'
import invoiceRoutes from './routes/invoice'
import dashboardRoutes from './routes/dashboard'
import userRoutes from './routes/user'
import adminAuthRoutes from './routes/adminAuth'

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
app.use('/api/clients', clientRoutes)
app.use('/api/invoices', invoiceRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/users', userRoutes)
app.use('/api/admin/auth', adminAuthRoutes)

// ─── Health Check ─────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'InvoiceFlow API is running!' })
})

// ─── Start Server ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ API Server running on http://localhost:${PORT}`)
})