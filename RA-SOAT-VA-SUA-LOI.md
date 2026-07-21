# Rà soát và sửa lỗi giao diện – RankRush Fixed

## Lỗi giao diện đã sửa

- Thu nhỏ và cân đối Hero trang chủ; không còn chữ quá lớn hoặc xuống dòng bất thường.
- Chuẩn hóa chiều cao card phòng, khoảng cách nút và nội dung không còn bị cắt.
- Header có khoảng cách menu rõ ràng, tìm kiếm phòng hoạt động và không bị autofill nhầm.
- Màn hình làm bài có bố cục cân đối, câu hỏi/đáp án nằm giữa vùng nội dung, Top 10 gọn và responsive.
- Trang kết quả được căn giữa toàn màn hình, không còn khoảng tím trống ở bên phải.
- Profile, đổi mật khẩu, leaderboard, phòng chờ và cài đặt được đồng bộ Design System.
- Bảng dài cho phép cuộn ngang trên màn hình nhỏ.
- Cải thiện responsive Desktop, Tablet và Mobile.

## Chế độ sáng/tối

- Toggle sáng/tối áp dụng ngay trên toàn hệ thống.
- Cài đặt được lưu trong `localStorage`.
- Khi tải lại trang, theme đã lưu được khôi phục trước khi React render để tránh nháy màu.
- Nút đổi theme nhanh được thêm vào Header.
- Nút **Mặc định** thực sự reset; nút **Lưu thay đổi** thực sự lưu.

## Xác nhận email / quên mật khẩu

- Thêm API `GET /api/auth/mail-status` để giao diện biết SMTP đã sẵn sàng hay chưa.
- Không còn coi các giá trị placeholder như `your-email@gmail.com` là SMTP hợp lệ.
- OTP chỉ chấp nhận đúng 6 chữ số.
- Khi chưa cấu hình SMTP, OTP thử nghiệm hiển thị trên giao diện và có nút **Dùng mã này**.
- Thêm đếm ngược 60 giây trước khi gửi lại mã.
- Tài khoản PENDING đăng ký lại sẽ được gửi mã mới thay vì luôn báo trùng.
- Email thật vẫn hoạt động qua Gmail App Password khi điền `backend/.env`.

## Kết nối localhost và IP LAN

- Frontend tự suy ra hostname hiện tại cho API và Socket.IO nếu `.env` để trống.
- Socket.IO client được tải động từ đúng backend, không còn hard-code `localhost` trong HTML.
- Backend cho phép localhost và IP mạng riêng trong môi trường phát triển.

## Kiểm tra kỹ thuật

- Frontend TypeScript: đạt (`tsc --noEmit`).
- Frontend production build: đạt (`vite build`).
- Toàn bộ JavaScript backend: đạt (`node --check`).
- Không xuất hiện `.sort()` hoặc `ORDER BY` trong backend leaderboard.
