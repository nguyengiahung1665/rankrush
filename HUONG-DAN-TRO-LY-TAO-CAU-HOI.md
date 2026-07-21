# TRỢ LÝ TẠO CÂU HỎI CHẠY CỤC BỘ

Phiên bản này dùng mô hình chạy trực tiếp trên máy Windows. Không cần API key và không tính phí theo lượt sử dụng.

## 1. Cài ứng dụng trợ lý

Tải Ollama cho Windows từ trang chính thức rồi cài đặt. Sau khi cài, ứng dụng chạy nền và cung cấp dịch vụ tại `http://localhost:11434`.

Kiểm tra trong CMD:

```cmd
ollama --version
```

## 2. Tải mô hình mặc định

```cmd
ollama pull qwen2.5:3b
```

Mô hình này có dung lượng khoảng 1,9 GB, phù hợp hơn với laptop. Máy mạnh hơn có thể dùng:

```cmd
ollama pull qwen2.5:7b
```

Sau đó đổi `OLLAMA_MODEL=qwen2.5:7b` trong `backend/.env`.

## 3. Kiểm tra dịch vụ

```cmd
curl http://localhost:11434/api/tags
```

Kết quả phải có tên mô hình đã tải.

Có thể dùng script đi kèm:

```cmd
scripts\08-CAI-TRO-LY-CUC-BO.bat
scripts\09-KIEM-TRA-TRO-LY-CUC-BO.bat
```

## 4. Cấu hình backend

Thêm vào `backend/.env`:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
OLLAMA_TIMEOUT_MS=300000
OLLAMA_KEEP_ALIVE=10m
OLLAMA_CONTEXT_LENGTH=16384
OLLAMA_BATCH_SIZE=6
OLLAMA_TEMPERATURE=0
AI_MIN_CONFIDENCE=0.65
AI_MAX_GENERATED_QUESTIONS=10
```

Không cần `AI_API_KEY`.

Nếu backend chạy bằng Docker Compose, dùng:

```env
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

## 5. Khởi động lại backend

```cmd
cd /d F:\QuizRank-Redis-FullStack-RankRush-Fixed\QuizRank-Redis-FullStack-RankRush-Fixed\backend
npm run dev
```

## 6. Sử dụng

Vào:

```text
Khu vực quản trị → Câu hỏi & Bộ đề → Trợ lý tạo câu hỏi
```

Nhấn **Kiểm tra lại**. Khi trạng thái sẵn sàng, có thể:

- Tạo câu hỏi và bốn lựa chọn.
- Chọn đáp án đúng phù hợp nhất.
- Phân loại chủ đề và độ khó.
- Lưu câu hỏi vào ngân hàng.
- Tạo bộ đề tự động.
- Hoàn thiện câu hỏi thiếu đáp án khi import file.

## 7. Khuyến nghị theo cấu hình máy

- RAM 8 GB: `qwen2.5:3b`, tạo 1-5 câu/lần.
- RAM 16 GB: `qwen2.5:7b`, tạo 3-10 câu/lần.
- Không có GPU vẫn chạy bằng CPU nhưng chậm hơn.
- Import hàng trăm câu và bật phân loại tự động có thể mất nhiều thời gian. Nên chỉ bật **Bổ sung đáp án còn thiếu** hoặc xử lý theo từng nhóm nhỏ.

## 8. Lỗi thường gặp

### Trợ lý chưa chạy

Mở Ollama từ Start Menu, sau đó kiểm tra:

```cmd
curl http://localhost:11434/api/tags
```

### Chưa có mô hình

```cmd
ollama pull qwen2.5:3b
```

### Xử lý quá lâu

Giảm số câu xuống 1-3 hoặc đổi sang mô hình 3B.

### Backend Docker không kết nối được

Dùng trong `.env` gốc:

```env
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

Kết quả tự động có thể sai. Quản trị viên cần rà soát trước khi mở phòng thi.
