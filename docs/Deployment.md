# Deployment notes

This release targets local Windows demos. For a private staging installation install pinned Python requirements, build the frontend with npm ci and npm run build, then run python -m uvicorn main:app --host 127.0.0.1 --port 8000 from backend. Use persistent private storage for SQLite and test restore procedures before upgrading. Keep backend configuration outside the web root. Serve only frontend/dist.

Before opening a public service add authenticated accounts, per-user authorization, quotas, distributed throttling, TLS, trusted proxy settings, restricted origins, upload isolation, database migrations and privacy controls. Avoid request-body and session logging. Review institutional consent and retention rules before processing student material. No deployment is included.

