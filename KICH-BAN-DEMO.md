# KỊCH BẢN DEMO 10–12 PHÚT

## 1. Giới thiệu – 1 phút

- Frontend React.
- Backend Express.
- Redis là cơ sở dữ liệu chính.
- Socket.IO cập nhật trực tiếp.
- ZSET quản lý điểm và thứ hạng.

## 2. Redis Key Schema – 1 phút

Mở Redis Insight và chỉ:

- `user:U001` – HASH.
- `quiz:QUIZ001:questions` – LIST.
- `session:S001:players` – SET.
- `leaderboard:session:S001` – ZSET.

## 3. CRUD – 2 phút

Admin thêm, sửa, xóa một câu hỏi và đối chiếu Redis Insight.

## 4. Tham gia phòng – 1 phút

Mở hai tài khoản player trên hai trình duyệt, cùng nhập mã phòng.

## 5. Real-time – 3 phút

Admin bắt đầu. Player trả lời. Cho thấy:

- `ZINCRBY` tăng điểm.
- Top 10 đổi không tải lại.
- Hạng hiện tại đổi.

## 6. Redis command – 2 phút

```cmd
docker exec -it quizrank-redis redis-cli ZSCORE leaderboard:session:S001 U002
docker exec -it quizrank-redis redis-cli ZREVRANGE leaderboard:session:S001 0 9 WITHSCORES
docker exec -it quizrank-redis redis-cli ZRANK leaderboard:session:S001 U002
docker exec -it quizrank-redis redis-cli ZCARD leaderboard:session:S001
```

Mở `backend/src/services/leaderboard.service.js` và chứng minh không có `.sort()`.

## 7. Hiệu năng – 1 phút

Trình bày kết quả k6 đã chạy thật: request, tỷ lệ thành công, avg và p95.
