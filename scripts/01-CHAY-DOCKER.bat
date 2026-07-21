@echo off
cd /d "%~dp0\.."
docker compose up -d --build
if errorlevel 1 pause & exit /b 1
echo.
echo Dang seed du lieu Redis...
docker compose exec backend npm run seed
if errorlevel 1 pause & exit /b 1
echo.
echo Frontend: http://localhost:8080
echo API: http://localhost:5000/api/health
echo Redis Insight: http://localhost:5540
pause
