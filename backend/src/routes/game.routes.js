import { Router } from 'express'
import { currentQuestionController, resultController, startAttemptController, submitAnswerController } from '../controllers/game.controller.js'
import { authenticate } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'
import { redisRateLimit } from '../middleware/rate-limit.js'

const router = Router()
router.use(authenticate)
router.post('/:sessionId/start', asyncHandler(startAttemptController))
router.get('/:sessionId/current-question', asyncHandler(currentQuestionController))
router.post('/:sessionId/answers', redisRateLimit({ prefix: 'answer', limit: 60, windowSeconds: 60 }), asyncHandler(submitAnswerController))
router.get('/:sessionId/result', asyncHandler(resultController))
export default router
