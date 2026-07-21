import { Router } from 'express'
import { historyController } from '../controllers/history.controller.js'
import { authenticate } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'
const router = Router()
router.get('/', authenticate, asyncHandler(historyController))
export default router
