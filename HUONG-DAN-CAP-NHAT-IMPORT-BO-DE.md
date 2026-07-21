# Hướng dẫn cập nhật bản sửa Import bộ đề

## Thay đổi chính

- Mỗi lần tải một file hợp lệ, hệ thống luôn lưu toàn bộ câu hỏi đọc được vào Ngân hàng câu hỏi.
- Hệ thống tự tạo đúng một bộ đề từ chính các câu vừa nhập.
- Tên bộ đề mặc định lấy theo tên file; quản trị viên vẫn có thể sửa tên trước khi tải lên.
- Sau khi nhập xong, giao diện tự mở Ngân hàng câu hỏi và lọc theo bộ đề vừa tạo.
- Chỉ các bộ đề có ít nhất một câu hỏi hợp lệ mới được dùng để tạo hoặc bắt đầu phòng thi.
- Thông báo chỉ đưa người chơi vào phòng thi thật đã được mở; việc chỉ tạo bộ đề không còn gửi thông báo gây hiểu nhầm.
- Khi người chơi mở thông báo phòng thi, hệ thống tự tham gia phòng và chuyển đến phòng chờ hoặc màn hình làm bài.
- Các tên công nghệ không cần thiết đã được bỏ khỏi phần giao diện dành cho người dùng.

## Cập nhật bằng bản Patch

Dự án hiện tại:

```text
F:\QuizRank-Redis-FullStack-RankRush-Fixed\QuizRank-Redis-FullStack-RankRush-Fixed
```

1. Dừng backend và frontend bằng `Ctrl + C`.
2. Sao lưu `backend\.env` và `frontend\.env`.
3. Giải nén bản Patch.
4. Chép toàn bộ thư mục `backend`, `frontend` và tài liệu trong Patch vào thư mục dự án hiện tại.
5. Chọn ghi đè file trùng tên, nhưng không ghi đè hai file `.env`.
6. Chạy lại thư viện và chương trình:

```cmd
cd /d F:\QuizRank-Redis-FullStack-RankRush-Fixed\QuizRank-Redis-FullStack-RankRush-Fixed\backend
npm install
npm run dev
```

Mở Terminal khác:

```cmd
cd /d F:\QuizRank-Redis-FullStack-RankRush-Fixed\QuizRank-Redis-FullStack-RankRush-Fixed\frontend
npm install
npm run dev
```

Không chạy `npm run seed` nếu muốn giữ dữ liệu đang có.

## Cách sử dụng sau khi cập nhật

1. Đăng nhập Admin.
2. Vào **Câu hỏi & Bộ đề**.
3. Chọn **Import & tạo bộ đề**.
4. Chọn PDF, DOCX, XLSX, CSV, JSON hoặc TXT.
5. Tên bộ đề tự lấy từ tên file; có thể chỉnh lại.
6. Bấm **Tải lên và tạo bộ đề**.
7. Sau khi hoàn tất, hệ thống tự chuyển sang Ngân hàng câu hỏi và lọc đúng bộ đề vừa tạo.
8. Vào **Phòng chơi**, chọn bộ đề vừa tạo rồi mở phòng.
9. Người chơi chỉ nhận thông báo sau khi phòng thật được mở.

## Dữ liệu cũ

Các bộ đề hoặc phòng thi được tạo trước bản sửa có thể đang chứa danh sách câu hỏi rỗng. Bản sửa không tự đoán lại quan hệ cũ.

Cách xử lý an toàn:

- Tải lại file gốc để hệ thống tạo bộ đề mới đầy đủ câu hỏi; hoặc
- Mở Ngân hàng câu hỏi, chọn các câu và cập nhật lại bộ đề; sau đó
- Xóa phòng cũ rỗng và tạo phòng mới từ bộ đề đã có câu hỏi.

Không cần xóa toàn bộ dữ liệu và không cần chạy seed.
