# Cách áp dụng bản vá

1. Dừng backend và frontend bằng `Ctrl + C`.
2. Sao lưu dự án hiện tại.
3. Sao chép toàn bộ nội dung bản vá vào thư mục gốc dự án, chọn Replace.
4. Chạy lại backend và frontend.
5. Xóa token trình duyệt và đăng nhập lại nếu JWT_SECRET của dự án đã thay đổi.

```cmd
cd /d <DUONG_DAN_DU_AN>\backend
npm run dev
```

Terminal khác:

```cmd
cd /d <DUONG_DAN_DU_AN>\frontend
npm run dev
```

Không chạy `npm run seed` nếu cần giữ dữ liệu Redis hiện tại.
