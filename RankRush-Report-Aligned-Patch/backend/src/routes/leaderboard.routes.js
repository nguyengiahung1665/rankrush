import { Router } from 'express'
import { finalLeaderboardController, leaderboardController, rankController, resetController, scoreController, teamLeaderboardController, top10Controller } from '../controllers/leaderboard.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate)
router.get('/:sessionId', asyncHandler(leaderboardController))
router.get('/:sessionId/top10', asyncHandler(top10Controller))
router.get('/:sessionId/teams', asyncHandler(teamLeaderboardController))
router.get('/:sessionId/final', asyncHandler(finalLeaderboardController))
router.get('/:sessionId/players/:userId/rank', asyncHandler(rankController))
router.get('/:sessionId/players/:userId/score', asyncHandler(scoreController))
router.delete('/:sessionId', requireAdmin, asyncHandler(resetController))
export default router
