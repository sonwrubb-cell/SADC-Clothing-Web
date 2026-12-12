@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua tim thay Node.js. Vui long cai Node.js LTS truoc.
  pause
  exit /b 1
)
start "SADC CLOTHING" cmd /k "node server.js"
timeout /t 2 >nul
start http://localhost:5500
