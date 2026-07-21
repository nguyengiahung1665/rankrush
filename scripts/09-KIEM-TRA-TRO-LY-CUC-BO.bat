@echo off
chcp 65001 >nul
set MODEL=qwen2.5:3b

echo ========================================
echo KIEM TRA TRO LY CUC BO
echo ========================================
where ollama >nul 2>nul
if errorlevel 1 (
  echo Chua tim thay lenh ollama.
  pause
  exit /b 1
)

echo Phien ban:
ollama --version

echo.
echo Danh sach mo hinh:
ollama list

echo.
echo Kiem tra dich vu:
curl --silent --fail http://127.0.0.1:11434/api/tags >nul
if errorlevel 1 (
  echo Dich vu chua san sang. Hay mo Ollama tu Start Menu.
  pause
  exit /b 1
)

echo Dich vu dang hoat dong.
echo.
echo Thu tao noi dung ngan:
ollama run %MODEL% "Tra loi dung mot tu: SAN_SANG"
echo.
pause
