import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'
import { getSession } from './session.service.js'
import { getAttempt } from './game.service.js'

export const feedbackLabels = {
  1: 'GIẬN DỮ',
  2: 'BUỒN BÃ',
  3: 'VÔ CẢM',
  4: 'CƯỜI NHẸ',
  5: 'CƯỜI TƯƠI',
}

export async function submitFeedback(sessionId, userId, input) {
  await getSession(sessionId)
  const attempt = await getAttempt(sessionId, userId)
  if (!attempt || attempt.status !== 'FINISHED') throw new HttpError(409, 'Bạn chỉ có thể đánh giá sau khi hoàn thành bài thi')
  const rating = Number(input.rating)
  if (![1, 2, 3, 4, 5].includes(rating)) throw new HttpError(400, 'Mức đánh giá phải từ 1 đến 5')

  const key = `feedback:session:${sessionId}`
  const previousRaw = await redis.hGet(key, userId)
  const feedback = {
    sessionId,
    userId,
    rating,
    label: feedbackLabels[rating],
    comment: String(input.comment || '').trim().slice(0, 500),
    createdAt: new Date().toISOString(),
  }

  const transaction = redis.multi()
  if (previousRaw) {
    const previous = JSON.parse(previousRaw)
    if (Number(previous.rating) !== rating) transaction.hIncrBy(`feedback:session:${sessionId}:counts`, String(previous.rating), -1)
  }
  transaction.hSet(key, userId, JSON.stringify(feedback))
  if (!previousRaw || Number(JSON.parse(previousRaw).rating) !== rating) {
    transaction.hIncrBy(`feedback:session:${sessionId}:counts`, String(rating), 1)
  }
  await transaction.exec()
  return feedback
}

export async function getMyFeedback(sessionId, userId) {
  const raw = await redis.hGet(`feedback:session:${sessionId}`, userId)
  return raw ? JSON.parse(raw) : null
}

export async function getFeedbackSummary(sessionId) {
  await getSession(sessionId)
  const counts = await redis.hGetAll(`feedback:session:${sessionId}:counts`)
  const total = Object.values(counts).reduce((sum, value) => sum + Number(value), 0)
  const items = [1, 2, 3, 4, 5].map(rating => ({
    rating,
    label: feedbackLabels[rating],
    count: Number(counts[String(rating)] || 0),
  }))
  const average = total ? items.reduce((sum, item) => sum + item.rating * item.count, 0) / total : 0
  return { sessionId, total, average: Number(average.toFixed(2)), items }
}
