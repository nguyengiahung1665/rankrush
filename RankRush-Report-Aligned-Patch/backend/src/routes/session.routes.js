import { Router } from 'express'
import {
  createSessionController, deleteSessionController, findSessionController, finishSessionController,
  getSessionController, joinSessionController, listSessionsController, nextSessionQuestionController, sessionPlayersController,
  startSessionController, updateSessionController,
} from '../controllers/session.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'
import { redisRateLimit } from '../middleware/rate-limit.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(listSessionsController))
router.get('/code/:roomCode', asyncHandler(findSessionController))
router.get('/:sessionId/players', asyncHandler(sessionPlayersController))
router.get('/:sessionId', asyncHandler(getSessionController))
router.post('/:sessionId/join', redisRateLimit({ prefix: 'join', limit: 20, windowSeconds: 60 }), asyncHandler(joinSessionController))
router.post('/', requireAdmin, asyncHandler(createSessionController))
router.put('/:sessionId', requireAdmin, asyncHandler(updateSessionController))
router.delete('/:sessionId', requireAdmin, asyncHandler(deleteSessionController))
router.post('/:sessionId/start', requireAdmin, asyncHandler(startSessionController))
router.post('/:sessionId/next', requireAdmin, asyncHandler(nextSessionQuestionController))
router.post('/:sessionId/finish', requireAdmin, asyncHandler(finishSessionController))
export default router
