import { Router } from 'express'
import { clientAuditController, listAuditController } from '../controllers/audit.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.post('/client-event', authenticate, asyncHandler(clientAuditController))
router.get('/', authenticate, requireAdmin, asyncHandler(listAuditController))
export default router
