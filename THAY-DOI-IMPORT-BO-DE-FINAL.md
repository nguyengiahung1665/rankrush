# Bản sửa Import bộ đề và luồng người chơi

- Import file luôn lưu câu hợp lệ vào ngân hàng câu hỏi.
- Mỗi file luôn tạo một bộ đề riêng từ đúng các ID câu vừa nhập.
- Câu hỏi có metadata nguồn file, đợt nhập và bộ đề nguồn để tìm/lọc.
- Sau import, giao diện tự lọc ngân hàng theo bộ đề vừa tạo.
- Bộ đề rỗng hoặc có câu đã bị xóa không thể dùng để mở/bắt đầu phòng.
- Người chơi mở thông báo phòng thi được tự tham gia và chuyển đúng màn hình.
- Không gửi thông báo chỉ vì vừa import bộ đề; thông báo phát khi có phòng thật được mở hoặc bắt đầu.
- Màn hình làm bài có trạng thái lỗi rõ ràng nếu dữ liệu phòng cũ không có câu hỏi.
- Loại bỏ các tên công nghệ không cần thiết khỏi giao diện người dùng; logic hệ thống bên trong được giữ nguyên.

Kiểm tra đã thực hiện:

- Bộ đọc PDF thử với file 42 trang: nhận 190 khối, tạo được 183 câu hợp lệ, bỏ qua 7 câu không xác định chắc chắn đáp án.
- Kiểm tra cú pháp toàn bộ backend thành công.
- Frontend production build thành công.
