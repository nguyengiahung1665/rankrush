import { redis } from '../config/redis.js'
import { getUser } from './user.service.js'

export const leaderboardKey = sessionId => `leaderboard:session:${sessionId}`
export const teamLeaderboardKey = sessionId => `teamboard:session:${sessionId}`

function pairs(raw) {
  const items = []
  for (let index = 0; index < raw.length; index += 2) {
    items.push({ userId: raw[index], score: Number(raw[index + 1]) })
  }
  return items
}

export async function addPlayer(sessionId, userId) {
  const added = await redis.sendCommand(['ZADD', leaderboardKey(sessionId), 'NX', '0', userId])
  if (Number(added)) await redis.incr(`leaderboard:version:${sessionId}`)
}

export async function getScore(sessionId, userId) {
  const value = await redis.sendCommand(['ZSCORE', leaderboardKey(sessionId), userId])
  return value === null ? null : Number(value)
}

export async function getRank(sessionId, userId) {
  const rawRank = await redis.sendCommand(['ZRANK', leaderboardKey(sessionId), userId])
  if (rawRank === null) return null
  const total = await redis.zCard(leaderboardKey(sessionId))
  return total - Number(rawRank)
}

export async function getLeaderboard(sessionId, start = 0, end = 9) {
  const raw = await redis.sendCommand(['ZREVRANGE', leaderboardKey(sessionId), String(start), String(end), 'WITHSCORES'])
  const rows = pairs(raw)
  return Promise.all(rows.map(async (row, index) => {
    const [user, online] = await Promise.all([
      getUser(row.userId).catch(() => ({ id: row.userId, displayName: row.userId, username: row.userId, avatar: '' })),
      redis.exists(`presence:${sessionId}:${row.userId}`),
    ])
    return {
      rank: start + index + 1,
      userId: row.userId,
      displayName: user.displayName,
      username: user.username,
      avatar: user.avatar || '',
      score: row.score,
      online: Boolean(online),
    }
  }))
}

export async function getLeaderboardPayload(sessionId, currentUserId) {
  const top10 = await getLeaderboard(sessionId, 0, 9)
  const [[score, rank], boardVersion] = await Promise.all([
    currentUserId ? Promise.all([getScore(sessionId, currentUserId), getRank(sessionId, currentUserId)]) : Promise.resolve([null, null]),
    redis.get(`leaderboard:version:${sessionId}`),
  ])
  return {
    event: 'leaderboard:updated',
    sessionId,
    top10,
    currentPlayer: currentUserId ? { userId: currentUserId, score: score || 0, rank } : null,
    boardVersion: Number(boardVersion || 0),
    updatedAt: new Date().toISOString(),
  }
}



export async function getTeamLeaderboard(sessionId, start = 0, end = 9) {
  const raw = await redis.sendCommand(['ZREVRANGE', teamLeaderboardKey(sessionId), String(start), String(end), 'WITHSCORES'])
  return pairs(raw).map((row, index) => ({ rank: start + index + 1, teamId: row.userId, teamName: row.userId.replaceAll('_', ' '), score: row.score }))
}

export async function getFinalLeaderboard(sessionId, start = 0, end = 99) {
  const raw = await redis.sendCommand(['ZREVRANGE', `leaderboard:final:session:${sessionId}`, String(start), String(end), 'WITHSCORES'])
  const rows = pairs(raw)
  return Promise.all(rows.map(async (row, index) => {
    const [user, scoreRaw, elapsedRaw] = await Promise.all([
      getUser(row.userId).catch(() => ({ id: row.userId, displayName: row.userId, username: row.userId, avatar: '' })),
      redis.sendCommand(['ZSCORE', leaderboardKey(sessionId), row.userId]),
      redis.sendCommand(['ZSCORE', `completion:session:${sessionId}`, row.userId]),
    ])
    return {
      rank: start + index + 1,
      userId: row.userId,
      displayName: user.displayName,
      username: user.username,
      avatar: user.avatar || '',
      score: scoreRaw === null ? 0 : Number(scoreRaw),
      completionTimeMs: elapsedRaw === null ? null : Number(elapsedRaw),
    }
  }))
}

export async function resetLeaderboard(sessionId) {
  await redis.del([leaderboardKey(sessionId), teamLeaderboardKey(sessionId), `leaderboard:version:${sessionId}`])
  return { sessionId }
}
