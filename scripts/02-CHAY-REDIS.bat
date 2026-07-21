@echo off
cd /d "%~dp0\.."
docker compose up -d redis redisinsight
docker compose ps
pause
