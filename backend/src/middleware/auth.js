import 'dotenv/config'
import jwt from 'jsonwebtoken'
import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'

const secret = process.env.JWT_SECRET || 'quizrank-development-secret'

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  })
}

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) throw new HttpError(401, 'Bạn chưa đăng nhập')

    const payload = jwt.verify(token, secret)
    const user = await redis.hGetAll(`user:${payload.sub}`)
    if (!user.id || user.status !== 'ACTIVE') throw new HttpError(401, 'Tài khoản không tồn tại hoặc đã bị khóa')

    req.user = user
    next()
  } catch (error) {
    if (error instanceof HttpError) return next(error)
    next(new HttpError(401, 'Token không hợp lệ hoặc đã hết hạn'))
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'ADMIN') return next(new HttpError(403, 'Chức năng chỉ dành cho quản trị viên'))
  next()
}

export function verifySocketToken(token) {
  const payload = jwt.verify(token, secret)
  return payload
}
