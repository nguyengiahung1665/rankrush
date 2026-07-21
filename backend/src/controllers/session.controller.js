import { writeAudit } from '../services/audit.service.js'
import {
  createSession, deleteSession, findSessionByCode, finishSession, getSession, getSessionPlayers, joinSession,
  listSessions, nextSessionQuestion, startSession, updateSession,
} from '../services/session.service.js'

export async function listSessionsController(_req, res) {
  res.json({ success: true, data: await listSessions() })
}
export async function getSessionController(req, res) {
  res.json({ success: true, data: await getSession(req.params.sessionId) })
}
export async function sessionPlayersController(req, res) {
  res.json({ success: true, data: await getSessionPlayers(req.params.sessionId) })
}
export async function findSessionController(req, res) {
  res.json({ success: true, data: await findSessionByCode(req.params.roomCode) })
}
export async function createSessionController(req, res) {
  const data = await createSession(req.body, req.user.id)
  await writeAudit({ sessionId: data.id, eventType: 'session:created', actorId: req.user.id, resourceId: data.id, payload: { roomCode: data.roomCode, quizId: data.quizId } })
  res.status(201).json({ success: true, data })
}
export async function updateSessionController(req, res) {
  const data = await updateSession(req.params.sessionId, req.body)
  await writeAudit({ sessionId: data.id, eventType: 'session:updated', actorId: req.user.id, resourceId: data.id, payload: req.body })
  res.json({ success: true, data })
}
export async function deleteSessionController(req, res) {
  res.json({ success: true, data: await deleteSession(req.params.sessionId) })
}
export async function joinSessionController(req, res) {
  res.json({ success: true, data: await joinSession(req.params.sessionId, req.user.id) })
}
export async function startSessionController(req, res) {
  const data = await startSession(req.params.sessionId)
  await writeAudit({ sessionId: data.id, eventType: 'session:started', actorId: req.user.id, resourceId: data.id })
  res.json({ success: true, data })
}
export async function nextSessionQuestionController(req, res) {
  const data = await nextSessionQuestion(req.params.sessionId)
  await writeAudit({ sessionId: data.id, eventType: 'question:next', actorId: req.user.id, resourceId: data.id, payload: { currentQuestion: data.currentQuestion } })
  res.json({ success: true, data })
}
export async function finishSessionController(req, res) {
  const data = await finishSession(req.params.sessionId)
  await writeAudit({ sessionId: data.id, eventType: 'session:finished', actorId: req.user.id, resourceId: data.id })
  res.json({ success: true, data })
}
