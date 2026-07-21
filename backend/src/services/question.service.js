import { redis } from '../config/redis.js'
import { nextId } from '../utils/ids.js'
import { HttpError } from '../utils/errors.js'
import { requireFields } from '../utils/validation.js'

export async function listQuestions() {
  const ids = await redis.sMembers('questions')
  const data = await Promise.all(ids.map(id => redis.hGetAll(`question:${id}`)))
  return data.filter(item => item.id)
}

export async function getQuestion(id, hideAnswer = false) {
  const item = await redis.hGetAll(`question:${id}`)
  if (!item.id) throw new HttpError(404, 'Không tìm thấy câu hỏi')
  if (!hideAnswer) return item
  const { correctAnswer, ...safe } = item
  return safe
}

export async function createQuestion(input, options = {}) {
  requireFields(input, ['content', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswer'])
  const id = options.id || await nextId('question')
  const item = {
    id,
    content: String(input.content).trim(),
    optionA: String(input.optionA),
    optionB: String(input.optionB),
    optionC: String(input.optionC),
    optionD: String(input.optionD),
    correctAnswer: String(input.correctAnswer).toUpperCase(),
    difficulty: input.difficulty || 'MEDIUM',
    category: input.category || 'Tổng hợp',
    score: String(input.score || 100),
    status: input.status || 'ACTIVE',
    createdAt: input.createdAt || new Date().toISOString(),
  }
  for (const key of ['sourceFile', 'importBatchId', 'sourceQuizId', 'sourceQuizTitle', 'importedAt', 'answerSource', 'classificationSource', 'aiConfidence', 'aiExplanation', 'aiReviewRequired']) {
    if (input[key] !== undefined && String(input[key]).trim()) item[key] = String(input[key]).trim()
  }
  await redis.multi().hSet(`question:${id}`, item).sAdd('questions', id).exec()
  return item
}

export async function attachQuestionsToSourceQuiz(questionIds, metadata = {}) {
  const ids = Array.from(new Set((Array.isArray(questionIds) ? questionIds : []).map(String).filter(Boolean)))
  if (!ids.length) return []
  const updates = {}
  for (const key of ['sourceQuizId', 'sourceQuizTitle', 'sourceFile', 'importBatchId']) {
    if (metadata[key] !== undefined && String(metadata[key]).trim()) updates[key] = String(metadata[key]).trim()
  }
  if (!Object.keys(updates).length) return ids
  const transaction = redis.multi()
  for (const id of ids) transaction.hSet(`question:${id}`, updates)
  await transaction.exec()
  return ids
}

export async function updateQuestion(id, input) {
  await getQuestion(id)
  const allowed = [
    'content', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswer', 'difficulty', 'category', 'score', 'status',
    'sourceFile', 'importBatchId', 'sourceQuizId', 'sourceQuizTitle', 'answerSource', 'classificationSource', 'aiConfidence', 'aiExplanation', 'aiReviewRequired',
  ]
  const updates = Object.fromEntries(allowed.filter(key => input[key] !== undefined).map(key => [key, String(input[key])]))
  if (Object.keys(updates).length) await redis.hSet(`question:${id}`, updates)
  return getQuestion(id)
}

export async function deleteQuestion(id) {
  await getQuestion(id)
  await redis.multi().del(`question:${id}`).sRem('questions', id).exec()

  // Gỡ câu hỏi khỏi mọi bộ đề và đồng bộ lại số lượng.
  for await (const key of redis.scanIterator({ MATCH: 'quiz:*:questions', COUNT: 100 })) {
    const removed = await redis.lRem(key, 0, id)
    if (removed > 0) {
      const quizId = key.slice('quiz:'.length, -':questions'.length)
      const questionCount = await redis.lLen(key)
      await redis.hSet(`quiz:${quizId}`, 'questionCount', String(questionCount))
    }
  }
  return { id }
}
