# Chạy QuizRank bằng VS Code

## Yêu cầu
- Node.js 22 LTS
- Visual Studio Code

## Chạy dự án

```powershell
cd "D:\duong-dan\QuizRank-VSCode"
npm install
npm run dev
```

Mở http://localhost:5173

## Build kiểm tra

```powershell
npm run build
npm run preview
```

Mở http://localhost:4173

## Các file thường sửa
- `src/App.tsx`: điều hướng giữa các màn hình prototype
- `src/index.css`: màu sắc, font, animation
- `src/components/Header.tsx`: thanh menu
- `src/pages/*.tsx`: từng màn hình chức năng
