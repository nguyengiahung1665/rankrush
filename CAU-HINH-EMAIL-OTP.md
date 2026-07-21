# Cấu hình xác nhận email và quên mật khẩu

## Chế độ thử nghiệm

Không cần cấu hình SMTP. Để trống các biến `SMTP_*` trong `backend/.env`.

Khi đăng ký hoặc quên mật khẩu, hệ thống:

- lưu OTP đã băm trong Redis với thời hạn 10 phút;
- in OTP trong Terminal backend;
- hiển thị OTP thử nghiệm trên giao diện;
- cho phép bấm **Dùng mã này** rồi xác nhận ngay.

Đây là chế độ phù hợp để kiểm thử và thuyết trình khi chưa có tài khoản gửi mail.

## Gửi email thật bằng Gmail

1. Bật xác minh hai bước cho tài khoản Google.
2. Tạo **App Password** cho ứng dụng Mail.
3. Mở `backend/.env` và điền:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-account@gmail.com
SMTP_PASS=your-16-character-app-password
SMTP_FROM="QuizRank <your-account@gmail.com>"
```

4. Dừng và chạy lại backend:

```cmd
Ctrl + C
npm run dev
```

5. Mở trang đăng ký. Khu vực xác nhận email phải hiển thị **Email thật đã sẵn sàng**.

Không dùng mật khẩu đăng nhập Gmail thông thường tại `SMTP_PASS`.

## Kiểm tra nhanh

Mở:

```text
http://localhost:5000/api/auth/mail-status
```

- `configured: true`: SMTP đã sẵn sàng.
- `configured: false`: hệ thống đang dùng OTP thử nghiệm.
