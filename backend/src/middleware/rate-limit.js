import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'

export function redisRateLimit({ prefix, limit, windowSeconds }) {
  return async function rateLimit(req, _res, next) {
    try {
      const identity = req.user?.id || req.ip || req.socket.remoteAddress || 'unknown'
      const bucket = Math.floor(Date.now() / (windowSeconds * 1000))
      const key = `rate:${prefix}:${identity}:${bucket}`
      const count = await redis.incr(key)
      if (count === 1) await redis.expire(key, windowSeconds + 2)
      if (count > limit) return next(new HttpError(429, 'Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.'))
      next()
    } catch (error) { next(error) }
  }
}
