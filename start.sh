#!/usr/bin/env bash
# StudyBridge AI · Linux / macOS launcher (builds the frontend if needed, then serves on :8000)
set -euo pipefail
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1; then
  (cd frontend && { node build.mjs --check || { [ -x node_modules/.bin/vite ] || npm ci --no-audit --no-fund; npm run build; }; })
elif [ ! -f frontend/dist/index.html ]; then
  echo "Node.js is required to build the frontend." >&2; exit 1
fi
cd backend
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -c "import fastapi, pymupdf, sqlalchemy" 2>/dev/null || .venv/bin/pip install -r requirements.txt
echo "Open http://127.0.0.1:8000  (Ctrl+C to stop)"
exec .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port "${PORT:-8000}"
