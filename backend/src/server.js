import 'dotenv/config'
import http from 'node:http'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { Server } from 'socket.io'
import { connectRedis, redis } from './config/redis.js'
import { errorHandler, notFound } from './middleware/error.js'
import authRoutes from './routes/auth.routes.js'
import aiRoutes from './routes/ai.routes.js'
import auditRoutes from './routes/audit.routes.js'
import gameRoutes from './routes/game.routes.js'
import feedbackRoutes from './routes/feedback.routes.js'
import historyRoutes from './routes/history.routes.js'
import leaderboardRoutes from './routes/leaderboard.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import reportRoutes from './routes/report.routes.js'
import performanceRoutes from './routes/performance.routes.js'
import questionRoutes from './routes/question.routes.js'
import quizRoutes from './routes/quiz.routes.js'
import redisRoutes from './routes/redis.routes.js'
import sessionRoutes from './routes/session.routes.js'
import userRoutes from './routes/user.routes.js'
import { configureSockets } from './sockets/game.socket.js'

const app = express()
const server = http.createServer(app)
const configuredOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173,http://localhost:8080')
  .split(',').map(item => item.trim()).filter(Boolean)
const privateNetworkOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?::\d+)?$/i
const allowOrigin = (origin, callback) => {
  if (!origin || configuredOrigins.includes('*') || configuredOrigins.includes(origin)) return callback(null, true)
  if (process.env.NODE_ENV !== 'production' && privateNetworkOrigin.test(origin)) return callback(null, true)
  return callback(new Error(`CORS không cho phép origin: ${origin}`))
}
const corsOptions = { origin: allowOrigin, credentials: true }

app.use(helmet())
app.use(cors(corsOptions))
app.use(express.json({ limit: '1mb' }))
app.get('/api/health', async (_req, res) => {
  res.json({ success: true, data: { api: 'OK', redis: await redis.ping(), time: new Date().toISOString() } })
})
app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/audit', auditRoutes)
app.use('/api/users', userRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/quizzes', quizRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/game', gameRoutes)
app.use('/api/feedback', feedbackRoutes)
app.use('/api/history', historyRoutes)
app.use('/api/leaderboards', leaderboardRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/redis', redisRoutes)
app.use('/api/performance', performanceRoutes)
app.use(notFound)
app.use(errorHandler)

const io = new Server(server, { cors: corsOptions })
const port = Number(process.env.PORT || 5000)

await connectRedis()
await configureSockets(io)
server.listen(port, () => console.log(`RankRush API: http://localhost:${port}`))
