import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { publisher, redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'
import { getQuestion } from './question.service.js'
import { addPlayer, getLeaderboardPayload, getRank, getScore, getTeamLeaderboard, leaderboardKey, teamLeaderboardKey } from './leaderboard.service.js'
import { getSession } from './session.service.js'
import { createNotification } from './notification.service.js'
import { getUser } from './user.service.js'

const scriptPath = fileURLToPath(new URL('../scripts/update-score.lua', import.meta.url))
let updateScoreScript

async function getScript() {
  if (!updateScoreScript) updateScoreScript = await readFile(scriptPath, 'utf8')
  return updateScoreScript
}

export const attemptKey = (sessionId, userId) => `session:${sessionId}:progress:${userId}`
export const completionKey = sessionId => `completion:session:${sessionId}`
export const finalLeaderboardKey = sessionId => `leaderboard:final:session:${sessionId}`

export async function getAttempt(sessionId, userId) {
  const attempt = await redis.hGetAll(attemptKey(sessionId, userId))
  return attempt.userId ? attempt : null
}

export async function startAttempt(sessionId, userId) {
  const session = await getSession(sessionId)
  if (session.status !== 'PLAYING') throw new HttpError(409, 'Phòng chưa bắt đầu')
  const joined = await redis.sIsMember(`session:${sessionId}:players`, userId)
  if (!joined) throw new HttpError(403, 'Bạn chưa tham gia phòng này')

  let attempt = await getAttempt(sessionId, userId)
  if (!attempt) {
    const now = new Date().toISOString()
    const questionOrder = [...session.quiz.questionIds].filter(Boolean)
    if (!questionOrder.length) throw new HttpError(400, 'Bộ đề này chưa có câu hỏi. Vui lòng quay lại phòng thi khác.')
    if (session.shuffleQuestions === '1' && (session.mode || 'CLASSIC') === 'CLASSIC') {
      for (let index = questionOrder.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1))
        const value = questionOrder[index]
        questionOrder[index] = questionOrder[randomIndex]
        questionOrder[randomIndex] = value
      }
    }
    const created = {
      sessionId,
      userId,
      currentQuestion: '0',
      questionOrderJson: JSON.stringify(questionOrder),
      startedAt: now,
      questionStartedAt: now,
      finishedAt: '',
      elapsedMs: '0',
      status: 'IN_PROGRESS',
      answered: '0',
      correct: '0',
    }
    const lock = await redis.set(`attempt-start-lock:${sessionId}:${userId}`, '1', { NX: true, EX: 10 })
    if (lock) {
      await redis.hSet(attemptKey(sessionId, userId), created)
      await addPlayer(sessionId, userId)
    }
    attempt = await getAttempt(sessionId, userId)
  }
  return attempt
}

function parseQuestionOrder(attempt, fallback) {
  try {
    const parsed = JSON.parse(attempt.questionOrderJson || '[]')
    return Array.isArray(parsed) && parsed.length ? parsed : fallback
  } catch {
    return fallback
  }
}

export async function getCurrentQuestion(sessionId, userId) {
  const session = await getSession(sessionId)
  const attempt = await startAttempt(sessionId, userId)
  if (attempt.status === 'FINISHED') {
    return {
      sessionId,
      finished: true,
      questionIndex: Number(attempt.currentQuestion),
      totalQuestions: parseQuestionOrder(attempt, session.quiz.questionIds).length,
      attemptStartedAt: attempt.startedAt,
      completionTimeMs: Number(attempt.elapsedMs || 0),
      roomCode: session.roomCode,
      sessionName: session.name,
      settings: { mode: session.mode || 'CLASSIC', timerEnabled: session.timerEnabled !== '0', showLeaderboard: session.showLeaderboard !== '0', reactionsEnabled: session.reactionsEnabled !== '0', seriousMode: session.seriousMode === '1' },
    }
  }

  const questionOrder = parseQuestionOrder(attempt, session.quiz.questionIds)
  const questionIndex = (session.mode || 'CLASSIC') === 'INSTRUCTOR_PACED'
    ? Number(session.currentQuestion || 0)
    : Number(attempt.currentQuestion || 0)
  const questionId = (session.mode || 'CLASSIC') === 'INSTRUCTOR_PACED' ? session.quiz.questionIds[questionIndex] : questionOrder[questionIndex]
  if (!questionId) throw new HttpError(404, 'Không tìm thấy câu hỏi trong bộ đề. Vui lòng báo quản trị viên kiểm tra lại bộ đề.')
  const question = await getQuestion(questionId, true)
  return {
    sessionId,
    finished: false,
    questionIndex,
    totalQuestions: questionOrder.length,
    attemptStartedAt: attempt.startedAt,
    questionStartedAt: (session.mode || 'CLASSIC') === 'INSTRUCTOR_PACED' ? session.questionStartedAt : attempt.questionStartedAt,
    elapsedMs: Math.max(0, Date.now() - new Date(attempt.startedAt).getTime()),
    roomCode: session.roomCode,
    sessionName: session.name,
    questionTimeSeconds: Number(session.quiz.questionTimeSeconds || 20),
    settings: { mode: session.mode || 'CLASSIC', timerEnabled: session.timerEnabled !== '0', showLeaderboard: session.showLeaderboard !== '0', reactionsEnabled: session.reactionsEnabled !== '0', seriousMode: session.seriousMode === '1' },
    question,
  }
}

function finalCompositeScore(points, elapsedMs) {
  const maxTime = 999_999_999
  return Number(points) * 1_000_000_000 + (maxTime - Math.min(maxTime, Number(elapsedMs)))
}

export async function submitAnswer(sessionId, userId, selectedOption) {
  const [current, session, oldRank] = await Promise.all([
    getCurrentQuestion(sessionId, userId),
    getSession(sessionId),
    getRank(sessionId, userId),
  ])
  if (current.finished) throw new HttpError(409, 'Bạn đã hoàn thành bài thi')

  const fullQuestion = await getQuestion(current.question.id)
  const selected = String(selectedOption || '').toUpperCase()
  if (!['A', 'B', 'C', 'D'].includes(selected)) throw new HttpError(400, 'Đáp án phải là A, B, C hoặc D')

  const now = Date.now()
  const questionStartedAt = new Date(current.questionStartedAt).getTime()
  const attemptStartedAt = new Date(current.attemptStartedAt).getTime()
  const responseTime = Math.max(0, now - questionStartedAt)
  const totalElapsedMs = Math.max(0, now - attemptStartedAt)
  const isCorrect = selected === fullQuestion.correctAnswer
  const baseScore = isCorrect ? Number(fullQuestion.score || 100) : 0
  const timeLimitMs = Math.max(1_000, Number(session.quiz.questionTimeSeconds || 20) * 1_000)
  const remainingRatio = Math.max(0, 1 - responseTime / timeLimitMs)
  const speedBonus = isCorrect && session.timerEnabled !== '0' ? Math.floor(baseScore * 0.5 * remainingRatio) : 0
  const scoreEarned = baseScore + speedBonus
  const answerField = `${fullQuestion.id}:${userId}`
  const answer = {
    questionId: fullQuestion.id,
    questionIndex: current.questionIndex,
    userId,
    selectedOption: selected,
    correctAnswer: fullQuestion.correctAnswer,
    isCorrect,
    responseTime,
    totalElapsedMs,
    baseScore,
    speedBonus,
    scoreEarned,
    answeredAt: new Date(now).toISOString(),
  }

  const result = await redis.eval(await getScript(), {
    keys: [
      `answer-lock:${sessionId}:${fullQuestion.id}:${userId}`,
      `session:${sessionId}:answers`,
      leaderboardKey(sessionId),
      'leaderboard:global',
      `session:${sessionId}:stats:${userId}`,
    ],
    arguments: [
      String(process.env.ANSWER_LOCK_SECONDS || 86400),
      answerField,
      JSON.stringify(answer),
      String(scoreEarned),
      userId,
      isCorrect ? '1' : '0',
    ],
  })

  if (Number(result[0]) !== 1) throw new HttpError(409, 'Bạn đã trả lời câu hỏi này')

  let team = null
  if ((session.mode || 'CLASSIC') === 'TEAM') {
    const teamId = await redis.hGet(`session:${sessionId}:teams`, userId)
    if (teamId) {
      if (scoreEarned) await redis.zIncrBy(teamLeaderboardKey(sessionId), scoreEarned, teamId)
      team = { teamId, leaderboard: await getTeamLeaderboard(sessionId, 0, 9) }
      await publisher.publish(`channel:session:${sessionId}`, JSON.stringify({ event: 'teamboard:updated', sessionId, ...team }))
    }
  }

  const nextQuestionIndex = current.questionIndex + 1
  const instructorPaced = (session.mode || 'CLASSIC') === 'INSTRUCTOR_PACED'
  const finished = nextQuestionIndex >= current.totalQuestions
  const progressUpdates = {
    currentQuestion: String(instructorPaced ? current.questionIndex : nextQuestionIndex),
    questionStartedAt: new Date(now).toISOString(),
    elapsedMs: String(totalElapsedMs),
    status: finished ? 'FINISHED' : 'IN_PROGRESS',
  }
  if (finished) progressUpdates.finishedAt = new Date(now).toISOString()
  await redis.hSet(attemptKey(sessionId, userId), progressUpdates)
  await redis.hIncrBy(attemptKey(sessionId, userId), 'answered', 1)
  if (isCorrect) await redis.hIncrBy(attemptKey(sessionId, userId), 'correct', 1)

  if (finished) {
    const points = Number(result[1])
    await redis.multi()
      .zAdd(completionKey(sessionId), [{ score: totalElapsedMs, value: userId }])
      .zAdd(finalLeaderboardKey(sessionId), [{ score: finalCompositeScore(points, totalElapsedMs), value: userId }])
      .sAdd(`session:${sessionId}:finished-players`, userId)
      .exec()
  }

  await redis.incr(`leaderboard:version:${sessionId}`)
  const leaderboard = await getLeaderboardPayload(sessionId, userId)
  const newRank = leaderboard.currentPlayer?.rank ?? null
  if (newRank && (finished || oldRank !== newRank)) {
    const player = await getUser(userId).catch(() => ({ displayName: 'Bạn' }))
    const title = finished
      ? `${player.displayName} đạt hạng #${newRank} trong ${session.roomCode}`
      : oldRank && newRank < oldRank
        ? `${player.displayName} tăng lên hạng #${newRank} trong ${session.roomCode}`
        : `${player.displayName} đang ở hạng #${newRank} trong ${session.roomCode}`
    await createNotification({
      userId,
      type: finished ? 'result' : 'rank',
      title,
      message: `${session.name} · Mã phòng ${session.roomCode} · ${Number(result[1])} điểm`,
      sessionId,
      roomCode: session.roomCode,
      metadata: { oldRank, newRank, score: Number(result[1]), finished },
    })
  }
  await publisher.publish(`channel:leaderboard:${sessionId}`, JSON.stringify(leaderboard))
  await publisher.publish(`channel:session:${sessionId}`, JSON.stringify({
    event: finished ? 'player:finished' : 'answer:result',
    sessionId,
    userId,
    answer,
    nextQuestionIndex,
    finished,
  }))

  return {
    answer,
    score: Number(result[1]),
    globalScore: Number(result[2]),
    leaderboard,
    finished,
    awaitingHost: instructorPaced && !finished,
    nextQuestionIndex,
    completionTimeMs: finished ? totalElapsedMs : null,
    team,
  }
}

export async function getPlayerResult(sessionId, userId) {
  const session = await getSession(sessionId)
  const stats = await redis.hGetAll(`session:${sessionId}:stats:${userId}`)
  const attempt = await getAttempt(sessionId, userId)
  const feedbackRaw = await redis.hGet(`feedback:session:${sessionId}`, userId)
  const [score, rank] = await Promise.all([getScore(sessionId, userId), getRank(sessionId, userId)])
  return {
    sessionId,
    userId,
    score: score || 0,
    rank,
    answered: Number(stats.answered || 0),
    correct: Number(stats.correct || 0),
    totalQuestions: session.quiz.questionIds.length,
    status: attempt?.status || 'NOT_STARTED',
    startedAt: attempt?.startedAt || '',
    finishedAt: attempt?.finishedAt || '',
    completionTimeMs: Number(attempt?.elapsedMs || 0),
    feedback: feedbackRaw ? JSON.parse(feedbackRaw) : null,
  }
}
