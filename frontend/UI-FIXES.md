# QuizRank UI Fixes

Các thay đổi chính trong bản này:

- Thêm menu hamburger cho màn hình điện thoại.
- Sửa dropdown thông báo và tài khoản không tràn khỏi màn hình nhỏ.
- Màn hình chơi trắc nghiệm chuyển Top 10 thành drawer trên mobile.
- Sửa màn hình chơi bị ép ngang do panel leaderboard cố định.
- Đồng bộ 20 câu hỏi giữa phòng chờ, màn hình chơi và kết quả.
- Sửa thống kê câu đúng/tổng câu không còn hiển thị mẫu số 0.
- Điểm hiện tại được đồng bộ vào dòng người chơi trong leaderboard.
- Phân biệt rõ hạng toàn hệ thống (#12) và hạng trong phòng (#3).
- Sửa danh sách Top người chơi không còn đưa tài khoản #12 lên Top 1.
- Thêm cuộn ngang cho các bảng Leaderboard, History và Admin.
- Sửa bố cục tham gia phòng và card phòng trên mobile.
- Admin dùng dropdown chọn module trên mobile, sidebar chỉ hiển thị từ tablet.
- Giữ màn hình hiện tại khi refresh trong cùng phiên trình duyệt.
- Thêm focus outline và một số cải thiện accessibility.
- Chuẩn hóa Redis key: leaderboard:session:S001, session:S001:players.

## Chạy dự án

```cmd
npm install --include=dev --registry=https://registry.npmjs.org/
npm run dev
```

## Mở trực tiếp một màn hình khi sửa giao diện

```text
http://localhost:5173/?screen=home
http://localhost:5173/?screen=quiz
http://localhost:5173/?screen=leaderboard
http://localhost:5173/?screen=admin
```
