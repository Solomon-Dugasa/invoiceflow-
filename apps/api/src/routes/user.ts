import { Router } from 'express'
import {
  getMembers,
  inviteMember,
  acceptInvite,
  getPendingInvites,
  changeMemberRole,
  removeMember,
  getProfile,
  getInvitePreview,
  revokeInvite,
} from '../controllers/userController'
import { authenticate, authorize } from '../middleware/authMiddleware'

const router = Router()

// ─────────────────────────────────────────────────────
// PUBLIC ROUTES (no token needed)
// ─────────────────────────────────────────────────────
router.get('/invite/:token', getInvitePreview)
router.post('/accept-invite', acceptInvite)

// ─────────────────────────────────────────────────────
// PROTECTED ROUTES (token required)
// ─────────────────────────────────────────────────────
router.use(authenticate)

router.get('/profile', getProfile)
router.get('/', getMembers)
router.get('/invites', authorize('OWNER'), getPendingInvites)
router.post('/invite', authorize('OWNER'), inviteMember)
router.delete('/invites/:id', authorize('OWNER'), revokeInvite)
router.put('/:id/role', authorize('OWNER'), changeMemberRole)
router.delete('/:id', authorize('OWNER'), removeMember)

export default router