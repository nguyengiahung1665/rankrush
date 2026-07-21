import { listNotifications, markNotificationsRead } from '../services/notification.service.js'

export async function listNotificationsController(req, res) {
  res.json({ success: true, data: await listNotifications(req.user.id, req.query.limit) })
}

export async function markNotificationsReadController(req, res) {
  res.json({ success: true, data: await markNotificationsRead(req.user.id) })
}
