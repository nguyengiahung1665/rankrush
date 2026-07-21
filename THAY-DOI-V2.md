# THAY ĐỔI QUIZRANK V2

## Trải nghiệm làm bài

- Bỏ thao tác admin chuyển từng câu.
- Mỗi người chơi có HASH tiến độ riêng.
- Người chơi tự bấm **Câu tiếp theo** sau khi xem kết quả câu vừa trả lời.
- Thời gian hoàn thành được tính từ lúc bắt đầu lượt thi đến lúc gửi câu cuối.
- Tải lại trang không đặt lại đồng hồ.
- Kết quả cuối có điểm, hạng và tổng thời gian.

## Tài khoản và email

- Kiểm tra định dạng email ở frontend và backend.
- Có ô xác nhận email và xác nhận mật khẩu.
- Tài khoản mới ở trạng thái `PENDING` cho đến khi nhập đúng OTP.
- Có gửi lại mã, quên mật khẩu và đặt lại mật khẩu bằng OTP.
- SMTP chưa cấu hình sẽ in OTP ở Terminal để phát triển.

## Import câu hỏi

- Admin import PDF có chữ, DOCX, XLSX, CSV, JSON và TXT.
- Giới hạn 10 MB, 500 câu mỗi lần.
- Trả về số câu thành công và lỗi theo từng dòng.
- Có file mẫu trong thư mục `samples`.

## Đánh giá sau bài thi

- 5 sticker: giận dữ, buồn bã, vô cảm, cười nhẹ, cười tươi.
- Có góp ý tối đa 500 ký tự.
- Admin xem số lượt và điểm hài lòng trung bình theo phòng.

## Redis key mới

```text
session:{sessionId}:progress:{userId}
completion:session:{sessionId}
leaderboard:final:session:{sessionId}
otp:verify-email:{userId}
otp:reset-password:{userId}
feedback:session:{sessionId}
feedback:session:{sessionId}:counts
```
