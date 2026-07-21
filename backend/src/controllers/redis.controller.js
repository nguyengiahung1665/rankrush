import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'

export async function keysController(req, res) {
  const pattern = String(req.query.pattern || '*')
  const limit = Math.min(200, Math.max(1, Number(req.query.limit || 100)))
  const keys = []
  for await (const key of redis.scanIterator({ MATCH: pattern, COUNT: 100 })) {
    keys.push({ key, type: await redis.type(key), ttl: await redis.ttl(key) })
    if (keys.length >= limit) break
  }
  res.json({ success: true, data: keys })
}

export async function keyDetailController(req, res) {
  const key = decodeURIComponent(req.params.key)
  const type = await redis.type(key)
  if (type === 'none') throw new HttpError(404, 'Redis key không tồn tại')
  let value
  if (type === 'hash') value = await redis.hGetAll(key)
  else if (type === 'set') value = await redis.sMembers(key)
  else if (type === 'list') value = await redis.lRange(key, 0, -1)
  else if (type === 'zset') value = await redis.sendCommand(['ZREVRANGE', key, '0', '-1', 'WITHSCORES'])
  else value = await redis.get(key)
  res.json({ success: true, data: { key, type, ttl: await redis.ttl(key), value } })
}
