import { getHistory } from '../services/history.service.js'
export async function historyController(req, res) {
  res.json({ success: true, data: await getHistory(req.user.id) })
}
