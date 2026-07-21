import { redis } from '../config/redis.js'
import { nextId } from '../utils/ids.js'
import { HttpError } from '../utils/errors.js'
import { requireFields } from '../utils/validation.js'
import { createGlobalNotification } from './notification.service.js'

export async function listQuizzes() {
  const ids = await redis.sMembers('quizzes')
  const quizzes = await Promise.all(ids.map(id => getQuiz(id)))
  return quizzes
}

export async function getQuiz(id) {
  const quiz = await redis.hGetAll(`quiz:${id}`)
  if (!quiz.id) throw new HttpError(404, 'Không tìm thấy bộ đề')
  const questionIds = await redis.lRange(`quiz:${id}:questions`, 0, -1)
  return { ...quiz, questionIds }
}

async function normalizeAndValidateQuestionIds(values) {
  const questionIds = Array.from(new Set((Array.isArray(values) ? values : [])
    .map(value => String(value).trim())
    .filter(Boolean)))
  if (!questionIds.length) return []

  const exists = await Promise.all(questionIds.map(id => redis.exists(`question:${id}`)))
  const missing = questionIds.filter((_id, index) => !exists[index])
  if (missing.length) {
    throw new HttpError(400, `Không tìm thấy ${missing.length} câu hỏi: ${missing.slice(0, 5).join(', ')}`)
  }
  return questionIds
}

export async function createQuiz(input, options = {}) {
  requireFields(input, ['title'])
  const id = options.id || await nextId('quiz')
  const questionIds = await normalizeAndValidateQuestionIds(input.questionIds)
  const quiz = {
    id,
    title: String(input.title).trim(),
    description: input.description || '',
    category: input.category || 'Tổng hợp',
    duration: String(input.duration || Math.max(60, questionIds.length * Number(input.questionTimeSeconds || 20))),
    questionTimeSeconds: String(input.questionTimeSeconds || 20),
    questionCount: String(questionIds.length),
    status: input.status || 'ACTIVE',
    ownerId: options.ownerId || input.ownerId || '',
    createdAt: input.createdAt || new Date().toISOString(),
  }
  const transaction = redis.multi().hSet(`quiz:${id}`, quiz).sAdd('quizzes', id).del(`quiz:${id}:questions`)
  if (questionIds.length) transaction.rPush(`quiz:${id}:questions`, questionIds)
  await transaction.exec()
  const created = { ...quiz, questionIds }
  if (!options.silent && ['ACTIVE', 'PUBLISHED'].includes(created.status)) {
    await createGlobalNotification({
      type: 'quiz_published',
      title: 'Có bộ đề mới trên RankRush',
      message: `${created.title} · ${created.questionCount} câu · ${created.category}`,
      metadata: { quizId: created.id, quizTitle: created.title },
    }, { excludeUserId: options.ownerId || '' })
  }
  return created
}

export async function updateQuiz(id, input) {
  await getQuiz(id)
  const allowed = ['title', 'description', 'category', 'duration', 'questionTimeSeconds', 'status']
  const updates = Object.fromEntries(allowed.filter(key => input[key] !== undefined).map(key => [key, String(input[key])]))
  const transaction = redis.multi()
  if (Object.keys(updates).length) transaction.hSet(`quiz:${id}`, updates)
  if (Array.isArray(input.questionIds)) {
    const questionIds = await normalizeAndValidateQuestionIds(input.questionIds)
    transaction.del(`quiz:${id}:questions`)
    if (questionIds.length) transaction.rPush(`quiz:${id}:questions`, questionIds)
    transaction.hSet(`quiz:${id}`, 'questionCount', String(questionIds.length))
    if (input.duration === undefined) {
      transaction.hSet(`quiz:${id}`, 'duration', String(Math.max(60, questionIds.length * Number(input.questionTimeSeconds || 20))))
    }
  }
  await transaction.exec()
  return getQuiz(id)
}

export async function deleteQuiz(id) {
  await getQuiz(id)
  await redis.multi().del(`quiz:${id}`).del(`quiz:${id}:questions`).sRem('quizzes', id).exec()
  return { id }
}
