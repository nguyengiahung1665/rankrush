import { redis } from '../config/redis.js'
import { getRank, getScore } from './leaderboard.service.js'
import { getSession } from './session.service.js'

export async function getHistory(userId) {
  const sessionIds = await redis.sMembers('sessions')
  const rows = []
  for (const sessionId of sessionIds) {
    if (!(await redis.sIsMember(`session:${sessionId}:players`, userId))) continue
    const [session, score, rank, stats] = await Promise.all([
      getSession(sessionId), getScore(sessionId, userId), getRank(sessionId, userId),
      redis.hGetAll(`session:${sessionId}:stats:${userId}`),
    ])
    const progress = await redis.hGetAll(`session:${sessionId}:progress:${userId}`)
    rows.push({
      sessionId, roomCode: session.roomCode, name: session.name, status: session.status,
      quizTitle: session.quiz.title, category: session.quiz.category,
      score: score || 0, rank, answered: Number(stats.answered || 0), correct: Number(stats.correct || 0),
      startedAt: progress.startedAt || session.startedAt, endedAt: progress.finishedAt || session.endedAt,
      completionTimeMs: Number(progress.elapsedMs || 0), progressStatus: progress.status || 'NOT_STARTED',
    })
  }
  return rows
}
