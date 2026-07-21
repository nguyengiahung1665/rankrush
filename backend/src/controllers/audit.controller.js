import { listAudit, writeAudit } from '../services/audit.service.js'
import { HttpError } from '../utils/errors.js'

export async function listAuditController(req, res) {
  res.json({ success: true, data: await listAudit({ sessionId: req.query.sessionId, limit: req.query.limit }) })
}

export async function clientAuditController(req, res) {
  const eventType = String(req.body?.eventType || '').toUpperCase()
  const allowed = new Set(['TAB_HIDDEN', 'TAB_VISIBLE', 'CLIENT_RECONNECTED'])
  if (!allowed.has(eventType)) throw new HttpError(400, 'Loại sự kiện client không hợp lệ')
  const sessionId = String(req.body?.sessionId || '')
  if (!sessionId) throw new HttpError(400, 'Thiếu sessionId')
  await writeAudit({
    sessionId,
    eventType,
    actorId: req.user.id,
    resourceId: sessionId,
    payload: { source: 'client', at: new Date().toISOString() },
  })
  res.status(201).json({ success: true, data: { recorded: true } })
}
