import { Router } from 'express'
import {
  platformLogin,
  platformGetMe,
} from '../controllers/platformAuthController'
import { authenticatePlatform } from '../middleware/platformAuthMiddleware'

const router = Router()

// POST /api/admin/auth/login
router.post('/login', platformLogin)

// GET /api/admin/auth/me
router.get('/me', authenticatePlatform, platformGetMe)

export default router
