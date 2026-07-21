import { redis } from '../config/redis.js'
import { getQuestion } from './question.service.js'
import { getFinalLeaderboard, getLeaderboard } from './leaderboard.service.js'
import { getSession } from './session.service.js'

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export async function getSessionReport(sessionId) {
  const session = await getSession(sessionId)
  const rawAnswers = await redis.hVals(`session:${sessionId}:answers`)
  const questionStats = new Map()
  for (const raw of rawAnswers) {
    let answer
    try { answer = JSON.parse(raw) } catch { continue }
    const questionId = answer.questionId
    const current = questionStats.get(questionId) || { questionId, answered: 0, correct: 0, responseTotalMs: 0 }
    current.answered += 1
    current.correct += answer.isCorrect ? 1 : 0
    current.responseTotalMs += Number(answer.responseTime || 0)
    questionStats.set(questionId, current)
  }

  const difficultyKey = `report:difficulty:session:${sessionId}`
  await redis.del(difficultyKey)
  for (const stat of questionStats.values()) {
    const accuracy = stat.answered ? stat.correct / stat.answered : 1
    await redis.zAdd(difficultyKey, [{ score: accuracy, value: stat.questionId }])
  }
  await redis.expire(difficultyKey, 3600)
  const difficultIds = await redis.zRange(difficultyKey, 0, 4)
  const difficultQuestions = []
  for (const questionId of difficultIds) {
    const stat = questionStats.get(questionId)
    if (!stat) continue
    const question = await getQuestion(questionId, true).catch(() => ({ id: questionId, content: questionId, category: '' }))
    difficultQuestions.push({
      questionId,
      content: question.content,
      category: question.category,
      answered: stat.answered,
      correct: stat.correct,
      accuracy: stat.answered ? Math.round((stat.correct / stat.answered) * 100) : 0,
      averageResponseMs: stat.answered ? Math.round(stat.responseTotalMs / stat.answered) : 0,
    })
  }

  const [playerCount, finishedCount, feedbackCounts, finalBoard, liveBoard] = await Promise.all([
    redis.sCard(`session:${sessionId}:players`),
    redis.sCard(`session:${sessionId}:finished-players`),
    redis.hGetAll(`feedback:session:${sessionId}:counts`),
    getFinalLeaderboard(sessionId, 0, 99),
    getLeaderboard(sessionId, 0, 99),
  ])
  const leaderboard = finalBoard.length ? finalBoard : liveBoard
  return {
    session: { id: session.id, name: session.name, roomCode: session.roomCode, status: session.status, quiz: session.quiz },
    summary: { playerCount, finishedCount, answerCount: rawAnswers.length, feedbackCounts },
    leaderboard,
    difficultQuestions,
    generatedAt: new Date().toISOString(),
  }
}

export async function getSessionReportCsv(sessionId) {
  const report = await getSessionReport(sessionId)
  const rows = [['Hạng','Người chơi','Username','Điểm','Thời gian hoàn thành (ms)']]
  for (const row of report.leaderboard) rows.push([row.rank,row.displayName,row.username,row.score,row.completionTimeMs ?? ''])
  rows.push([])
  rows.push(['Câu hỏi khó','Chủ đề','Số lượt trả lời','Số đúng','Độ chính xác','Thời gian TB (ms)'])
  for (const row of report.difficultQuestions) rows.push([row.content,row.category,row.answered,row.correct,`${row.accuracy}%`,row.averageResponseMs])
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\n')
}
