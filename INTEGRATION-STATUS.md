# TRẠNG THÁI TÍCH HỢP

## Đã tích hợp

- Đăng ký, đăng nhập và JWT.
- Hồ sơ và đổi mật khẩu.
- CRUD người dùng.
- CRUD câu hỏi.
- CRUD bộ đề.
- CRUD phòng chơi.
- Tham gia phòng bằng danh sách hoặc mã phòng.
- Quản trị bắt đầu, chuyển câu và kết thúc phòng.
- Lấy câu hỏi hiện tại từ Redis.
- Chấm điểm tại backend.
- Chống trả lời cùng câu nhiều lần bằng Lua + SET NX EX.
- Leaderboard phòng và leaderboard toàn hệ thống bằng ZSET.
- Top 10 bằng ZREVRANGE.
- Hạng hiện tại bằng ZRANK + ZCARD.
- Điểm hiện tại bằng ZSCORE.
- Socket.IO và Redis Pub/Sub.
- Redis Data Explorer trong trang quản trị.
- Seed 61 users, 20 questions, 5 quizzes, 5 sessions.
- Smoke test API.
- Test case thủ công.
- Script k6 100 virtual users.
- Docker Compose cho Redis, Redis Insight, backend và frontend.

## Phần giao diện phụ vẫn mang tính minh họa

- Trang cài đặt giao diện.
- Notification dropdown.
- Huy hiệu và biểu đồ thành tích nâng cao.

Các phần này không ảnh hưởng đến bốn tiêu chí chấm điểm cốt lõi của đề tài.

## Kiểm tra đã thực hiện trong môi trường tạo dự án

- TypeScript `tsc --noEmit`: đạt.
- Frontend `npm run build`: đạt.
- Kiểm tra cú pháp toàn bộ backend bằng `node --check`: đạt.
- Không tìm thấy `.sort()` hoặc `ORDER BY` trong backend.
- Docker Compose đã được kiểm tra cú pháp YAML.

Backend chưa được khởi động với Redis thật trong môi trường tạo gói do môi trường này không có các package npm backend đã cài sẵn. Hãy chạy theo `HUONG-DAN-TU-A-Z.md` trên máy có Docker hoặc Internet để cài package và kiểm thử runtime.
