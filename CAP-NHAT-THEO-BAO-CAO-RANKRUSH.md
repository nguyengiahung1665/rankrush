# CẬP NHẬT RANKRUSH THEO BÁO CÁO PHÂN TÍCH

## 1. Thay đổi giao diện theo yêu cầu

- Đổi toàn bộ tên hiển thị của hệ thống thành **RankRush**.
- Mã phòng chỉ hiển thị trực tiếp, không còn tiền tố `PIN:`.
- Bảng xếp hạng minh họa trên trang chủ được đặt thẳng, bỏ hiệu ứng nghiêng.
- Xóa nút hamburger dư thừa trên desktop.
- Thay icon tìm kiếm bằng SVG định vị riêng, không che nội dung placeholder.
- Menu thông báo và tài khoản dùng panel riêng, có vùng cuộn và hỗ trợ màn hình nhỏ.

## 2. Thông báo thời gian thực từ dữ liệu thật

Thông báo không còn là dữ liệu tĩnh. Backend lưu và đọc từ Redis:

```text
notification:{notificationId}       HASH
notifications:user:{userId}         ZSET
notifications:last-read:{userId}    STRING
```

Các trường hợp tạo thông báo:

- Người chơi thay đổi hạng sau khi điểm được cập nhật bằng ZINCRBY.
- Người chơi hoàn thành bài và nhận hạng cuối.
- Quản trị viên tạo bộ đề đã xuất bản.
- Quản trị viên mở phòng mới.
- Phòng thi bắt đầu.

Socket.IO phát theo phòng cá nhân:

```text
user:{userId}
notification:new
```

Ví dụ nội dung:

```text
Nguyễn Gia Hưng đạt hạng #2 trong REDIS01
Phòng REDIS01 vừa được mở
Có bộ đề mới trên RankRush
```

## 3. Chức năng bổ sung theo báo cáo

### Tài khoản và tham gia

- Đăng nhập, đăng ký, OTP và quên mật khẩu.
- Tham gia nhanh bằng tài khoản khách, biệt danh và avatar.
- Tham gia bằng mã phòng hoặc QR.

### Chế độ phiên thi

- `CLASSIC`: người chơi tự tiến độ.
- `INSTRUCTOR_PACED`: quản trị viên chuyển câu bằng Socket.IO.
- `TEAM`: vẫn giữ leaderboard cá nhân và bổ sung ZSET đội riêng.

### Cấu hình game

- Bật/tắt timer và thưởng tốc độ.
- Xáo trộn thứ tự câu hỏi riêng cho từng lượt thi Classic.
- Bật/tắt leaderboard trực tiếp.
- Bật/tắt phản ứng/đánh giá.
- Chế độ nghiêm túc giảm animation.

### Presence và reconnect

```text
presence:{sessionId}:{userId}  STRING + TTL 60 giây
```

Client heartbeat mỗi 20 giây. Khi reconnect, client tải snapshot mới và chỉ chấp nhận leaderboard có `boardVersion` không cũ hơn bản hiện tại.

### Báo cáo sau phiên

- Tổng người tham gia và số người hoàn thành.
- Tổng lượt trả lời.
- Leaderboard cuối cùng.
- Thời gian hoàn thành từng người.
- Năm câu có tỷ lệ đúng thấp nhất.
- Thời gian trả lời trung bình theo câu.
- Xuất CSV.

Câu khó được xếp bằng Redis ZSET tạm:

```text
report:difficulty:session:{sessionId}
```

### Audit và chống lạm dụng

- Rate limit Redis cho đăng nhập, join và submit.
- Redis Stream ghi sự kiện phiên và đáp án.
- Ghi nhận đổi tab trong lúc thi (`TAB_HIDDEN`, `TAB_VISIBLE`) để hỗ trợ kiểm tra, không tuyên bố là proctoring chính thức.
- Audit có TTL cấu hình bằng `AUDIT_TTL_SECONDS`.

## 4. API mới hoặc mở rộng

```text
GET  /api/notifications
POST /api/notifications/read

GET  /api/reports/:sessionId
GET  /api/reports/:sessionId/export.csv

GET  /api/audit
POST /api/audit/client-event

POST /api/auth/guest
POST /api/sessions/:sessionId/next
GET  /api/leaderboards/:sessionId/teams
```

## 5. Redis key mới

```text
leaderboard:version:{sessionId}
teamboard:session:{sessionId}
session:{sessionId}:teams
presence:{sessionId}:{userId}
events:{sessionId}
events:system
notification:{notificationId}
notifications:user:{userId}
notifications:last-read:{userId}
report:difficulty:session:{sessionId}
```

## 6. Kiểm tra đã thực hiện

- Kiểm tra cú pháp toàn bộ file JavaScript backend bằng `node --check`.
- Kiểm tra TypeScript frontend bằng `tsc --noEmit`.
- Build frontend production bằng Vite thành công.
- Quét giao diện không còn chuỗi `PIN:`.
- Quét mã nghiệp vụ leaderboard không bổ sung `ORDER BY` hoặc `.sort()`.

Chưa chạy kiểm thử runtime với Docker/Redis trong môi trường đóng gói. Sau khi giải nén, cần chạy smoke test và demo nhiều trình duyệt trên máy phát triển.
