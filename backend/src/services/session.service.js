import { publisher, redis } from '../config/redis.js'
import { createRoomCode, nextId } from '../utils/ids.js'
import { HttpError } from '../utils/errors.js'
import { requireFields } from '../utils/validation.js'
import { addPlayer, getLeaderboardPayload, leaderboardKey, teamLeaderboardKey } from './leaderboard.service.js'
import { getQuiz } from './quiz.service.js'
import { createGlobalNotification } from './notification.service.js'

export async function getSession(id) {
  const session = await redis.hGetAll(`session:${id}`)
  if (!session.id) throw new HttpError(404, 'Không tìm thấy phòng chơi')
  const [playerCount, quiz] = await Promise.all([
    redis.sCard(`session:${id}:players`),
    getQuiz(session.quizId),
  ])
  return { ...session, playerCount, quiz }
}


export async function getSessionPlayers(id) {
  await getSession(id)
  const ids = await redis.sMembers(`session:${id}:players`)
  const players = await Promise.all(ids.map(async userId => {
    const user = await redis.hGetAll(`user:${userId}`)
    const teamId = await redis.hGet(`session:${id}:teams`, userId)
    return { ...user, teamId: teamId || '' }
  }))
  return players.filter(user => user.id).map(({ passwordHash, ...user }) => user)
}

export async function listSessions() {
  const ids = await redis.sMembers('sessions')
  return Promise.all(ids.map(id => getSession(id)))
}

async function ensureQuizPlayable(quiz) {
  const questionIds = Array.isArray(quiz?.questionIds) ? quiz.questionIds.filter(Boolean) : []
  if (!questionIds.length) throw new HttpError(400, 'Bộ đề chưa có câu hỏi. Hãy thêm câu hỏi trước khi mở phòng thi.')
  const checks = await Promise.all(questionIds.map(questionId => redis.exists(`question:${questionId}`)))
  const missing = questionIds.filter((_questionId, index) => !checks[index])
  if (missing.length) {
    throw new HttpError(400, `Bộ đề có ${missing.length} câu hỏi không còn tồn tại. Hãy cập nhật lại bộ đề.`)
  }
  return questionIds
}

export async function createSession(input, createdBy, options = {}) {
  requireFields(input, ['quizId', 'name'])
  const quiz = await getQuiz(input.quizId)
  await ensureQuizPlayable(quiz)
  const id = options.id || await nextId('session')
  const roomCode = input.roomCode || createRoomCode(id)
  if (await redis.exists(`index:room-code:${roomCode}`)) throw new HttpError(409, 'Mã phòng đã tồn tại')

  const session = {
    id,
    quizId: String(input.quizId),
    roomCode,
    name: String(input.name).trim(),
    status: input.status || 'WAITING',
    currentQuestion: String(input.currentQuestion || 0),
    maxPlayers: String(input.maxPlayers || 100),
    createdBy,
    createdAt: input.createdAt || new Date().toISOString(),
    startedAt: input.startedAt || '',
    endedAt: input.endedAt || '',
    questionStartedAt: input.questionStartedAt || '',
    mode: input.mode || 'CLASSIC',
    timerEnabled: String(input.timerEnabled ?? '1'),
    shuffleQuestions: String(input.shuffleQuestions ?? '0'),
    showLeaderboard: String(input.showLeaderboard ?? '1'),
    reactionsEnabled: String(input.reactionsEnabled ?? '1'),
    seriousMode: String(input.seriousMode ?? '0'),
  }
  await redis.multi()
    .hSet(`session:${id}`, session)
    .sAdd('sessions', id)
    .set(`index:room-code:${roomCode}`, id, { EX: Number(process.env.JOIN_CODE_TTL_SECONDS || 86_400) })
    .exec()
  const created = await getSession(id)
  if (!options.silent) {
    await createGlobalNotification({
      type: 'session_opened',
      title: `Bộ đề ${quiz.title} đã mở`,
      message: `Phòng ${roomCode} · ${created.name}`,
      sessionId: id,
      roomCode,
      metadata: { quizId: quiz.id, quizTitle: quiz.title },
    }, { excludeUserId: createdBy })
  }
  return created
}

export async function updateSession(id, input) {
  await getSession(id)
  const allowed = ['name', 'status', 'maxPlayers', 'currentQuestion', 'startedAt', 'endedAt', 'questionStartedAt', 'mode', 'timerEnabled', 'shuffleQuestions', 'showLeaderboard', 'reactionsEnabled', 'seriousMode']
  const updates = Object.fromEntries(allowed.filter(key => input[key] !== undefined).map(key => [key, String(input[key])]))
  if (Object.keys(updates).length) await redis.hSet(`session:${id}`, updates)
  return getSession(id)
}

export async function deleteSession(id) {
  const session = await getSession(id)
  await redis.multi()
    .del(`session:${id}`)
    .del(`session:${id}:players`)
    .del(`session:${id}:answers`)
    .del(`session:${id}:teams`)
    .del(teamLeaderboardKey(id))
    .del(`session:${id}:finished-players`)
    .del(`completion:session:${id}`)
    .del(`leaderboard:final:session:${id}`)
    .del(`feedback:session:${id}`)
    .del(`feedback:session:${id}:counts`)
    .del(leaderboardKey(id))
    .del(`leaderboard:version:${id}`)
    .sRem('sessions', id)
    .del(`index:room-code:${session.roomCode}`)
    .exec()
  for (const pattern of [`session:${id}:progress:*`, `session:${id}:stats:*`, `answer-lock:${id}:*`, `presence:${id}:*`]) {
    const keys = []
    for await (const key of redis.scanIterator({ MATCH: pattern, COUNT: 100 })) keys.push(key)
    if (keys.length) await redis.del(keys)
  }
  return { id }
}

export async function findSessionByCode(roomCode) {
  const id = await redis.get(`index:room-code:${String(roomCode).trim().toUpperCase()}`)
  if (!id) throw new HttpError(404, 'Mã phòng không tồn tại')
  return getSession(id)
}

export async function joinSession(id, userId) {
  const session = await getSession(id)
  if (session.status === 'FINISHED') throw new HttpError(409, 'Phòng đã kết thúc')
  if (Number(session.playerCount) >= Number(session.maxPlayers)) throw new HttpError(409, 'Phòng đã đầy')
  const added = await redis.sAdd(`session:${id}:players`, userId)
  await addPlayer(id, userId)
  if ((session.mode || 'CLASSIC') === 'TEAM') {
    let teamId = await redis.hGet(`session:${id}:teams`, userId)
    if (!teamId) {
      const position = Number(session.playerCount || 0) + Number(added || 0)
      teamId = position % 2 === 0 ? 'ĐỘI_XANH' : 'ĐỘI_TÍM'
      await redis.hSet(`session:${id}:teams`, userId, teamId)
    }
    await redis.zAdd(teamLeaderboardKey(id), [{ score: 0, value: teamId }], { NX: true })
  }
  await publisher.publish(`channel:session:${id}`, JSON.stringify({ event: 'player:joined', sessionId: id, userId }))
  return getSession(id)
}

async function publishQuestion(id, event) {
  const session = await getSession(id)
  const questionIds = session.quiz.questionIds
  const questionId = questionIds[Number(session.currentQuestion)] || null
  await publisher.publish(`channel:session:${id}`, JSON.stringify({ event, sessionId: id, questionId, currentQuestion: Number(session.currentQuestion) }))
}

async function deleteByPattern(pattern) {
  const keys = []
  for await (const key of redis.scanIterator({ MATCH: pattern, COUNT: 100 })) keys.push(key)
  if (keys.length) await redis.del(keys)
}

export async function startSession(id) {
  const sessionBeforeStart = await getSession(id)
  await ensureQuizPlayable(sessionBeforeStart.quiz)
  await Promise.all([
    deleteByPattern(`session:${id}:progress:*`),
    deleteByPattern(`session:${id}:stats:*`),
    deleteByPattern(`answer-lock:${id}:*`),
  ])
  await redis.del([
    `session:${id}:answers`,
    `session:${id}:finished-players`,
    `completion:session:${id}`,
    `leaderboard:final:session:${id}`,
    `feedback:session:${id}`,
    `feedback:session:${id}:counts`,
    leaderboardKey(id),
    `leaderboard:version:${id}`,
    teamLeaderboardKey(id),
  ])
  const players = await redis.sMembers(`session:${id}:players`)
  if (players.length) {
    const transaction = redis.multi()
    for (const userId of players) transaction.zAdd(leaderboardKey(id), [{ score: 0, value: userId }])
    await transaction.exec()
    await redis.set(`leaderboard:version:${id}`, '1')
    if ((await getSession(id)).mode === 'TEAM') {
      const teamTransaction = redis.multi()
      for (const userId of players) {
        let teamId = await redis.hGet(`session:${id}:teams`, userId)
        if (!teamId) {
          teamId = players.indexOf(userId) % 2 === 0 ? 'ĐỘI_TÍM' : 'ĐỘI_XANH'
          teamTransaction.hSet(`session:${id}:teams`, userId, teamId)
        }
        teamTransaction.zAdd(teamLeaderboardKey(id), [{ score: 0, value: teamId }], { NX: true })
      }
      await teamTransaction.exec()
    }
  }
  const now = new Date().toISOString()
  await updateSession(id, { status: 'PLAYING', currentQuestion: 0, startedAt: now, endedAt: '', questionStartedAt: now })
  await publishQuestion(id, 'session:started')
  const started = await getSession(id)
  await createGlobalNotification({
    type: 'session_started',
    title: `Bộ đề ${started.quiz.title} đã bắt đầu`,
    message: `Phòng ${started.roomCode} · ${started.name}`,
    sessionId: id,
    roomCode: started.roomCode,
  }, { excludeUserId: started.createdBy })
  return started
}

export async function nextSessionQuestion(id) {
  const session = await getSession(id)
  if (session.status !== 'PLAYING') throw new HttpError(409, 'Phòng chưa ở trạng thái đang thi')
  if ((session.mode || 'CLASSIC') !== 'INSTRUCTOR_PACED') throw new HttpError(409, 'Phòng này không dùng chế độ quản trị viên chuyển câu')
  const nextIndex = Number(session.currentQuestion || 0) + 1
  if (nextIndex >= session.quiz.questionIds.length) return finishSession(id)
  const now = new Date().toISOString()
  await updateSession(id, { currentQuestion: nextIndex, questionStartedAt: now })
  await publishQuestion(id, 'question:shown')
  return getSession(id)
}

export async function finishSession(id) {
  const now = new Date().toISOString()
  await updateSession(id, { status: 'FINISHED', endedAt: now })
  const leaderboard = await getLeaderboardPayload(id)
  await publisher.publish(`channel:session:${id}`, JSON.stringify({ event: 'session:finished', sessionId: id, leaderboard }))
  return getSession(id)
}
