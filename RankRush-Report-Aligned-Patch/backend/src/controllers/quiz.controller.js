import { createQuiz, deleteQuiz, getQuiz, listQuizzes, updateQuiz } from '../services/quiz.service.js'

export async function listQuizzesController(_req, res) {
  res.json({ success: true, data: await listQuizzes() })
}
export async function getQuizController(req, res) {
  res.json({ success: true, data: await getQuiz(req.params.quizId) })
}
export async function createQuizController(req, res) {
  res.status(201).json({ success: true, data: await createQuiz(req.body, { ownerId: req.user.id }) })
}
export async function updateQuizController(req, res) {
  res.json({ success: true, data: await updateQuiz(req.params.quizId, req.body) })
}
export async function deleteQuizController(req, res) {
  res.json({ success: true, data: await deleteQuiz(req.params.quizId) })
}
