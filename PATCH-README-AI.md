# PATCH TRỢ LÝ CỤC BỘ KHÔNG MẤT PHÍ

Patch này thay kết nối API trả phí bằng mô hình chạy trực tiếp trên máy thông qua Ollama.

## File thay đổi chính

- `backend/src/services/ai.service.js`
- `backend/src/controllers/ai.controller.js`
- `backend/src/controllers/question.controller.js`
- `backend/src/services/question-import.service.js`
- `frontend/src/pages/integrated/IntegratedAdmin.tsx`
- `backend/.env.example`
- `.env.example`
- `docker-compose.yml`
- `scripts/08-CAI-TRO-LY-CUC-BO.bat`
- `scripts/09-KIEM-TRA-TRO-LY-CUC-BO.bat`
- `HUONG-DAN-TRO-LY-TAO-CAU-HOI.md`

## Cập nhật vào dự án đang dùng

```cmd
taskkill /F /IM node.exe /T
robocopy "F:\RankRush-Ollama-Patch" "F:\QuizRank-Redis-FullStack-RankRush-Fixed\QuizRank-Redis-FullStack-RankRush-Fixed" /E /XD node_modules dist .git /XF .env
```

Không ghi đè `backend/.env`.

Sau đó thêm cấu hình:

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

Cài và kiểm tra:

```cmd
ollama pull qwen2.5:3b
curl http://localhost:11434/api/tags
```

Chạy lại backend và frontend. Không cần chạy seed.
