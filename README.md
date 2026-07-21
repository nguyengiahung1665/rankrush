# RankRush — Redis Real-time Leaderboard

RankRush là hệ thống trắc nghiệm trực tuyến sử dụng Redis làm nguồn dữ liệu chính cho điểm số và bảng xếp hạng thời gian thực.

## Điểm nổi bật

- Leaderboard vận hành bằng Redis ZSET: `ZADD`, `ZINCRBY`, `ZREVRANGE`, `ZRANK`, `ZCARD`.
- Không dùng `ORDER BY` hoặc `.sort()` để xếp hạng trong backend.
- Người chơi có thể tự tiến độ hoặc chơi theo nhịp quản trị viên.
- Thông báo realtime lấy từ kết quả Redis: thay đổi hạng, kết quả cuối, phòng mới, phòng bắt đầu và bộ đề mới.
- Hỗ trợ chế độ đội với một ZSET đội riêng.
- Phòng chờ có mã phòng và QR tham gia.
- Tài khoản khách, xác nhận email OTP và quên mật khẩu qua SMTP.
- Câu hỏi và bộ đề được quản lý trên cùng một màn hình; import PDF/DOCX/XLSX/CSV/JSON/TXT và có thể tạo bộ đề ngay.
- Báo cáo sau phiên: điểm, hạng, thời gian hoàn thành, câu khó và xuất CSV.
- Presence/reconnect, boardVersion, rate limit và Redis Stream audit.
- Theme sáng/tối, responsive desktop/tablet/mobile.

## Chạy khi phát triển trong VS Code

### 1. Redis

```cmd
cd /d F:\RankRush-Redis-FullStack-Report-Aligned
docker compose up -d redis redisinsight
```

### 2. Backend

```cmd
cd /d F:\RankRush-Redis-FullStack-Report-Aligned\backend
copy .env.example .env
npm install
npm run dev
```

### 3. Frontend

```cmd
cd /d F:\RankRush-Redis-FullStack-Report-Aligned\frontend
copy .env.example .env
npm install
npm run dev
```

Mở:

- Frontend: `http://localhost:5173`
- API health: `http://localhost:5000/api/health`
- Redis Insight: `http://localhost:5540`

Chỉ chạy `npm run seed` khi muốn tạo lại dữ liệu mẫu. Lệnh seed có thể xóa dữ liệu Redis hiện tại.

## Tài khoản mẫu

```text
admin / Admin@123
player01 / Player@123
```

## Tài liệu

- `CAP-NHAT-THEO-BAO-CAO-RANKRUSH.md`
- `HUONG-DAN-TU-A-Z.md`
- `CAU-HINH-EMAIL-OTP.md`
- `HUONG-DAN-FIX-IMPORT-PDF.md`
- `HUONG-DAN-TICH-HOP-CAU-HOI-BO-DE.md`
- `KICH-BAN-DEMO.md`
