import { Router } from 'express'
import { keyDetailController, keysController } from '../controllers/redis.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.get('/keys', asyncHandler(keysController))
router.get('/keys/:key', asyncHandler(keyDetailController))
export default router
