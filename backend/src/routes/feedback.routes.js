import { Router } from 'express'
import { feedbackSummaryController, myFeedbackController, submitFeedbackController } from '../controllers/feedback.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate)
router.get('/:sessionId/me', asyncHandler(myFeedbackController))
router.post('/:sessionId', asyncHandler(submitFeedbackController))
router.get('/:sessionId/summary', requireAdmin, asyncHandler(feedbackSummaryController))
export default router
