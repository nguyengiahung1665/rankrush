import { publisher, redis } from '../config/redis.js'

const userKey = userId => `notifications:user:${userId}`
const itemKey = id => `notification:${id}`
const readKey = userId => `notifications:last-read:${userId}`

async function nextNotificationId() {
  const value = await redis.incr('counter:notification')
  return `N${String(value).padStart(6, '0')}`
}

export async function createNotification({ userId, type = 'info', title, message = '', sessionId = '', roomCode = '', metadata = {} }) {
  if (!userId || !title) return null
  const id = await nextNotificationId()
  const createdAt = new Date().toISOString()
  const score = Date.now()
  const notification = {
    id,
    userId: String(userId),
    type: String(type),
    title: String(title),
    message: String(message),
    sessionId: String(sessionId || ''),
    roomCode: String(roomCode || ''),
    metadataJson: JSON.stringify(metadata || {}),
    createdAt,
  }
  await redis.multi()
    .hSet(itemKey(id), notification)
    .zAdd(userKey(userId), [{ score, value: id }])
    .zRemRangeByRank(userKey(userId), 0, -51)
    .expire(itemKey(id), Number(process.env.NOTIFICATION_TTL_SECONDS || 2_592_000))
    .exec()
  await publisher.publish(`channel:notification:user:${userId}`, JSON.stringify({ event: 'notification:new', notification }))
  return notification
}

export async function createGlobalNotification(input, { excludeUserId = '' } = {}) {
  const userIds = await redis.sMembers('users')
  const results = []
  for (const userId of userIds) {
    if (excludeUserId && userId === excludeUserId) continue
    const user = await redis.hGetAll(`user:${userId}`)
    if (!user.id || user.status !== 'ACTIVE') continue
    const notification = await createNotification({ ...input, userId })
    if (notification) results.push(notification)
  }
  return results
}

export async function listNotifications(userId, limit = 20) {
  const safeLimit = Math.min(50, Math.max(1, Number(limit || 20)))
  const ids = await redis.sendCommand(['ZREVRANGE', userKey(userId), '0', String(safeLimit - 1)])
  const notifications = await Promise.all(ids.map(id => redis.hGetAll(itemKey(id))))
  const lastReadAt = Number(await redis.get(readKey(userId)) || 0)
  const unreadCount = Number(await redis.zCount(userKey(userId), lastReadAt ? `(${lastReadAt}` : '-inf', '+inf'))
  return {
    unreadCount,
    items: notifications.filter(item => item.id).map(item => ({
      ...item,
      metadata: (() => { try { return JSON.parse(item.metadataJson || '{}') } catch { return {} } })(),
      read: new Date(item.createdAt).getTime() <= lastReadAt,
    })),
  }
}

export async function markNotificationsRead(userId) {
  const now = Date.now()
  await redis.set(readKey(userId), String(now))
  return { unreadCount: 0, readAt: new Date(now).toISOString() }
}
