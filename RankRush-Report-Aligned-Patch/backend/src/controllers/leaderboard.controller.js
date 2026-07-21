import { getFinalLeaderboard, getLeaderboard, getLeaderboardPayload, getRank, getScore, getTeamLeaderboard, resetLeaderboard } from '../services/leaderboard.service.js'

export async function leaderboardController(req, res) {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)))
  res.json({ success: true, data: await getLeaderboard(req.params.sessionId, 0, limit - 1) })
}
export async function top10Controller(req, res) {
  res.json({ success: true, data: await getLeaderboardPayload(req.params.sessionId, req.user.id) })
}
export async function rankController(req, res) {
  res.json({ success: true, data: { userId: req.params.userId, rank: await getRank(req.params.sessionId, req.params.userId) } })
}
export async function scoreController(req, res) {
  res.json({ success: true, data: { userId: req.params.userId, score: await getScore(req.params.sessionId, req.params.userId) } })
}
export async function resetController(req, res) {
  res.json({ success: true, data: await resetLeaderboard(req.params.sessionId) })
}

export async function finalLeaderboardController(req, res) {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 100)))
  res.json({ success: true, data: await getFinalLeaderboard(req.params.sessionId, 0, limit - 1) })
}

export async function teamLeaderboardController(req, res) {
  res.json({ success: true, data: await getTeamLeaderboard(req.params.sessionId, 0, 9) })
}
