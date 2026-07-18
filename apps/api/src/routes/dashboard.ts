import {Router} from 'express'
import { getDashboardStats } from '../controllers/dashboardController'
import { authenticate } from '../middleware/authMiddleware'

const router = Router()
router.use(authenticate) // Apply authentication middleware to all routes in this router

// ─── Dashboard Stats Route ─────────────────────────────
router.get('/', getDashboardStats)

export default router
