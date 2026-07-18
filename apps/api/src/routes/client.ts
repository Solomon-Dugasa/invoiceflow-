import { Router } from 'express'
import {
  createClient,
  getClients,
  getClient,
  updateClient,
  deleteClient
} from '../controllers/clientController'
import { authenticate, authorize } from '../middleware/authMiddleware'

const router = Router()

// ── All routes require authentication ─────────────────
// authenticate runs first on every route below
router.use(authenticate)

// ─────────────────────────────────────────────────────
// CLIENT ROUTES
// ─────────────────────────────────────────────────────

// GET  /api/clients     → list all clients (all roles)
router.get('/', getClients)

// POST /api/clients     → create client (owner + accountant only)
router.post('/', authorize('OWNER', 'ACCOUNTANT'), createClient)

// GET  /api/clients/:id → get one client (all roles)
router.get('/:id', getClient)

// PUT  /api/clients/:id → update client (owner + accountant only)
router.put('/:id', authorize('OWNER', 'ACCOUNTANT'), updateClient)

// DELETE /api/clients/:id → delete client (owner only)
router.delete('/:id', authorize('OWNER'), deleteClient)

export default router