import { Router } from 'express'
import { incrementScoreController } from '../controllers/performance.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.post('/score', asyncHandler(incrementScoreController))
export default router
