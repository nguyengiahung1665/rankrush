import { importQuestionsFromFile } from '../services/question-import.service.js'
import { createQuestion, deleteQuestion, getQuestion, listQuestions, updateQuestion } from '../services/question.service.js'
import { createQuiz } from '../services/quiz.service.js'

export async function listQuestionsController(_req, res) {
  res.json({ success: true, data: await listQuestions() })
}
export async function getQuestionController(req, res) {
  res.json({ success: true, data: await getQuestion(req.params.questionId) })
}
export async function createQuestionController(req, res) {
  res.status(201).json({ success: true, data: await createQuestion(req.body) })
}
export async function importQuestionsController(req, res) {
  const importedResult = await importQuestionsFromFile(req.file)
  let quiz = null
  let quizError = ''

  if (String(req.body?.createQuiz || '').toLowerCase() === 'true') {
    try {
      const questionIds = importedResult.imported.map(item => item.id)
      quiz = await createQuiz({
        title: req.body.quizTitle,
        description: req.body.quizDescription || `Bộ đề tạo từ file ${req.file?.originalname || ''}`,
        category: req.body.quizCategory || importedResult.imported[0]?.category || 'Tổng hợp',
        questionTimeSeconds: req.body.questionTimeSeconds || 20,
        duration: req.body.duration || Math.max(60, questionIds.length * Number(req.body.questionTimeSeconds || 20)),
        questionIds,
        status: 'ACTIVE',
      }, { ownerId: req.user.id })
    } catch (error) {
      quizError = error instanceof Error ? error.message : 'Không thể tạo bộ đề từ câu hỏi vừa import'
    }
  }

  res.status(201).json({
    success: true,
    data: {
      ...importedResult,
      quiz,
      quizError,
    },
  })
}
export async function updateQuestionController(req, res) {
  res.json({ success: true, data: await updateQuestion(req.params.questionId, req.body) })
}
export async function deleteQuestionController(req, res) {
  res.json({ success: true, data: await deleteQuestion(req.params.questionId) })
}
