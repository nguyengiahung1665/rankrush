import path from 'node:path'
import { HttpError } from '../utils/errors.js'
import { getAiRuntimeStatus, completeDraftQuestionWithAi } from '../services/ai.service.js'
import { importQuestionsFromFile } from '../services/question-import.service.js'
import {
  attachQuestionsToSourceQuiz, createQuestion, deleteQuestion, getQuestion, listQuestions, updateQuestion,
} from '../services/question.service.js'
import { createQuiz } from '../services/quiz.service.js'

function titleFromFilename(filename = '') {
  const extension = path.extname(filename)
  return path.basename(filename, extension).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Bộ đề đã nhập'
}

function hasValidAnswer(value) {
  return ['A', 'B', 'C', 'D'].includes(String(value || '').trim().toUpperCase())
}

async function completeIfNeeded(input) {
  if (hasValidAnswer(input?.correctAnswer)) return input
  const assistant = await getAiRuntimeStatus()
  if (!assistant.configured) {
    throw new HttpError(400, `Câu hỏi chưa có đáp án đúng. ${assistant.message}`)
  }
  return completeDraftQuestionWithAi(input, { classifyAll: true })
}

export async function listQuestionsController(_req, res) {
  res.json({ success: true, data: await listQuestions() })
}
export async function getQuestionController(req, res) {
  res.json({ success: true, data: await getQuestion(req.params.questionId) })
}
export async function createQuestionController(req, res) {
  const completed = await completeIfNeeded(req.body)
  res.status(201).json({ success: true, data: await createQuestion(completed) })
}
export async function importQuestionsController(req, res) {
  const importedResult = await importQuestionsFromFile(req.file, {
    autoCompleteMissing: String(req.body?.aiCompleteMissing ?? '1') !== '0',
    classifyWithAi: String(req.body?.aiClassify ?? '1') !== '0',
  })
  const questionIds = importedResult.imported.map(item => item.id)
  if (!questionIds.length) {
    throw new HttpError(400, 'Không có câu hỏi hợp lệ để lưu. Hãy kiểm tra định dạng câu hỏi và đáp án đúng trong file.')
  }

  const title = String(req.body?.quizTitle || '').trim() || titleFromFilename(req.file?.originalname)
  const questionTimeSeconds = Math.max(5, Number(req.body?.questionTimeSeconds || 20))
  const quiz = await createQuiz({
    title,
    description: String(req.body?.quizDescription || '').trim() || `Bộ đề được tạo từ file ${req.file?.originalname || ''}`,
    category: String(req.body?.quizCategory || '').trim() || importedResult.imported[0]?.category || 'Tổng hợp',
    questionTimeSeconds,
    duration: Math.max(60, questionIds.length * questionTimeSeconds),
    questionIds,
    status: 'ACTIVE',
    sourceFile: req.file?.originalname || '',
    importBatchId: importedResult.importBatchId || '',
  }, { ownerId: req.user.id, silent: true })

  await attachQuestionsToSourceQuiz(questionIds, {
    sourceQuizId: quiz.id,
    sourceQuizTitle: quiz.title,
    sourceFile: req.file?.originalname || '',
    importBatchId: importedResult.importBatchId || '',
  })

  res.status(201).json({
    success: true,
    data: {
      ...importedResult,
      quiz,
      autoCreatedQuiz: true,
    },
  })
}
export async function updateQuestionController(req, res) {
  const existing = await getQuestion(req.params.questionId)
  const merged = { ...existing, ...req.body }
  const completed = await completeIfNeeded(merged)
  res.json({ success: true, data: await updateQuestion(req.params.questionId, completed) })
}
export async function deleteQuestionController(req, res) {
  res.json({ success: true, data: await deleteQuestion(req.params.questionId) })
}
