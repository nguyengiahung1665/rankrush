import { redis } from '../config/redis.js'

export async function writeAudit({ sessionId = '', eventType, actorId = '', resourceId = '', payload = {} }) {
  const key = sessionId ? `events:${sessionId}` : 'events:system'
  await redis.xAdd(key, '*', {
    eventType: String(eventType),
    actorId: String(actorId || ''),
    resourceId: String(resourceId || ''),
    payloadJson: JSON.stringify(payload || {}),
    at: new Date().toISOString(),
  })
  await redis.expire(key, Number(process.env.AUDIT_TTL_SECONDS || 2_592_000))
}

export async function listAudit({ sessionId = '', limit = 100 }) {
  const key = sessionId ? `events:${sessionId}` : 'events:system'
  const entries = await redis.xRevRange(key, '+', '-', { COUNT: Math.min(200, Math.max(1, Number(limit || 100))) })
  return entries.map(entry => ({
    id: entry.id,
    ...entry.message,
    payload: (() => { try { return JSON.parse(entry.message.payloadJson || '{}') } catch { return {} } })(),
  }))
}
