import { publisher, redis } from '../config/redis.js'
import { getLeaderboardPayload, leaderboardKey } from '../services/leaderboard.service.js'
import { requireFields } from '../utils/validation.js'

export async function incrementScoreController(req, res) {
  requireFields(req.body, ['sessionId', 'userId', 'increment'])
  const sessionId = String(req.body.sessionId)
  const userId = String(req.body.userId)
  const increment = Number(req.body.increment)
  const score = Number(await redis.sendCommand(['ZINCRBY', leaderboardKey(sessionId), String(increment), userId]))
  const leaderboard = await getLeaderboardPayload(sessionId, userId)
  await publisher.publish(`channel:leaderboard:${sessionId}`, JSON.stringify(leaderboard))
  res.json({ success: true, data: { sessionId, userId, increment, score } })
}
