import { redis, subscriber } from '../config/redis.js'
import { verifySocketToken } from '../middleware/auth.js'
import { getLeaderboardPayload } from '../services/leaderboard.service.js'

export async function configureSockets(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      const payload = verifySocketToken(token)
      const user = await redis.hGetAll(`user:${payload.sub}`)
      if (!user.id) throw new Error('USER_NOT_FOUND')
      socket.user = user
      next()
    } catch {
      next(new Error('UNAUTHORIZED'))
    }
  })

  io.on('connection', socket => {
    socket.join(`user:${socket.user.id}`)
    const joinedSessions = new Set()

    socket.on('session:join', async ({ sessionId }) => {
      socket.join(sessionId)
      joinedSessions.add(sessionId)
      await redis.set(`presence:${sessionId}:${socket.user.id}`, socket.id, { EX: 60 })
      io.to(sessionId).emit('presence:changed', { event: 'presence:changed', sessionId, userId: socket.user.id, online: true })
      socket.emit('leaderboard:updated', await getLeaderboardPayload(sessionId, socket.user.id))
    })

    socket.on('presence:heartbeat', async ({ sessionId }) => {
      if (!joinedSessions.has(sessionId)) return
      await redis.expire(`presence:${sessionId}:${socket.user.id}`, 60)
    })

    socket.on('leaderboard:request', async ({ sessionId }) => {
      socket.emit('leaderboard:updated', await getLeaderboardPayload(sessionId, socket.user.id))
    })

    socket.on('session:leave', async ({ sessionId }) => {
      socket.leave(sessionId)
      joinedSessions.delete(sessionId)
      await redis.del(`presence:${sessionId}:${socket.user.id}`)
      io.to(sessionId).emit('presence:changed', { event: 'presence:changed', sessionId, userId: socket.user.id, online: false })
    })

    socket.on('disconnect', async () => {
      for (const sessionId of joinedSessions) {
        await redis.del(`presence:${sessionId}:${socket.user.id}`)
        io.to(sessionId).emit('presence:changed', { event: 'presence:changed', sessionId, userId: socket.user.id, online: false })
      }
    })
  })

  await subscriber.pSubscribe('channel:leaderboard:*', (message, channel) => {
    const sessionId = channel.split(':').at(-1)
    io.to(sessionId).emit('leaderboard:updated', JSON.parse(message))
  })

  await subscriber.pSubscribe('channel:notification:user:*', (message, channel) => {
    const userId = channel.split(':').at(-1)
    const payload = JSON.parse(message)
    io.to(`user:${userId}`).emit(payload.event || 'notification:new', payload.notification || payload)
  })

  await subscriber.pSubscribe('channel:session:*', (message, channel) => {
    const sessionId = channel.split(':').at(-1)
    const payload = JSON.parse(message)
    io.to(sessionId).emit(payload.event, payload)
  })
}
