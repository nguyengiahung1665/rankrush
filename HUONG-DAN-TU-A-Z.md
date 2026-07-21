# HƯỚNG DẪN TỪ A ĐẾN Z
## QuizRank – Trò chơi trắc nghiệm và bảng xếp hạng thời gian thực bằng Redis

## 1. Mục tiêu của dự án

Dự án tích hợp giao diện QuizRank với:

- Frontend: React + TypeScript + Vite + Tailwind CSS.
- Backend: Node.js + Express.
- Dữ liệu chính: Redis.
- Cập nhật thời gian thực: Socket.IO + Redis Pub/Sub.
- Leaderboard: Redis Sorted Set (ZSET).
- Chống trả lời trùng: Redis `SET NX EX` kết hợp Lua Script.
- Kiểm thử tải: k6.
- Quan sát dữ liệu: Redis Insight.

Điểm và thứ hạng không được sắp xếp bằng `.sort()` hoặc SQL. Backend gọi trực tiếp:

```text
ZADD
ZINCRBY
ZREVRANGE
ZRANK
ZCARD
ZSCORE
ZREM
```

## 2. Kiến trúc tổng thể

```mermaid
flowchart LR
    P[Trình duyệt người chơi] -->|REST API| B[Node.js + Express]
    A[Trình duyệt quản trị] -->|REST API| B
    P <-->|Socket.IO| S[Socket.IO Server]
    A <-->|Socket.IO| S
    B --> R[(Redis)]
    S --> R
    R -->|Pub/Sub| S
```

Luồng trả lời:

```text
Người chơi chọn đáp án
→ POST /api/game/:sessionId/answers
→ Backend đọc đáp án đúng trong Redis
→ Backend tính điểm cơ bản và điểm tốc độ
→ Lua Script khóa câu trả lời trùng
→ ZINCRBY cập nhật điểm trong ZSET
→ ZREVRANGE lấy Top 10
→ ZRANK + ZCARD tính hạng hiện tại
→ Redis Pub/Sub phát dữ liệu
→ Socket.IO cập nhật mọi trình duyệt
```

## 3. Cấu trúc thư mục

```text
QuizRank-Redis-FullStack/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── scripts/
│   │   └── server.js
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/integrated/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── tests/
│   ├── api-smoke.js
│   ├── manual/test-cases.csv
│   └── performance/leaderboard.k6.js
├── docker-compose.yml
└── HUONG-DAN-TU-A-Z.md
```

---

# PHẦN I – CHẠY NHANH BẰNG DOCKER

Đây là cách dễ nhất và ít lỗi nhất.

## 4. Cài phần mềm

Cài:

1. Docker Desktop.
2. Visual Studio Code.
3. Git nếu muốn đẩy dự án lên GitHub.

Mở Docker Desktop và chờ trạng thái Docker Engine hoạt động.

Kiểm tra trong CMD:

```cmd
docker --version
docker compose version
```

## 5. Mở đúng thư mục dự án

Ví dụ giải nén vào:

```text
F:\QuizRank-Redis-FullStack
```

Mở CMD:

```cmd
cd /d F:\QuizRank-Redis-FullStack
dir
```

Phải thấy:

```text
backend
frontend
tests
docker-compose.yml
```

## 6. Khởi động toàn bộ hệ thống

```cmd
docker compose up -d --build
```

Kiểm tra container:

```cmd
docker compose ps
```

Cần có bốn dịch vụ:

```text
quizrank-redis
quizrank-redisinsight
quizrank-backend
quizrank-frontend
```

## 7. Tạo dữ liệu mẫu

```cmd
docker compose exec backend npm run seed
```

Kết quả mong đợi:

```text
Seed hoàn tất: 61 người dùng, 20 câu hỏi, 5 bộ đề, 5 phòng, 60 người trong leaderboard.
Admin: admin / Admin@123
Player: player01 / Player@123
```

Lưu ý: lệnh seed dùng `FLUSHDB`, vì vậy dữ liệu Redis cũ của dự án sẽ bị xóa.

## 8. Mở hệ thống

- Frontend: `http://localhost:8080`
- Backend health: `http://localhost:5000/api/health`
- Redis Insight: `http://localhost:5540`

Tài khoản:

```text
Quản trị viên
Username: admin
Password: Admin@123

Người chơi
Username: player01
Password: Player@123
```

## 9. Kết nối Redis Insight

Trong Redis Insight chọn **Add Redis database**.

Nếu Redis Insight chạy cùng Docker Compose:

```text
Host: redis
Port: 6379
Username: để trống
Password: để trống
```

Các key quan trọng:

```text
users
questions
quizzes
sessions
user:U001
question:Q001
quiz:QUIZ001
quiz:QUIZ001:questions
session:S001
session:S001:players
leaderboard:session:S001
leaderboard:global
```

## 10. Dừng hệ thống

Dừng nhưng giữ dữ liệu:

```cmd
docker compose down
```

Dừng và xóa dữ liệu Redis:

```cmd
docker compose down -v
```

---

# PHẦN II – CHẠY LOCAL ĐỂ SỬA CODE DỄ DÀNG

Cách này phù hợp khi sửa giao diện và backend trong VS Code. Redis vẫn chạy bằng Docker.

## 11. Khởi động Redis và Redis Insight

Tại thư mục gốc:

```cmd
cd /d F:\QuizRank-Redis-FullStack
docker compose up -d redis redisinsight
```

Kiểm tra Redis:

```cmd
docker exec -it quizrank-redis redis-cli ping
```

Kết quả:

```text
PONG
```

## 12. Chạy backend

Mở Terminal 1 trong VS Code:

```cmd
cd /d F:\QuizRank-Redis-FullStack\backend
copy .env.example .env
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm install
npm run seed
npm run dev
```

Backend chạy tại:

```text
http://localhost:5000
```

Kiểm tra:

```cmd
curl http://localhost:5000/api/health
```

Phản hồi cần có:

```json
{
  "success": true,
  "data": {
    "api": "OK",
    "redis": "PONG"
  }
}
```

## 13. Chạy frontend

Mở Terminal 2:

```cmd
cd /d F:\QuizRank-Redis-FullStack\frontend
copy .env.example .env
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm install
npm run dev
```

Mở:

```text
http://localhost:5173
```

Khi sửa file rồi nhấn `Ctrl + S`, Vite tự cập nhật giao diện.

## 14. Kiểm tra build frontend

```cmd
cd /d F:\QuizRank-Redis-FullStack\frontend
npm run build
```

Nếu thành công sẽ hiện:

```text
✓ built
```

---

# PHẦN III – CÁCH SỬA VÀ TÍCH HỢP GIAO DIỆN

## 15. Các file frontend chính

```text
frontend/src/App.tsx
```

Quản lý:

- Người dùng đang đăng nhập.
- Màn hình hiện tại.
- Phòng đang chọn.
- Đăng xuất.

Các màn hình đã nối API thật:

```text
frontend/src/pages/integrated/IntegratedLogin.tsx
frontend/src/pages/integrated/IntegratedHome.tsx
frontend/src/pages/integrated/IntegratedRooms.tsx
frontend/src/pages/integrated/IntegratedWaitingRoom.tsx
frontend/src/pages/integrated/IntegratedQuizGame.tsx
frontend/src/pages/integrated/IntegratedLeaderboard.tsx
frontend/src/pages/integrated/IntegratedResult.tsx
frontend/src/pages/integrated/IntegratedAdmin.tsx
frontend/src/pages/integrated/IntegratedHistory.tsx
frontend/src/pages/integrated/IntegratedProfile.tsx
frontend/src/pages/integrated/IntegratedChangePassword.tsx
```

Lớp gọi API:

```text
frontend/src/services/api.ts
```

Lớp Socket.IO:

```text
frontend/src/services/socket.ts
```

Kiểu dữ liệu TypeScript:

```text
frontend/src/types/api.ts
```

## 16. Cách gọi API trong giao diện

Ví dụ lấy phòng:

```ts
const sessions = await get<GameSession[]>('/sessions')
```

Tham gia phòng:

```ts
await post(`/sessions/${session.id}/join`)
```

Gửi đáp án:

```ts
await post(`/game/${sessionId}/answers`, {
  selectedOption: 'B',
})
```

Lắng nghe leaderboard:

```ts
const socket = getSocket()
socket?.emit('session:join', { sessionId })
socket?.on('leaderboard:updated', setLeaderboard)
```

## 17. Biến môi trường frontend

File:

```text
frontend/.env
```

Nội dung:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Sau khi sửa `.env`, phải dừng và chạy lại `npm run dev`.

---

# PHẦN IV – BACKEND VÀ REDIS

## 18. Quy ước Redis Key

| Redis key | Kiểu | Chức năng |
|---|---|---|
| `user:{userId}` | HASH | Người dùng |
| `users` | SET | Danh sách mã người dùng |
| `question:{questionId}` | HASH | Câu hỏi |
| `questions` | SET | Danh sách mã câu hỏi |
| `quiz:{quizId}` | HASH | Bộ đề |
| `quiz:{quizId}:questions` | LIST | Câu hỏi theo thứ tự |
| `session:{sessionId}` | HASH | Phòng chơi |
| `session:{sessionId}:players` | SET | Thành viên phòng |
| `session:{sessionId}:answers` | HASH | Câu trả lời |
| `leaderboard:session:{sessionId}` | ZSET | Leaderboard phòng |
| `leaderboard:global` | ZSET | Leaderboard tổng |
| `answer-lock:{sessionId}:{questionId}:{userId}` | STRING + TTL | Chống trả lời lặp |

## 19. Nơi chứa câu lệnh bắt buộc

File:

```text
backend/src/services/leaderboard.service.js
```

Các lệnh:

```js
ZADD leaderboard:session:S001 NX 0 U002
ZSCORE leaderboard:session:S001 U002
ZRANK leaderboard:session:S001 U002
ZREVRANGE leaderboard:session:S001 0 9 WITHSCORES
```

Công thức hạng giảm dần theo yêu cầu dùng `ZRANK`:

```text
Hạng = ZCARD - ZRANK
```

Vì `ZRANK` trả index từ 0 theo chiều điểm thấp đến cao.

## 20. Lua Script chống cộng điểm hai lần

File:

```text
backend/src/scripts/update-score.lua
```

Script thực hiện nguyên tử:

1. Kiểm tra khóa trả lời bằng `SET ... NX EX`.
2. Lưu nội dung câu trả lời bằng `HSET`.
3. Cộng điểm phòng bằng `ZINCRBY`.
4. Cộng điểm toàn hệ thống bằng `ZINCRBY`.
5. Cập nhật số câu đúng và số câu đã trả lời.
6. Trả điểm mới về backend.

## 21. Công thức tính điểm

```text
Điểm nhận = điểm cơ bản + điểm tốc độ
```

Trong đó:

```text
Đúng: 100 điểm cơ bản
Sai: 0 điểm
Điểm tốc độ = số giây còn lại × 5
Điểm tốc độ tối đa = 50
```

Ví dụ còn 6 giây:

```text
100 + 6 × 5 = 130 điểm
```

Điểm được tính ở backend. Frontend không được tự gửi số điểm để tránh gian lận.

## 22. API chính

### Xác thực

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PUT  /api/auth/me
PUT  /api/auth/password
```

### CRUD quản trị

```text
GET/POST       /api/users
GET/PUT/DELETE /api/users/:userId

GET/POST       /api/questions
GET/PUT/DELETE /api/questions/:questionId

GET/POST       /api/quizzes
GET/PUT/DELETE /api/quizzes/:quizId

GET/POST       /api/sessions
GET/PUT/DELETE /api/sessions/:sessionId
```

### Trò chơi

```text
POST /api/sessions/:sessionId/join
POST /api/sessions/:sessionId/start
POST /api/sessions/:sessionId/next
POST /api/sessions/:sessionId/finish
GET  /api/game/:sessionId/current-question
POST /api/game/:sessionId/answers
GET  /api/game/:sessionId/result
```

### Leaderboard

```text
GET    /api/leaderboards/:sessionId
GET    /api/leaderboards/:sessionId/top10
GET    /api/leaderboards/:sessionId/players/:userId/rank
GET    /api/leaderboards/:sessionId/players/:userId/score
DELETE /api/leaderboards/:sessionId
```

## 23. Socket.IO events

Frontend gửi:

```text
session:join
leaderboard:request
session:leave
```

Backend phát:

```text
player:joined
session:started
question:changed
answer:result
leaderboard:updated
session:finished
```

---

# PHẦN V – CÁCH DEMO HOÀN CHỈNH

## 24. Chuẩn bị trước khi demo

Chạy:

```cmd
docker compose up -d --build
docker compose exec backend npm run seed
```

Mở:

1. Redis Insight.
2. Chrome thường – đăng nhập `admin`.
3. Chrome ẩn danh – đăng nhập `player01`.
4. Edge hoặc Chrome profile khác – đăng nhập `player02`.
5. CMD tại thư mục dự án.

## 25. Kịch bản trình bày

### Bước 1 – Kiến trúc

Giới thiệu:

```text
React → Express/Socket.IO → Redis
```

Nêu rõ Redis là dữ liệu chính, không phải cache phụ.

### Bước 2 – Demo CRUD

Đăng nhập admin:

1. Mở **Câu hỏi**.
2. Thêm một câu hỏi.
3. Quan sát `question:{id}` trong Redis Insight.
4. Sửa câu hỏi.
5. Xóa câu hỏi.
6. Thực hiện tương tự với bộ đề hoặc phòng chơi.

### Bước 3 – Dữ liệu mẫu

Trong Redis Insight mở:

```text
users
questions
quizzes
sessions
leaderboard:session:S001
```

Chứng minh có 60 người trong ZSET.

### Bước 4 – Hai người chơi tham gia

Admin tạo hoặc chọn phòng `S001`.

Người chơi A và B nhập mã phòng.

Trong redis-cli:

```cmd
docker exec -it quizrank-redis redis-cli ZREVRANGE leaderboard:session:S001 0 -1 WITHSCORES
```

### Bước 5 – Bắt đầu phòng

Admin bấm **Bắt đầu**.

Hai trình duyệt người chơi phải tự chuyển sang màn hình câu hỏi.

### Bước 6 – Cập nhật điểm bằng ZINCRBY

Người chơi trả lời đúng.

Kiểm tra:

```cmd
docker exec -it quizrank-redis redis-cli ZSCORE leaderboard:session:S001 U002
```

### Bước 7 – Thứ hạng thay đổi trực tiếp

Cho người chơi B trả lời đúng nhanh hơn A.

Quan sát:

- Điểm thay đổi.
- Row leaderboard di chuyển.
- Trình duyệt khác cập nhật không tải lại trang.

### Bước 8 – Top 10

```cmd
docker exec -it quizrank-redis redis-cli ZREVRANGE leaderboard:session:S001 0 9 WITHSCORES
```

Đối chiếu với giao diện.

### Bước 9 – Hạng cá nhân bằng ZRANK

```cmd
docker exec -it quizrank-redis redis-cli ZRANK leaderboard:session:S001 U002
docker exec -it quizrank-redis redis-cli ZCARD leaderboard:session:S001
```

Tính:

```text
Hạng = ZCARD - ZRANK
```

### Bước 10 – Chứng minh không tự sắp xếp

Mở:

```text
backend/src/services/leaderboard.service.js
```

Cho giảng viên thấy:

```text
ZADD
ZINCRBY
ZREVRANGE
ZRANK
```

Tìm toàn backend:

```cmd
findstr /s /i /n ".sort( ORDER BY" backend\src\*.*
```

Không được có logic sắp xếp leaderboard bằng ngôn ngữ hoặc SQL.

---

# PHẦN VI – KIỂM THỬ

## 26. Smoke test API

Sau khi backend và seed đã chạy:

```cmd
cd /d F:\QuizRank-Redis-FullStack
node tests\api-smoke.js
```

Kiểm thử:

- Health API.
- Đăng nhập.
- Lấy phòng.
- Tham gia phòng.
- Lấy câu hỏi.
- Lấy Top 10.

## 27. Test case thủ công

File:

```text
tests/manual/test-cases.csv
```

Có các trường hợp:

- CRUD.
- Thêm người chơi vào ZSET.
- Trả lời đúng và sai.
- Chống gửi hai lần.
- Top 10.
- Hạng cá nhân.
- Socket.IO nhiều trình duyệt.
- Tải lại trang.
- Cập nhật đồng thời.

## 28. Kiểm thử k6

Cài k6 trên Windows, sau đó chạy tại thư mục gốc:

```cmd
k6 run -e BASE_URL=http://localhost:5000 -e USERNAME=admin -e PASSWORD=Admin@123 tests\performance\leaderboard.k6.js
```

Script dùng:

- 100 virtual users.
- Gửi nhiều `ZINCRBY` đồng thời.
- Lấy Top 10 liên tục.
- Kiểm tra request lỗi dưới 1%.
- Kiểm tra p95 dưới 500 ms.

Kết quả JSON được ghi vào:

```text
tests/results/performance-summary.json
```

Không tự đặt số liệu trong báo cáo. Chạy thật rồi lấy số liệu.

---

# PHẦN VII – ĐỐI CHIẾU THANG ĐIỂM

| Tiêu chí | Nội dung trong dự án |
|---|---|
| Báo cáo và thiết kế CSDL | Redis Key Schema, kiến trúc, luồng dữ liệu |
| CRUD 2.5 điểm | User, Question, Quiz, Session trên giao diện Admin và API |
| Nâng cao 2.5 điểm | ZADD, ZINCRBY, ZREVRANGE, ZRANK, Lua, Pub/Sub |
| Dữ liệu mẫu | 61 users, 20 questions, 5 quizzes, 5 sessions |
| Demo trực quan | Nhiều trình duyệt, điểm/hạng đổi không reload |
| Hiệu năng | k6 100 VUs, cập nhật điểm và Top 10 |

---

# PHẦN VIII – LỖI THƯỜNG GẶP

## 29. `Could not read package.json`

Bạn đang đứng sai thư mục.

Tìm file:

```cmd
dir /s /b package.json
```

Chuyển vào đúng thư mục chứa `package.json` rồi mới chạy `npm install`.

## 30. `'vite' is not recognized`

```cmd
cd /d F:\QuizRank-Redis-FullStack\frontend
rmdir /s /q node_modules
npm install
npm run dev
```

## 31. npm tải từ registry nội bộ và bị timeout

```cmd
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm cache clean --force
npm install --registry=https://registry.npmjs.org/
```

## 32. Backend báo `ECONNREFUSED 127.0.0.1:6379`

Redis chưa chạy:

```cmd
docker compose up -d redis
```

Kiểm tra:

```cmd
docker exec -it quizrank-redis redis-cli ping
```

## 33. Giao diện báo không kết nối backend

Kiểm tra:

```text
http://localhost:5000/api/health
```

Kiểm tra file frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 34. Socket.IO không cập nhật

1. Backend phải chạy cổng 5000.
2. Đăng nhập để có JWT.
3. Mở Developer Tools → Network → WS.
4. Kiểm tra file HTML tải được:

```text
http://localhost:5000/socket.io/socket.io.js
```

5. Kiểm tra Redis Pub/Sub và hai trình duyệt cùng tham gia đúng `sessionId`.

## 35. Seed báo dữ liệu trống hoặc tài khoản không đăng nhập được

Chạy lại:

```cmd
docker compose exec backend npm run seed
```

Hoặc local:

```cmd
cd backend
npm run seed
```

## 36. Cổng đã được sử dụng

Xem tiến trình:

```cmd
netstat -ano | findstr :5000
netstat -ano | findstr :5173
netstat -ano | findstr :6379
```

Dừng theo PID:

```cmd
taskkill /PID <PID> /F
```

---

# PHẦN IX – THỨ TỰ LÀM BÀI ĐỀ XUẤT

1. Chạy Docker và seed dữ liệu.
2. Kiểm tra Redis Insight.
3. Đăng nhập admin và thử CRUD.
4. Đăng nhập player và vào phòng đang chơi.
5. Kiểm tra điểm và Top 10.
6. Mở hai trình duyệt để kiểm tra realtime.
7. Chạy smoke test.
8. Chạy k6 và lưu kết quả.
9. Chụp ảnh Redis keys và giao diện.
10. Viết báo cáo theo kiến trúc, key schema, API, code Redis, kết quả test.
11. Tập demo theo kịch bản ở phần V.

