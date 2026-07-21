import { getFeedbackSummary, getMyFeedback, submitFeedback } from '../services/feedback.service.js'
import { requireFields } from '../utils/validation.js'

export async function submitFeedbackController(req, res) {
  requireFields(req.body, ['rating'])
  res.json({ success: true, data: await submitFeedback(req.params.sessionId, req.user.id, req.body) })
}

export async function myFeedbackController(req, res) {
  res.json({ success: true, data: await getMyFeedback(req.params.sessionId, req.user.id) })
}

export async function feedbackSummaryController(req, res) {
  res.json({ success: true, data: await getFeedbackSummary(req.params.sessionId) })
}
