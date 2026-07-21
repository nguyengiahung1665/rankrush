# HƯỚNG DẪN NÂNG CẤP QUIZRANK V2

Phiên bản này bổ sung bốn nhóm chức năng:

1. Người chơi tự chuyển câu và có thời gian hoàn thành riêng.
2. Đăng ký xác nhận email, quên mật khẩu bằng mã OTP.
3. Admin import ngân hàng câu hỏi từ PDF, DOCX, XLSX, CSV, JSON và TXT.
4. Đánh giá mức độ hài lòng bằng 5 sticker sau khi hoàn thành.

---

## 1. Cách tính thời gian hoàn thành

Khi người chơi mở màn hình thi, frontend gọi:

```text
POST /api/game/:sessionId/start
```

Backend tạo Redis HASH:

```text
session:S002:progress:U002
```

Ví dụ:

```text
userId              U002
currentQuestion     0
startedAt           2026-07-14T10:00:00.000Z
questionStartedAt   2026-07-14T10:00:00.000Z
status              IN_PROGRESS
answered            0
correct             0
elapsedMs           0
```

Sau mỗi lần gửi đáp án:

- Redis Lua khóa câu trả lời trùng.
- `ZINCRBY` cộng điểm nếu đúng.
- `currentQuestion` của riêng người đó tăng thêm 1.
- Frontend hiện nút **Câu tiếp theo**.
- Không cần admin bấm chuyển câu.

Khi hoàn thành câu cuối:

```text
completionTimeMs = finishedAt - startedAt
```

Thời gian được lưu tại:

```text
session:S002:progress:U002       HASH
completion:session:S002          ZSET, score = elapsedMs
leaderboard:final:session:S002   ZSET dùng điểm + thời gian để đối chiếu đồng điểm
```

Timer không reset khi tải lại trang. Thời gian vẫn tiếp tục tính khi người chơi đóng tab, tránh việc tạm dừng để gian lận.

---

## 2. Cấu hình gửi email thật

Mở:

```text
backend/.env
```

Thêm:

```env
OTP_TTL_SECONDS=600
OTP_COOLDOWN_SECONDS=60
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="QuizRank <your-email@gmail.com>"
```

Nếu dùng Gmail, nên dùng App Password thay cho mật khẩu đăng nhập thông thường.

Nếu chưa cấu hình SMTP:

- Hệ thống vẫn tạo mã OTP.
- Mã được in trong Terminal backend với dòng `[QuizRank DEV OTP]`.
- Frontend cũng hiển thị mã thử nghiệm khi môi trường không phải production.

Sau khi sửa `.env`, dừng và chạy lại backend.

---

## 3. Luồng đăng ký và xác nhận email

### Đăng ký

```text
POST /api/auth/register
```

Dữ liệu:

```json
{
  "displayName": "Nguyễn Văn A",
  "username": "nguyenvana",
  "email": "a@gmail.com",
  "confirmEmail": "a@gmail.com",
  "password": "123456"
}
```

Tài khoản ban đầu:

```text
status = PENDING
emailVerified = 0
```

### Xác nhận email

```text
POST /api/auth/verify-email
```

```json
{
  "email": "a@gmail.com",
  "code": "123456"
}
```

Khi mã đúng:

```text
status = ACTIVE
emailVerified = 1
```

### Gửi lại mã

```text
POST /api/auth/resend-verification
```

### Quên mật khẩu

```text
POST /api/auth/forgot-password
```

Hệ thống gửi mã đến email đăng ký.

### Đặt lại mật khẩu

```text
POST /api/auth/reset-password
```

```json
{
  "email": "a@gmail.com",
  "code": "123456",
  "newPassword": "NewPass123"
}
```

---

## 4. Import ngân hàng câu hỏi

Vào:

```text
Admin → Câu hỏi → Import ngân hàng câu hỏi
```

Định dạng hỗ trợ:

```text
.pdf   PDF có lớp chữ
.docx  Microsoft Word
.xlsx  Microsoft Excel
.csv   CSV
.json  JSON
.txt   Văn bản
```

PDF scan chỉ có hình ảnh chưa thể đọc trực tiếp vì cần OCR. Nên chuyển sang PDF có chữ hoặc dùng CSV/XLSX.

### Mẫu PDF, DOCX hoặc TXT

```text
Câu 1: Redis Sorted Set sử dụng giá trị nào để xác định thứ tự?
A. Key
B. Score
C. Value
D. TTL
Đáp án: B
Độ khó: EASY
Chủ đề: Redis
Điểm: 100

Câu 2: Lệnh nào cộng điểm cho member trong ZSET?
A. HINCRBY
B. INCR
C. ZINCRBY
D. LPUSH
Đáp án: C
Độ khó: EASY
Chủ đề: Redis
Điểm: 100
```

### Cột CSV hoặc XLSX

```text
content
optionA
optionB
optionC
optionD
correctAnswer
difficulty
category
score
status
```

Có sẵn file mẫu:

```text
samples/cau-hoi-mau.txt
samples/cau-hoi-mau.csv
```

API:

```text
POST /api/questions/import
Content-Type: multipart/form-data
Field name: file
```

Giới hạn mặc định 10 MB và tối đa 500 câu mỗi lần.

---

## 5. Đánh giá bằng sticker

Sau khi hoàn thành câu cuối, trang kết quả hiển thị:

```text
😡 Giận dữ
😢 Buồn bã
😐 Vô cảm
🙂 Cười nhẹ
😄 Cười tươi
```

Người chơi có thể nhập thêm góp ý tối đa 500 ký tự.

API:

```text
POST /api/feedback/:sessionId
```

Dữ liệu Redis:

```text
feedback:session:S002          HASH, field = userId
feedback:session:S002:counts   HASH, field 1..5
```

Mỗi người chỉ có một đánh giá hiện tại. Khi đổi sticker, hệ thống giảm bộ đếm cũ và tăng bộ đếm mới.

---

## 6. Cập nhật dự án đang chạy local

Dừng backend và frontend bằng `Ctrl + C`.

Backend:

```cmd
cd /d F:\QuizRank-Redis-FullStack-V2\backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

Frontend, mở Terminal khác:

```cmd
cd /d F:\QuizRank-Redis-FullStack-V2\frontend
copy .env.example .env
npm install
npm run dev
```

Mở:

```text
http://localhost:5173
```

Lưu ý: chạy `npm run seed` sẽ xóa dữ liệu Redis cũ bằng `FLUSHDB`.

---

## 7. Chạy bằng Docker

Tại thư mục gốc:

```cmd
copy .env.example .env
```

Điền SMTP trong file `.env`, sau đó:

```cmd
docker compose down
docker compose up -d --build
docker compose exec backend npm run seed
```

Mở:

```text
Frontend:      http://localhost:8080
Backend:       http://localhost:5000/api/health
Redis Insight: http://localhost:5540
```

---

## 8. Trình tự demo chức năng mới

1. Admin đăng nhập và mở phòng ở trạng thái WAITING.
2. Hai người chơi cùng tham gia.
3. Admin bấm **Bắt đầu / làm lại** một lần.
4. Player A trả lời nhanh, tự nhấn **Câu tiếp theo**.
5. Player B trả lời chậm hơn và vẫn ở câu khác.
6. Mở Redis Insight xem hai HASH progress khác nhau.
7. Hoàn thành câu cuối và đối chiếu `completionTimeMs`.
8. Chọn sticker đánh giá trên trang kết quả.
9. Admin import `samples/cau-hoi-mau.csv`.
10. Đăng ký tài khoản mới, xác nhận OTP và thử quên mật khẩu.

## 9. Xem thời gian và đánh giá trong trang quản trị

Vào:

```text
Admin → Bảng xếp hạng
```

Trang này hiển thị ba khu vực:

1. Top 10 điểm trực tiếp từ `leaderboard:session:{sessionId}`.
2. Danh sách người đã hoàn thành, gồm điểm và tổng thời gian.
3. Thống kê 5 mức độ hài lòng.

API kết quả hoàn thành:

```text
GET /api/leaderboards/:sessionId/final
```

Kết quả hoàn thành được duy trì bằng Redis ZSET. Tổng điểm là tiêu chí chính; khi bằng điểm, người hoàn thành nhanh hơn đứng trước. Backend không dùng `.sort()` để xếp hạng.

API tổng hợp đánh giá:

```text
GET /api/feedback/:sessionId/summary
```

Chỉ tài khoản ADMIN được xem thống kê đánh giá.

## 10. Lưu ý khi cập nhật từ phiên bản cũ

Phiên bản V2 thêm thư viện backend mới, do đó bắt buộc chạy lại:

```cmd
cd backend
npm install
```

Không sao chép `node_modules` từ dự án cũ hoặc từ máy khác. Có thể giữ lại file cấu hình SMTP cũ bằng cách sao lưu `backend/.env` trước khi thay thư mục.

Khi chạy local để sửa code, chỉ giữ Redis và Redis Insight trong Docker:

```cmd
docker compose stop backend frontend
docker compose up -d redis redisinsight
```

Sau đó chạy backend và frontend bằng hai Terminal riêng.
