@echo off
chcp 65001 >nul
set MODEL=qwen2.5:3b

echo ========================================
echo CAI MO HINH TRO LY CUC BO
echo ========================================
where ollama >nul 2>nul
if errorlevel 1 (
  echo Chua tim thay Ollama.
  echo Hay tai va cai Ollama cho Windows, sau do mo lai Terminal.
  echo https://ollama.com/download/windows
  pause
  exit /b 1
)

echo Dang tai %MODEL% ...
ollama pull %MODEL%
if errorlevel 1 (
  echo Tai mo hinh that bai.
  pause
  exit /b 1
)

echo.
echo Da cai xong %MODEL%.
echo Chay file 09-KIEM-TRA-TRO-LY-CUC-BO.bat de kiem tra.
pause
