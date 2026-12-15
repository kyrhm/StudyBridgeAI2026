@echo off
setlocal
cd /d "%~dp0frontend" || goto fail
where node >nul 2>nul
if errorlevel 1 (
  if not exist dist\index.html goto missing
  echo Node unavailable. Using the packaged frontend.
) else (
  node build.mjs --check
  if errorlevel 1 (
    if not exist node_modules\vite\bin\vite.js (
      call npm.cmd ci --no-audit --no-fund || goto fail
    )
    call npm.cmd run build || goto fail
  )
)
cd /d "%~dp0backend" || goto fail
set "PY=.venv\Scripts\python.exe"
"%PY%" -V >nul 2>nul
if errorlevel 1 (
  set "PY=.venv-studio\Scripts\python.exe"
  ".venv-studio\Scripts\python.exe" -V >nul 2>nul || py -3.12 -m venv .venv-studio || py -3.13 -m venv .venv-studio || python -m venv .venv-studio || goto fail
)
"%PY%" -c "from importlib.metadata import version;from pathlib import Path;assert all(version(n)==v for n,v in (s.split('==') for s in Path('requirements.txt').read_text().splitlines() if s.strip()))" >nul 2>nul
if errorlevel 1 (
  "%PY%" -m pip install -r requirements.txt || goto fail
)
echo Open http://127.0.0.1:8000 after startup. Press Ctrl+C to stop.
"%PY%" -m uvicorn main:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto fail
exit /b 0
:missing
echo Missing frontend. Install Node.js and npm to build the application.
:fail
echo Startup failed. Check Python 3.12 or 3.13, network access, port 8000 and the message above.
pause
exit /b 1
