import { getSessionReport, getSessionReportCsv } from '../services/report.service.js'

export async function getSessionReportController(req, res) {
  res.json({ success: true, data: await getSessionReport(req.params.sessionId) })
}

export async function exportSessionReportController(req, res) {
  const csv = await getSessionReportCsv(req.params.sessionId)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="rankrush-${req.params.sessionId}-report.csv"`)
  res.send(csv)
}
