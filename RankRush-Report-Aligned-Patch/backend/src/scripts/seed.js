import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { closeRedis, connectRedis, redis } from '../config/redis.js'
import { createQuestion } from '../services/question.service.js'
import { createQuiz } from '../services/quiz.service.js'
import { createSession } from '../services/session.service.js'

const playerNames = [
  'Anh Nguyen', 'Nam Kim', 'Thu Hang', 'Duc Minh', 'Lan Phuong', 'Bich Ngoc',
  'Van Anh', 'Hoang Long', 'Minh Tuan', 'Quoc Huy', 'Ngoc Tram', 'Gia Bao',
  'Thanh Ha', 'Tuan Kiet', 'Mai Linh', 'Phuong Thao', 'Huu Dat', 'Bao Chau',
  'Quang Minh', 'Thuy Duong',
]

const questionData = [
  ['Redis Sorted Set dùng thành phần nào để xác định thứ tự?', 'String', 'Score', 'List', 'Hash', 'B'],
  ['Lệnh nào cộng thêm điểm cho member trong ZSET?', 'ZADD', 'ZINCRBY', 'HINCRBY', 'INCR', 'B'],
  ['Lệnh nào lấy 10 người có điểm cao nhất theo yêu cầu đề tài?', 'ZRANGE', 'ZREVRANGE', 'LRANGE', 'SMEMBERS', 'B'],
  ['ZRANK trả thứ tự theo chiều nào?', 'Điểm thấp đến cao', 'Điểm cao đến thấp', 'Ngẫu nhiên', 'Theo ngày tạo', 'A'],
  ['Kiểu dữ liệu nào phù hợp lưu thông tin người dùng?', 'HASH', 'STREAM', 'BITMAP', 'HLL', 'A'],
  ['Lệnh nào thêm phần tử vào SET?', 'LPUSH', 'SADD', 'HSET', 'ZREM', 'B'],
  ['Pub/Sub của Redis phù hợp nhất với mục đích nào?', 'Lưu mật khẩu', 'Phát sự kiện thời gian thực', 'Sắp xếp SQL', 'Nén ảnh', 'B'],
  ['Lệnh nào lấy điểm hiện tại của một member?', 'GET', 'HGET', 'ZSCORE', 'SCARD', 'C'],
  ['Lệnh nào xóa member khỏi ZSET?', 'ZREM', 'SREM', 'LREM', 'DELUSER', 'A'],
  ['Redis chủ yếu lưu dữ liệu hoạt động ở đâu?', 'Bộ nhớ RAM', 'GPU', 'File Excel', 'Trình duyệt', 'A'],
  ['Chiến dịch Điện Biên Phủ kết thúc ngày nào?', '7/5/1954', '30/4/1975', '2/9/1945', '19/8/1945', 'A'],
  ['Ai đọc Tuyên ngôn Độc lập ngày 2/9/1945?', 'Võ Nguyên Giáp', 'Hồ Chí Minh', 'Trường Chinh', 'Phạm Văn Đồng', 'B'],
  ['Quốc khánh Việt Nam là ngày nào?', '1/5', '2/9', '20/11', '22/12', 'B'],
  ['Chiến dịch Hồ Chí Minh kết thúc vào năm nào?', '1954', '1968', '1975', '1986', 'C'],
  ['Thủ đô của Việt Nam là thành phố nào?', 'Huế', 'Đà Nẵng', 'Hà Nội', 'TP.HCM', 'C'],
  ['HTTP status thành công phổ biến là?', '200', '404', '500', '401', 'A'],
  ['React dùng khái niệm nào để lưu trạng thái component?', 'Route', 'State', 'Table', 'Socket', 'B'],
  ['Socket.IO hỗ trợ chức năng nào?', 'Giao tiếp thời gian thực', 'Thiết kế ảnh', 'Biên dịch C++', 'Quản lý file', 'A'],
  ['Docker Compose dùng để làm gì?', 'Điều phối nhiều container', 'Vẽ Use Case', 'Chấm điểm quiz', 'Tạo mật khẩu', 'A'],
  ['Redis Insight dùng để làm gì?', 'Quan sát và quản lý dữ liệu Redis', 'Thiết kế Figma', 'Viết báo cáo Word', 'Đo tốc độ mạng', 'A'],
]

async function seedUser(id, index, passwordHash) {
  const username = index === 0 ? 'admin' : `player${String(index).padStart(2, '0')}`
  const email = index === 0 ? 'admin@quizrank.local' : `${username}@quizrank.local`
  const displayName = index === 0 ? 'Quản trị viên' : `${playerNames[(index - 1) % playerNames.length]} ${Math.floor((index - 1) / playerNames.length) + 1}`
  const user = {
    id,
    username,
    displayName,
    email,
    passwordHash,
    role: index === 0 ? 'ADMIN' : 'PLAYER',
    status: 'ACTIVE',
    emailVerified: '1',
    avatar: '',
    createdAt: new Date(Date.now() - index * 86400000).toISOString(),
  }
  await redis.multi()
    .hSet(`user:${id}`, user)
    .sAdd('users', id)
    .set(`index:username:${username}`, id)
    .set(`index:email:${email}`, id)
    .exec()
}

async function main() {
  await connectRedis()
  await redis.flushDb()
  console.log('Đã xóa dữ liệu Redis cũ.')

  const adminHash = await bcrypt.hash('Admin@123', 10)
  const playerHash = await bcrypt.hash('Player@123', 10)
  await seedUser('U001', 0, adminHash)
  for (let index = 1; index <= 60; index += 1) {
    await seedUser(`U${String(index + 1).padStart(3, '0')}`, index, playerHash)
  }
  await redis.set('counter:user', '61')

  for (let index = 0; index < questionData.length; index += 1) {
    const [content, optionA, optionB, optionC, optionD, correctAnswer] = questionData[index]
    await createQuestion({
      content, optionA, optionB, optionC, optionD, correctAnswer,
      category: index < 10 ? 'Redis & NoSQL' : index < 15 ? 'Lịch sử Việt Nam' : 'Công nghệ',
      difficulty: index % 3 === 0 ? 'EASY' : index % 3 === 1 ? 'MEDIUM' : 'HARD',
      score: 100,
    }, { id: `Q${String(index + 1).padStart(3, '0')}` })
  }
  await redis.set('counter:question', String(questionData.length))

  const quizDefinitions = [
    ['QUIZ001', 'Kiến thức Redis cơ bản', 'Redis & NoSQL', Array.from({ length: 10 }, (_, i) => `Q${String(i + 1).padStart(3, '0')}`)],
    ['QUIZ002', 'Lịch sử Việt Nam', 'Lịch sử Việt Nam', Array.from({ length: 5 }, (_, i) => `Q${String(i + 11).padStart(3, '0')}`)],
    ['QUIZ003', 'Công nghệ Web', 'Công nghệ', Array.from({ length: 5 }, (_, i) => `Q${String(i + 16).padStart(3, '0')}`)],
    ['QUIZ004', 'NoSQL nâng cao', 'Redis & NoSQL', ['Q002', 'Q003', 'Q004', 'Q007', 'Q008', 'Q009', 'Q010']],
    ['QUIZ005', 'Tổng hợp kiến thức', 'Tổng hợp', ['Q001', 'Q005', 'Q011', 'Q012', 'Q015', 'Q016', 'Q018', 'Q019', 'Q020']],
  ]
  for (const [id, title, category, questionIds] of quizDefinitions) {
    await createQuiz({ title, category, description: `Bộ đề ${title}`, duration: 300, questionTimeSeconds: 20, questionIds }, { id, silent: true })
  }
  await redis.set('counter:quiz', '5')

  const now = new Date().toISOString()
  const sessions = [
    ['S001', 'QUIZ001', 'REDIS01', 'Phòng thi Redis số 1', 'WAITING'],
    ['S002', 'QUIZ002', 'HISTORY01', 'Thử thách Lịch sử Việt Nam', 'WAITING'],
    ['S003', 'QUIZ003', 'WEBDEV01', 'Đấu trường Công nghệ Web', 'WAITING'],
    ['S004', 'QUIZ004', 'NOSQL01', 'NoSQL nâng cao', 'WAITING'],
    ['S005', 'QUIZ005', 'MIXED01', 'Quiz tổng hợp cuối tuần', 'FINISHED'],
  ]
  for (const [id, quizId, roomCode, name, status] of sessions) {
    await createSession({
      quizId, roomCode, name, status, maxPlayers: 100,
      startedAt: status === 'PLAYING' ? now : '',
      endedAt: status === 'FINISHED' ? now : '',
      questionStartedAt: status === 'PLAYING' ? now : '',
    }, 'U001', { id, silent: true })
  }
  await redis.set('counter:session', '5')

  for (let index = 1; index <= 60; index += 1) {
    const userId = `U${String(index + 1).padStart(3, '0')}`
    const sessionScore = (index * 137) % 2001
    const globalScore = sessionScore + ((index * 89) % 1500)
    await redis.multi()
      .sAdd('session:S001:players', userId)
      .sAdd('session:S002:players', userId)
      .zAdd('leaderboard:session:S001', { score: sessionScore, value: userId })
      .zAdd('leaderboard:session:S002', { score: Math.floor(sessionScore * 0.7), value: userId })
      .zAdd('leaderboard:global', { score: globalScore, value: userId })
      .exec()
  }

  console.log('Seed hoàn tất: 61 người dùng, 20 câu hỏi, 5 bộ đề, 5 phòng, 60 người trong leaderboard.')
  console.log('Admin: admin / Admin@123')
  console.log('Player: player01 / Player@123')
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(closeRedis)
