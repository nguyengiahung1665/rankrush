export interface User {
  id: string
  username: string
  displayName: string
  email: string
  role: 'ADMIN' | 'PLAYER'
  status: string
  emailVerified?: string
  avatar?: string
  teamId?: string
  createdAt: string
}

export interface Question {
  id: string
  content: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctAnswer?: string
  difficulty: string
  category: string
  score: string
  status: string
  sourceFile?: string
  importBatchId?: string
  sourceQuizId?: string
  sourceQuizTitle?: string
  answerSource?: string
  classificationSource?: string
  aiConfidence?: string
  aiExplanation?: string
  aiReviewRequired?: string
}

export interface Quiz {
  id: string
  title: string
  description: string
  category: string
  duration: string
  questionTimeSeconds: string
  questionCount: string
  status: string
  questionIds: string[]
  sourceFile?: string
  importBatchId?: string
}

export interface GameSession {
  id: string
  quizId: string
  roomCode: string
  name: string
  status: 'WAITING' | 'PLAYING' | 'FINISHED'
  mode?: 'CLASSIC' | 'INSTRUCTOR_PACED' | 'TEAM'
  timerEnabled?: string
  shuffleQuestions?: string
  showLeaderboard?: string
  reactionsEnabled?: string
  seriousMode?: string
  currentQuestion: string
  maxPlayers: string
  playerCount: number
  createdBy: string
  quiz: Quiz
}

export interface LeaderboardRow {
  rank: number
  userId: string
  displayName: string
  username: string
  avatar?: string
  score: number
  online?: boolean
}

export interface LeaderboardPayload {
  event: string
  sessionId: string
  top10: LeaderboardRow[]
  currentPlayer: { userId: string; score: number; rank: number | null } | null
  boardVersion?: number
  updatedAt: string
}

export interface CurrentQuestion {
  sessionId: string
  finished: boolean
  questionIndex: number
  totalQuestions: number
  attemptStartedAt: string
  questionStartedAt?: string
  elapsedMs?: number
  completionTimeMs?: number
  roomCode?: string
  sessionName?: string
  questionTimeSeconds?: number
  settings?: { mode: string; timerEnabled: boolean; showLeaderboard: boolean; reactionsEnabled: boolean; seriousMode: boolean }
  question?: Question
}

export interface Feedback {
  sessionId: string
  userId: string
  rating: number
  label: string
  comment: string
  createdAt: string
}

export interface AuthData {
  user: User
  token: string
}


export interface NotificationItem {
  id: string
  userId: string
  type: string
  title: string
  message: string
  sessionId: string
  roomCode: string
  metadataJson?: string
  metadata?: Record<string, unknown>
  createdAt: string
  read?: boolean
}

export interface NotificationPayload {
  unreadCount: number
  items: NotificationItem[]
}

export interface SessionReport {
  session: { id: string; name: string; roomCode: string; status: string; quiz: Quiz }
  summary: { playerCount: number; finishedCount: number; answerCount: number; feedbackCounts: Record<string, string> }
  leaderboard: Array<LeaderboardRow & { completionTimeMs?: number | null }>
  difficultQuestions: Array<{ questionId: string; content: string; category: string; answered: number; correct: number; accuracy: number; averageResponseMs: number }>
  generatedAt: string
}

export interface TeamLeaderboardRow { rank: number; teamId: string; teamName: string; score: number }
