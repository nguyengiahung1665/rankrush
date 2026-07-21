import { Router } from 'express'
import { exportSessionReportController, getSessionReportController } from '../controllers/report.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.get('/:sessionId', asyncHandler(getSessionReportController))
router.get('/:sessionId/export.csv', asyncHandler(exportSessionReportController))
export default router
