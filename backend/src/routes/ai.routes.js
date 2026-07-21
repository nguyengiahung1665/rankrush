import { Router } from 'express'
import { aiStatusController, completeDraftController, completeStoredQuestionsController, generateQuestionsController } from '../controllers/ai.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.get('/status', asyncHandler(aiStatusController))
router.post('/generate', asyncHandler(generateQuestionsController))
router.post('/complete-draft', asyncHandler(completeDraftController))
router.post('/complete-questions', asyncHandler(completeStoredQuestionsController))
export default router
