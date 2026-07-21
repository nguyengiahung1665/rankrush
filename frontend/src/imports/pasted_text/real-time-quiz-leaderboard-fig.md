# THIẾT KẾ FIGMA HỆ THỐNG REAL-TIME QUIZ LEADERBOARD

## 1. Thiết kế tổng thể

Thiết kế website “Real-time Quiz Leaderboard” dành cho hệ thống trò chơi trắc nghiệm trực tuyến có bảng xếp hạng cập nhật theo thời gian thực.

### Phong cách

* Hiện đại, năng động, mang phong cách trò chơi thi đấu.
* Giao diện nền tối, làm nổi bật câu hỏi, điểm số và bảng xếp hạng.
* Bố cục dạng dashboard rõ ràng, dễ thao tác.
* Card bo góc từ 12 đến 16 px.
* Sử dụng đổ bóng nhẹ và viền sáng cho thành phần quan trọng.
* Không sử dụng quá nhiều hiệu ứng gây rối mắt.

### Kích thước Frame

* Desktop: 1440 × 1024 px.
* Tablet: 768 × 1024 px.
* Mobile: 390 × 844 px.
* Sử dụng Auto Layout và Constraints để hỗ trợ responsive.

### Bảng màu

* Nền chính: `#0F172A`.
* Nền phụ: `#111827`.
* Màu card: `#1E293B`.
* Màu chủ đạo: `#6366F1`.
* Màu tím phụ: `#8B5CF6`.
* Màu thành công và điểm số: `#22C55E`.
* Màu cảnh báo: `#F59E0B`.
* Màu lỗi: `#EF4444`.
* Chữ chính: `#F8FAFC`.
* Chữ phụ: `#94A3B8`.
* Viền: `#334155`.

### Typography

* Font: Inter hoặc Be Vietnam Pro.
* Tiêu đề lớn: 36–40 px, Bold.
* Tiêu đề trang: 26–30 px, Semi Bold.
* Tiêu đề card: 18–20 px, Semi Bold.
* Nội dung: 14–16 px, Regular.
* Điểm số và thứ hạng: 28–40 px, Bold.

### Component dùng chung

Tạo component và variant cho:

* Primary Button.
* Secondary Button.
* Danger Button.
* Text Input.
* Password Input.
* Search Input.
* Dropdown.
* Checkbox.
* Radio Button.
* Avatar.
* Status Badge.
* Toast Notification.
* Modal.
* Confirmation Dialog.
* Loading Spinner.
* Progress Bar.
* Countdown Timer.
* Question Card.
* Answer Option.
* Room Card.
* Player Card.
* Leaderboard Row.
* Statistics Card.
* Pagination.
* Header.
* Sidebar.

Mỗi component có các trạng thái:

* Default.
* Hover.
* Active.
* Focus.
* Disabled.
* Loading.
* Success.
* Error.

---

# PHẦN A. GIAO DIỆN NGƯỜI CHƠI

## 2. Màn hình đăng nhập

Thiết kế màn hình đăng nhập chia thành hai cột.

### Cột trái

* Logo “QuizRank”.
* Tiêu đề: “Thử thách kiến thức – Chinh phục bảng xếp hạng”.
* Mô tả ngắn về trò chơi trắc nghiệm thời gian thực.
* Hình minh họa người chơi, cúp chiến thắng và bảng xếp hạng.
* Background gradient tím xanh.
* Các hình tròn, ngôi sao hoặc hiệu ứng ánh sáng nhẹ.

### Cột phải

* Card đăng nhập rộng khoảng 420 px.
* Tiêu đề “Chào mừng trở lại”.
* Input email hoặc tên đăng nhập.
* Input mật khẩu có icon hiện hoặc ẩn.
* Checkbox “Ghi nhớ đăng nhập”.
* Link “Quên mật khẩu?”.
* Nút “Đăng nhập”.
* Dòng “Chưa có tài khoản? Đăng ký ngay”.
* Hiển thị thông báo lỗi khi sai tài khoản hoặc mật khẩu.
* Có trạng thái loading khi đang xử lý.

---

## 3. Màn hình đăng ký

Thiết kế form đăng ký nằm giữa màn hình.

### Nội dung form

* Họ và tên.
* Tên tài khoản.
* Email.
* Mật khẩu.
* Nhập lại mật khẩu.
* Thanh đánh giá độ mạnh mật khẩu.
* Checkbox đồng ý điều khoản.
* Nút “Tạo tài khoản”.
* Link quay lại đăng nhập.

### Trạng thái validation

* Username đã tồn tại.
* Email không hợp lệ.
* Mật khẩu quá yếu.
* Mật khẩu nhập lại không khớp.
* Đăng ký thành công.

---

## 4. Trang chủ người chơi

### Header

* Logo hệ thống.
* Menu: Trang chủ, Phòng chơi, Bảng xếp hạng, Lịch sử.
* Icon thông báo.
* Avatar người chơi.
* Dropdown tài khoản: Hồ sơ, Đổi mật khẩu, Đăng xuất.

### Hero section

* Tiêu đề “Kiểm tra kiến thức, cạnh tranh thứ hạng”.
* Mô tả ngắn.
* Nút “Tham gia phòng ngay”.
* Nút “Xem bảng xếp hạng”.
* Hình minh họa bảng xếp hạng thời gian thực.

### Card thống kê cá nhân

* Tổng số trận đã chơi.
* Tổng điểm.
* Thứ hạng toàn hệ thống.
* Tỷ lệ trả lời đúng.

### Phòng chơi nổi bật

Mỗi Room Card hiển thị:

* Tên phòng.
* Mã phòng.
* Chủ đề bộ câu hỏi.
* Số người chơi.
* Số lượng câu hỏi.
* Thời gian chơi.
* Trạng thái WAITING, PLAYING hoặc FINISHED.
* Nút “Tham gia”.

### Top người chơi

Hiển thị 5 người đứng đầu:

* Thứ hạng.
* Avatar.
* Tên.
* Điểm.
* Icon huy hiệu.

---

## 5. Danh sách phòng chơi

### Phần đầu trang

* Tiêu đề “Phòng chơi”.
* Mô tả “Chọn một phòng hoặc nhập mã để tham gia”.
* Input nhập mã phòng.
* Nút “Tham gia bằng mã”.

### Thanh công cụ

* Thanh tìm kiếm.
* Dropdown lọc chủ đề.
* Dropdown lọc trạng thái.
* Dropdown sắp xếp theo thời gian tạo.
* Nút làm mới danh sách.

### Danh sách phòng

Thiết kế dạng grid card, 3 card trên mỗi hàng.

Mỗi card hiển thị:

* Tên phòng.
* Mã phòng.
* Tên bộ đề.
* Người tạo.
* Số người hiện tại trên số tối đa.
* Thanh thể hiện mức độ đầy phòng.
* Số câu hỏi.
* Thời gian làm bài.
* Thời gian bắt đầu dự kiến.
* Status Badge.
* Nút “Tham gia”.

### Trạng thái đặc biệt

* Phòng đầy.
* Phòng đã bắt đầu.
* Phòng đã kết thúc.
* Không tìm thấy phòng.
* Đang tải dữ liệu.

---

## 6. Chi tiết phòng chơi

Thiết kế màn hình hiển thị trước khi người chơi tham gia.

### Nội dung

* Tên phòng.
* Mã phòng.
* Chủ phòng.
* Tên bộ đề.
* Chủ đề.
* Số lượng câu hỏi.
* Thời gian.
* Số người chơi hiện tại.
* Mô tả hoặc luật chơi.
* Danh sách người chơi đã tham gia.
* Nút “Tham gia phòng”.
* Nút “Quay lại”.

Nếu phòng yêu cầu mật khẩu:

* Hiển thị modal nhập mật khẩu phòng.
* Có thông báo mật khẩu sai.

---

## 7. Phòng chờ

Thiết kế bố cục hai cột.

### Cột trái

* Tên phòng.
* Mã phòng lớn, có icon sao chép.
* Tên bộ câu hỏi.
* Số câu hỏi.
* Thời gian làm bài.
* Quy tắc tính điểm.
* Dòng trạng thái “Đang chờ quản trị viên bắt đầu”.
* Loading animation nhẹ.
* Nút “Sẵn sàng”.
* Nút “Rời phòng”.

### Cột phải

* Tiêu đề “Người chơi”.
* Tổng số người đang tham gia.
* Danh sách người chơi.
* Avatar.
* Tên hiển thị.
* Username.
* Trạng thái online.
* Trạng thái sẵn sàng.
* Highlight tài khoản hiện tại.
* Icon vương miện cho chủ phòng hoặc quản trị viên.

### Thông báo thời gian thực

* Người chơi mới tham gia.
* Người chơi rời phòng.
* Trạng thái sẵn sàng thay đổi.
* Trò chơi chuẩn bị bắt đầu.
* Đếm ngược 3, 2, 1 trước khi chuyển màn hình.

---

## 8. Màn hình chơi trắc nghiệm

Đây là màn hình quan trọng nhất. Thiết kế bố cục ba khu vực.

### Header

* Logo.
* Tên phòng.
* Câu hiện tại: “Câu 4/10”.
* Trạng thái kết nối WebSocket.
* Đồng hồ tổng.
* Avatar người chơi.
* Icon mở toàn màn hình.

### Khu vực câu hỏi, chiếm khoảng 68%

* Thanh tiến trình.
* Countdown Timer dạng vòng tròn.
* Card câu hỏi lớn.
* Nội dung câu hỏi.
* Hình ảnh minh họa nếu có.
* Bốn đáp án A, B, C, D dạng card.

Mỗi Answer Option gồm:

* Chữ cái đáp án.
* Nội dung.
* Icon chọn.
* Hover làm sáng viền.
* Selected có nền tím.
* Correct có nền xanh.
* Incorrect có nền đỏ.
* Disabled sau khi đã gửi.

### Sau khi trả lời

* Hiển thị “Đáp án chính xác”.
* Hoặc “Đáp án chưa chính xác”.
* Hiển thị điểm vừa nhận, ví dụ “+130 điểm”.
* Hiển thị điểm cơ bản và điểm tốc độ.
* Nút “Chờ câu tiếp theo”.
* Không cho người chơi gửi lại đáp án.

### Khu vực thông tin cá nhân

* Avatar.
* Tên người chơi.
* Điểm hiện tại.
* Thứ hạng hiện tại.
* Thứ hạng trước đó.
* Mũi tên tăng hoặc giảm.
* Số câu đúng.
* Chuỗi trả lời đúng liên tiếp.

### Khu vực Top 10

* Tiêu đề “Bảng xếp hạng trực tiếp”.
* Nhãn “LIVE”.
* Danh sách 10 người.
* Thứ hạng.
* Avatar.
* Tên.
* Điểm.
* Mũi tên thay đổi vị trí.
* Dòng của người hiện tại có viền tím sáng.
* Top 1 màu vàng.
* Top 2 màu bạc.
* Top 3 màu đồng.

### Footer trạng thái

* Trạng thái kết nối.
* Độ trễ phản hồi.
* Thời gian cập nhật leaderboard gần nhất.
* Toast khi thứ hạng thay đổi.

---

## 9. Bảng xếp hạng toàn màn hình

### Phần đầu

* Tiêu đề “Bảng xếp hạng”.
* Dropdown chọn phòng.
* Tab:

  * Phòng hiện tại.
  * Toàn hệ thống.
  * Hôm nay.
  * Tuần này.
  * Tháng này.
* Trạng thái “Đang cập nhật trực tiếp”.
* Thời gian cập nhật gần nhất.

### Top 3

Thiết kế dạng bục chiến thắng:

* Hạng 1 ở giữa và cao nhất.
* Hạng 2 bên trái.
* Hạng 3 bên phải.
* Avatar lớn.
* Tên người chơi.
* Username.
* Điểm.
* Huy hiệu.
* Vương miện cho hạng 1.

### Bảng xếp hạng

Các cột:

* Hạng.
* Người chơi.
* Số câu đúng.
* Tổng điểm.
* Thay đổi thứ hạng.
* Trạng thái online.

Tài khoản đang đăng nhập phải được hiển thị nổi bật, kể cả khi không nằm trong Top 10.

---

## 10. Màn hình kết quả trò chơi

### Phần chúc mừng

* Confetti nhẹ.
* Icon cúp.
* Nội dung “Bạn đã hoàn thành trò chơi”.
* Tổng điểm.
* Thứ hạng cuối cùng.

### Card thống kê

* Số câu đúng.
* Số câu sai.
* Tỷ lệ chính xác.
* Thời gian trả lời trung bình.
* Điểm tốc độ.
* Chuỗi trả lời đúng dài nhất.

### So sánh kết quả

* Điểm của người chơi.
* Điểm trung bình phòng.
* Điểm người đứng đầu.
* Biểu đồ thanh ngang.

### Top 10 chung cuộc

* Danh sách Top 10.
* Highlight tài khoản hiện tại.
* Hiển thị hạng thực tế nếu người chơi nằm ngoài Top 10.

### Các nút

* “Chơi lại”.
* “Về trang chủ”.
* “Xem lịch sử”.
* “Xem bảng xếp hạng”.

---

## 11. Lịch sử chơi

### Thanh công cụ

* Tìm kiếm tên phòng.
* Lọc theo ngày.
* Lọc theo chủ đề.
* Lọc theo thứ hạng.
* Lọc theo kết quả.
* Nút đặt lại bộ lọc.

### Bảng lịch sử

Các cột:

* Ngày chơi.
* Tên phòng.
* Chủ đề.
* Điểm.
* Thứ hạng.
* Số câu đúng.
* Tỷ lệ chính xác.
* Trạng thái.
* Nút “Xem chi tiết”.

### Chi tiết lượt chơi

Modal hoặc trang riêng hiển thị:

* Danh sách câu hỏi.
* Đáp án đã chọn.
* Đáp án đúng.
* Điểm từng câu.
* Thời gian trả lời.
* Thứ hạng sau mỗi câu.

---

## 12. Trang cá nhân

### Phần thông tin

* Avatar.
* Họ tên.
* Username.
* Email.
* Ngày tham gia.
* Trạng thái tài khoản.
* Nút “Chỉnh sửa thông tin”.

### Thống kê

* Tổng số trận.
* Tổng điểm.
* Hạng hiện tại.
* Tỷ lệ trả lời đúng.
* Thứ hạng cao nhất.
* Tổng số câu trả lời đúng.

### Thành tích

* Huy hiệu Top 1.
* Huy hiệu Top 3.
* Huy hiệu Top 10.
* Chuỗi chiến thắng.
* Người chơi chăm chỉ.

### Biểu đồ

* Điểm theo thời gian.
* Thứ hạng qua từng trận.
* Tỷ lệ đúng theo chủ đề.

### Form chỉnh sửa

* Họ tên.
* Email.
* Avatar.
* Mật khẩu hiện tại.
* Mật khẩu mới.
* Nút lưu.
* Nút hủy.

---

# PHẦN B. GIAO DIỆN QUẢN TRỊ VIÊN

## 13. Bố cục quản trị chung

### Sidebar

Sidebar cố định bên trái, rộng khoảng 250 px.

Menu:

* Tổng quan.
* Người dùng.
* Câu hỏi.
* Bộ đề.
* Phòng chơi.
* Bảng xếp hạng.
* Redis Data Explorer.
* Kiểm thử hiệu năng.
* Nhật ký hệ thống.
* Cài đặt.

Menu đang chọn có nền tím và icon nổi bật.

### Header

* Breadcrumb.
* Thanh tìm kiếm.
* Icon thông báo.
* Avatar quản trị viên.
* Dropdown tài khoản.

---

## 14. Dashboard quản trị

### Card thống kê

* Tổng người dùng.
* Người chơi đang online.
* Tổng câu hỏi.
* Tổng bộ đề.
* Phòng đang hoạt động.
* Tổng lượt chơi.

### Biểu đồ

* Số lượt chơi trong 7 ngày.
* Người chơi online theo thời gian.
* Phân bố câu trả lời đúng và sai.
* Số lần cập nhật điểm theo giờ.

### Top người chơi

* Top 5 người có điểm cao nhất.
* Avatar.
* Tên.
* Điểm.
* Hạng.

### Hoạt động gần đây

* Người chơi vừa tham gia phòng.
* Câu trả lời vừa được gửi.
* Điểm vừa được cập nhật.
* Phòng vừa bắt đầu.
* Phòng vừa kết thúc.

---

## 15. Quản lý người dùng

### Thanh công cụ

* Nút “Thêm người dùng”.
* Thanh tìm kiếm.
* Bộ lọc vai trò.
* Bộ lọc trạng thái.
* Nút xuất dữ liệu.
* Nút làm mới.

### Bảng người dùng

Các cột:

* Checkbox.
* Avatar.
* Mã người dùng.
* Họ tên.
* Username.
* Email.
* Vai trò.
* Trạng thái.
* Tổng điểm.
* Ngày tạo.
* Thao tác.

### Thao tác

* Xem.
* Sửa.
* Khóa tài khoản.
* Xóa.

### Form thêm hoặc sửa

* Họ tên.
* Username.
* Email.
* Mật khẩu.
* Vai trò.
* Trạng thái.
* Avatar.
* Nút lưu.
* Nút hủy.

### Modal xóa

Hiển thị cảnh báo:

“Người dùng sẽ bị xóa khỏi các bảng xếp hạng và phòng chơi liên quan.”

---

## 16. Quản lý câu hỏi

### Thanh công cụ

* Nút “Thêm câu hỏi”.
* Tìm kiếm nội dung.
* Bộ lọc chủ đề.
* Bộ lọc độ khó.
* Bộ lọc trạng thái.
* Nút nhập dữ liệu.
* Nút xuất dữ liệu.

### Bảng câu hỏi

Các cột:

* Mã câu hỏi.
* Nội dung rút gọn.
* Chủ đề.
* Độ khó.
* Điểm cơ bản.
* Đáp án đúng.
* Trạng thái.
* Ngày tạo.
* Thao tác.

### Form câu hỏi

* Nội dung câu hỏi dạng textarea.
* Upload ảnh.
* Đáp án A.
* Đáp án B.
* Đáp án C.
* Đáp án D.
* Dropdown chọn đáp án đúng.
* Dropdown chọn chủ đề.
* Dropdown chọn độ khó.
* Điểm cơ bản.
* Trạng thái.
* Nút xem trước.
* Nút lưu.
* Nút hủy.

---

## 17. Quản lý bộ đề

### Danh sách bộ đề

Hiển thị dạng card hoặc bảng:

* Tên bộ đề.
* Mô tả.
* Chủ đề.
* Số câu hỏi.
* Thời gian.
* Trạng thái.
* Số lượt chơi.
* Ngày tạo.
* Thao tác.

### Thao tác

* Xem.
* Sửa.
* Sao chép.
* Xóa.
* Tạo phòng từ bộ đề.

### Màn hình tạo bộ đề

Bố cục hai cột.

#### Cột trái

* Tên bộ đề.
* Mô tả.
* Chủ đề.
* Thời gian.
* Trạng thái.
* Số câu hỏi.

#### Cột phải

* Thanh tìm kiếm câu hỏi.
* Lọc độ khó.
* Danh sách câu hỏi.
* Checkbox chọn câu.
* Kéo thả thay đổi thứ tự.
* Nút thêm câu hỏi.
* Nút xóa câu khỏi bộ đề.
* Nút xem trước bộ đề.

---

## 18. Quản lý phòng chơi

### Danh sách phòng

Hiển thị dạng card.

Mỗi card gồm:

* Tên phòng.
* Mã phòng.
* Bộ đề.
* Người tạo.
* Số người tham gia.
* Trạng thái.
* Thời gian tạo.
* Thời gian bắt đầu.
* Menu thao tác.

### Thao tác

* Tạo phòng.
* Xem chi tiết.
* Bắt đầu.
* Tạm dừng.
* Chuyển câu tiếp theo.
* Kết thúc.
* Reset bảng xếp hạng.
* Xóa phòng.

### Form tạo phòng

* Tên phòng.
* Bộ đề.
* Mã phòng tự động.
* Số người tối đa.
* Thời gian bắt đầu.
* Mật khẩu phòng.
* Cho phép tham gia muộn.
* Nút tạo phòng.

---

## 19. Điều khiển phòng chơi

Thiết kế dashboard điều khiển trực tiếp.

### Thông tin phòng

* Tên phòng.
* Mã phòng.
* Trạng thái.
* Bộ đề.
* Số người chơi.
* Câu hỏi hiện tại.
* Thời gian còn lại.

### Điều khiển

* Nút “Bắt đầu”.
* Nút “Câu tiếp theo”.
* Nút “Tạm dừng”.
* Nút “Kết thúc”.
* Nút “Reset điểm”.

### Danh sách người chơi

* Avatar.
* Tên.
* Trạng thái kết nối.
* Câu trả lời.
* Điểm.
* Hạng.
* Thời gian phản hồi.

### Xem trước câu hỏi

* Nội dung.
* Bốn đáp án.
* Đáp án đúng.
* Thống kê số người chọn từng đáp án.

### Leaderboard trực tiếp

* Top 10.
* Điểm.
* Hạng.
* Mũi tên tăng giảm.
* Hiệu ứng cập nhật thời gian thực.

---

## 20. Quản lý bảng xếp hạng

### Thanh công cụ

* Dropdown chọn phòng.
* Dropdown chọn loại leaderboard.
* Ô tìm kiếm người chơi.
* Nút làm mới.
* Nút reset.
* Nút xuất kết quả.

### Card thống kê

* Tổng người chơi.
* Điểm cao nhất.
* Điểm trung bình.
* Số lần cập nhật điểm.
* Thời gian cập nhật cuối.

### Bảng xếp hạng

Các cột:

* Hạng.
* Người chơi.
* Điểm.
* Số câu đúng.
* Thời gian trung bình.
* Thay đổi thứ hạng.
* Trạng thái kết nối.
* Thao tác.

### Khung Redis Commands

Thiết kế panel bên phải hiển thị:

* Lệnh vừa thực thi.
* Thời gian thực thi.
* Redis key.
* Kết quả trả về.

Các lệnh minh họa:

* ZADD.
* ZINCRBY.
* ZREVRANGE.
* ZRANK.
* ZSCORE.
* ZREM.

---

## 21. Redis Data Explorer

Thiết kế màn hình mô phỏng Redis Insight đơn giản.

### Cột trái

* Thanh tìm kiếm key.
* Bộ lọc kiểu dữ liệu:

  * HASH.
  * SET.
  * LIST.
  * ZSET.
* Danh sách Redis Key.
* Icon loại dữ liệu.
* Số phần tử.
* TTL.

### Cột phải

* Tên key.
* Kiểu dữ liệu.
* TTL.
* Memory Usage.
* Số phần tử.
* Nút xóa key.
* Nút refresh.

### Với HASH

Hiển thị:

* Field.
* Value.
* Nút sửa.
* Nút xóa.

### Với SET

Hiển thị danh sách member.

### Với LIST

Hiển thị index và value.

### Với ZSET

Hiển thị:

* Rank.
* Member.
* Score.
* Nút cập nhật điểm.
* Nút xóa member.
* Nút thêm member.

---

## 22. Kiểm thử hiệu năng

Thiết kế dashboard kiểm thử tải.

### Cấu hình kiểm thử

* Số người chơi giả lập.
* Số request.
* Thời gian kiểm thử.
* Loại tác vụ:

  * Cập nhật điểm.
  * Lấy Top 10.
  * Lấy hạng cá nhân.
  * Nhiều người trả lời đồng thời.
* Nút “Bắt đầu kiểm thử”.
* Nút “Dừng kiểm thử”.

### Kết quả

Card thống kê:

* Tổng request.
* Request thành công.
* Request thất bại.
* Thời gian phản hồi trung bình.
* Thời gian phản hồi thấp nhất.
* Thời gian phản hồi cao nhất.
* Request mỗi giây.

### Biểu đồ

* Response time theo thời gian.
* Request thành công và thất bại.
* Throughput.
* Số lần cập nhật leaderboard.

### Bảng chi tiết

* Test ID.
* API.
* Method.
* Status.
* Response Time.
* Timestamp.

---

## 23. Nhật ký hệ thống

### Thanh công cụ

* Tìm kiếm.
* Lọc theo mức độ.
* Lọc theo chức năng.
* Lọc theo người dùng.
* Chọn khoảng thời gian.
* Nút xóa log.
* Nút xuất log.

### Bảng log

Các cột:

* Thời gian.
* Mức độ.
* Người thực hiện.
* Chức năng.
* Hành động.
* Redis Command.
* Redis Key.
* Kết quả.
* Chi tiết.

Màu trạng thái:

* INFO màu xanh dương.
* SUCCESS màu xanh lá.
* WARNING màu vàng.
* ERROR màu đỏ.

---

## 24. Cài đặt hệ thống

### Nhóm cài đặt chung

* Tên hệ thống.
* Logo.
* Ngôn ngữ.
* Múi giờ.
* Chế độ sáng hoặc tối.

### Cài đặt trò chơi

* Điểm câu đúng.
* Hệ số điểm tốc độ.
* Điểm tốc độ tối đa.
* Thời gian mỗi câu.
* Số người tối đa trong phòng.
* Cho phép tham gia muộn.
* Chống gửi đáp án nhiều lần.

### Cài đặt Redis

* Host.
* Port.
* Username.
* Password.
* Database index.
* Nút kiểm tra kết nối.
* Trạng thái kết nối.

### Cài đặt thời gian thực

* Bật hoặc tắt WebSocket.
* Thời gian reconnect.
* Tần suất cập nhật leaderboard.
* Hiển thị thông báo thay đổi hạng.

---

# PHẦN C. PROTOTYPE VÀ LUỒNG CHUYỂN MÀN HÌNH

## 25. Luồng người chơi

Tạo prototype theo luồng:

Đăng nhập
→ Trang chủ
→ Danh sách phòng
→ Chi tiết phòng
→ Phòng chờ
→ Đếm ngược bắt đầu
→ Màn hình trắc nghiệm
→ Chọn đáp án
→ Hiển thị đúng hoặc sai
→ Điểm và thứ hạng thay đổi
→ Câu tiếp theo
→ Kết quả cuối cùng
→ Bảng xếp hạng chung cuộc.

## 26. Luồng quản trị viên

Đăng nhập quản trị
→ Dashboard
→ Quản lý câu hỏi
→ Thêm câu hỏi
→ Tạo bộ đề
→ Tạo phòng
→ Người chơi tham gia
→ Bắt đầu trò chơi
→ Theo dõi câu trả lời
→ Theo dõi ZINCRBY và leaderboard
→ Kết thúc phòng
→ Xuất kết quả.

## 27. Tương tác prototype

* Hover vào đáp án làm sáng viền.
* Click đáp án chuyển sang Selected.
* Click gửi đáp án chuyển sang Correct hoặc Incorrect.
* Sau khi cộng điểm, Leaderboard Row di chuyển vị trí.
* Hiển thị mũi tên xanh khi tăng hạng.
* Hiển thị mũi tên đỏ khi giảm hạng.
* Hiển thị Toast “Bạn đã tăng 3 bậc”.
* Countdown Timer giảm theo từng giây.
* Modal xác nhận khi rời phòng.
* Modal xác nhận khi admin reset bảng xếp hạng.
* Sidebar có hiệu ứng đóng và mở.
* Toast thành công khi thêm, sửa hoặc xóa dữ liệu.

## 28. Quy tắc đặt tên trong Figma

### Page

* 00 Design System.
* 01 Authentication.
* 02 Player.
* 03 Quiz Game.
* 04 Leaderboard.
* 05 Admin.
* 06 Prototype.

### Frame

* AUTH-01 Login.
* AUTH-02 Register.
* PLAYER-01 Home.
* PLAYER-02 Rooms.
* PLAYER-03 Waiting Room.
* GAME-01 Question.
* GAME-02 Answer Correct.
* GAME-03 Answer Incorrect.
* GAME-04 Result.
* LEADERBOARD-01 Global.
* ADMIN-01 Dashboard.
* ADMIN-02 Users.
* ADMIN-03 Questions.
* ADMIN-04 Quizzes.
* ADMIN-05 Sessions.
* ADMIN-06 Leaderboard.
* ADMIN-07 Redis Explorer.
* ADMIN-08 Performance Test.

### Component

* Button/Primary/Default.
* Button/Primary/Hover.
* Input/Text/Default.
* Input/Text/Error.
* Badge/Status/Waiting.
* Badge/Status/Playing.
* Badge/Status/Finished.
* Leaderboard/Row/Default.
* Leaderboard/Row/CurrentPlayer.
* Leaderboard/Row/Top1.
* Answer/Option/Default.
* Answer/Option/Selected.
* Answer/Option/Correct.
* Answer/Option/Incorrect.
