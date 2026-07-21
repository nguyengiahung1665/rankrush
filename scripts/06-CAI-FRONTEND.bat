@echo off
cd /d "%~dp0\..\frontend"
if not exist .env copy .env.example .env
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm install
pause
