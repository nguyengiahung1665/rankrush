import { HttpError } from '../utils/errors.js'
import { generateQuestionsWithAi, completeDraftQuestionWithAi, enrichQuestionsWithAi, getAiRuntimeStatus, getAiStatus } from '../services/ai.service.js'
import { attachQuestionsToSourceQuiz, createQuestion, getQuestion, updateQuestion } from '../services/question.service.js'
import { createQuiz } from '../services/quiz.service.js'

export async function aiStatusController(_req, res) {
  const status = await getAiRuntimeStatus()
  res.json({ success: true, data: {
    configured: status.configured,
    mode: status.mode,
    reason: status.reason || '',
    message: status.message || '',
    maxGeneratedQuestions: status.maxGeneratedQuestions,
  } })
}

export async function generateQuestionsController(req, res) {
  const generated = await generateQuestionsWithAi(req.body)
  const created = []
  const createdAt = new Date().toISOString()
  const batchId = `AUTO${Date.now()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  for (const item of generated) {
    created.push(await createQuestion({
      ...item,
      answerSource: 'AUTO',
      classificationSource: 'AUTO',
      aiReviewRequired: Number(item.aiConfidence || 0) < getAiStatus().minConfidence ? '1' : '0',
      importBatchId: batchId,
      sourceFile: 'Trợ lý tạo câu hỏi',
      importedAt: createdAt,
    }))
  }

  let quiz = null
  const shouldCreateQuiz = req.body?.createQuiz !== false && String(req.body?.createQuiz) !== '0'
  if (shouldCreateQuiz) {
    const title = String(req.body?.quizTitle || '').trim() || `Bộ đề ${String(req.body?.topic || req.body?.category || 'mới').trim()}`
    const questionTimeSeconds = Math.max(5, Number(req.body?.questionTimeSeconds || 20))
    quiz = await createQuiz({
      title,
      description: String(req.body?.quizDescription || '').trim() || 'Bộ đề được tạo tự động và cần được quản trị viên rà soát trước khi sử dụng.',
      category: String(req.body?.category || created[0]?.category || 'Tổng hợp').trim(),
      questionTimeSeconds,
      duration: Math.max(60, created.length * questionTimeSeconds),
      questionIds: created.map(item => item.id),
      status: 'ACTIVE',
      sourceFile: 'Trợ lý tạo câu hỏi',
      importBatchId: batchId,
    }, { ownerId: req.user.id, silent: true })

    await attachQuestionsToSourceQuiz(created.map(item => item.id), {
      sourceQuizId: quiz.id,
      sourceQuizTitle: quiz.title,
      sourceFile: 'Trợ lý tạo câu hỏi',
      importBatchId: batchId,
    })
  }

  res.status(201).json({ success: true, data: { generatedCount: created.length, questions: created, quiz } })
}

export async function completeDraftController(req, res) {
  const completed = await completeDraftQuestionWithAi(req.body || {}, { classifyAll: true })
  res.json({ success: true, data: completed })
}

export async function completeStoredQuestionsController(req, res) {
  const ids = Array.from(new Set((Array.isArray(req.body?.questionIds) ? req.body.questionIds : []).map(String).filter(Boolean)))
  if (!ids.length) throw new HttpError(400, 'Hãy chọn ít nhất một câu hỏi')
  if (ids.length > 100) throw new HttpError(400, 'Mỗi lần chỉ xử lý tối đa 100 câu hỏi')
  const questions = await Promise.all(ids.map(id => getQuestion(id)))
  const completed = await enrichQuestionsWithAi(questions, {
    classifyAll: req.body?.classifyAll !== false,
    preserveKnownAnswers: req.body?.preserveKnownAnswers !== false,
  })
  const updated = []
  for (let index = 0; index < ids.length; index += 1) {
    updated.push(await updateQuestion(ids[index], completed[index]))
  }
  res.json({ success: true, data: { updatedCount: updated.length, questions: updated } })
}
