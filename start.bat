@echo off
rem Double-click to start: installs dependencies on first run, then opens the app in your browser.
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing dependencies, this happens only once...
  call npm install
)
call npm run dev
