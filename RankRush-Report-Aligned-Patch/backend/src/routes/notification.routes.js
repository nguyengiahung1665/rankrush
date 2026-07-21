import { Router } from 'express'
import { listNotificationsController, markNotificationsReadController } from '../controllers/notification.controller.js'
import { authenticate } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(listNotificationsController))
router.post('/read', asyncHandler(markNotificationsReadController))
export default router
