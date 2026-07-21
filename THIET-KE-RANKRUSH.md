# Giao diện RankRush cho QuizRank

Phiên bản này chỉ thay đổi lớp giao diện frontend theo ảnh Figma RankRush. Toàn bộ API, Redis key, Socket.IO, CRUD, import câu hỏi, email OTP, luồng tự chuyển câu, tính thời gian hoàn thành và đánh giá sticker được giữ nguyên.

## Design System

- Nền chính: `#F5F7FB`
- Card: `#FFFFFF`
- Màu chủ đạo: `#5B4CF5`
- Sidebar Admin: `#0F1B33`
- Thành công: `#10B981`
- Cảnh báo: `#F59E0B`
- Lỗi: `#EF4444`
- Font: Inter
- Card bo góc 16–18px, viền sáng và shadow nhẹ.

## Các trang đã thay giao diện

1. Đăng nhập, đăng ký, xác nhận email, quên và đặt lại mật khẩu.
2. Trang chủ người chơi.
3. Khám phá và tìm kiếm phòng thi.
4. Phòng chờ.
5. Màn hình làm bài với bốn đáp án màu.
6. Leaderboard trực tiếp.
7. Kết quả chung cuộc và đánh giá sticker.
8. Lịch sử thi.
9. Hồ sơ cá nhân.
10. Đổi mật khẩu.
11. Cài đặt.
12. Dashboard quản trị.
13. CRUD người dùng, câu hỏi, bộ đề và phòng chơi.
14. Import câu hỏi PDF/DOCX/XLSX/CSV/JSON/TXT.
15. Admin leaderboard, thống kê hài lòng, Redis Explorer và kiểm thử k6.

## Không thay đổi chức năng

- Endpoint backend không thay đổi.
- Redis key schema không thay đổi.
- Không thay thuật toán leaderboard.
- Không thay câu lệnh `ZADD`, `ZINCRBY`, `ZREVRANGE`, `ZRANK`.
- Không thay luồng OTP/email.
- Không thay cơ chế mỗi người tự chuyển câu và tính thời gian hoàn thành.
