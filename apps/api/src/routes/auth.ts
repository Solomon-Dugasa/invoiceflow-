import { Router } from 'express'
import { signup, login, getMe } from '../controllers/authController'
import { authenticate } from '../middleware/authMiddleware'

const router = Router()

// POST /api/auth/signup → create account
router.post('/signup', signup)

// POST /api/auth/login → login
router.post('/login', login)


// GET /api/auth/me → get current user
router.get('/me', authenticate, getMe)

export default router