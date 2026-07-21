import { redis } from '../config/redis.js'

const prefixes = {
  user: 'U',
  question: 'Q',
  quiz: 'QUIZ',
  session: 'S',
}

export async function nextId(entity, width = 3) {
  const value = await redis.incr(`counter:${entity}`)
  return `${prefixes[entity] || entity.toUpperCase()}${String(value).padStart(width, '0')}`
}

export function createRoomCode(sessionId) {
  const suffix = sessionId.replace(/\D/g, '').padStart(3, '0')
  return `REDIS${suffix}`
}
