import { writeAudit } from '../services/audit.service.js'
import { getCurrentQuestion, getPlayerResult, startAttempt, submitAnswer } from '../services/game.service.js'
import { requireFields } from '../utils/validation.js'

export async function startAttemptController(req, res) {
  res.json({ success: true, data: await startAttempt(req.params.sessionId, req.user.id) })
}
export async function currentQuestionController(req, res) {
  res.json({ success: true, data: await getCurrentQuestion(req.params.sessionId, req.user.id) })
}
export async function submitAnswerController(req, res) {
  requireFields(req.body, ['selectedOption'])
  const data = await submitAnswer(req.params.sessionId, req.user.id, req.body.selectedOption)
  await writeAudit({ sessionId: req.params.sessionId, eventType: 'answer:accepted', actorId: req.user.id, resourceId: data.answer.questionId, payload: { isCorrect: data.answer.isCorrect, scoreEarned: data.answer.scoreEarned, responseTime: data.answer.responseTime } })
  res.json({ success: true, data })
}
export async function resultController(req, res) {
  res.json({ success: true, data: await getPlayerResult(req.params.sessionId, req.user.id) })
}
