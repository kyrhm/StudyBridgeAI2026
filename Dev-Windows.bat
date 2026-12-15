@echo off
setlocal
cd /d "%~dp0frontend"
if not exist node_modules\vite\bin\vite.js call npm.cmd ci --no-audit --no-fund
if errorlevel 1 exit /b 1
call npm.cmd run dev -- --host localhost
