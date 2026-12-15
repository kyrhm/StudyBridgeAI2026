# Verification report · 15 December 2026

## Executed locally

- 10 backend unittest tests passed on Python 3.12 against temporary SQLite databases. Tests cover PDF text and page order, invalid PDFs, ownership checks, deletion, duplicate handling, renaming without changing content, four demo catalogs, quiz answer secrecy and scoring, card edits and intervals, adaptive evidence, invalid AI structure and mocked provider responses. Starlette emitted a TestClient deprecation warning. The original database was not opened for tests.
- npm run build completed using the offline Babel fallback. Node syntax checks passed. npm registry access was unavailable. A fresh npm ci, static TypeScript validation and the normal Vite build remain unverified.
- Edge automation passed at 375×812, 390×844, 768×1024, 1366×768, 1440×900 and 1920×1080. It exercised landing, dark mode, Arabic direction, French switching, summary, five-question quiz, map, exam planning, task completion, focus start/pause/reset, dashboard and text import. Tutor and card rating also ran at 1366×768. The script checks document overflow and page exceptions at capture points. Thirty full-page captures were saved. Selected desktop and mobile captures were inspected. This is not a complete accessibility audit.
- Start-Windows.bat served an HTTP 200 response identical to the compiled index on 127.0.0.1:8000 using a temporary database. The test harness could not stop the process tree and the test server was stopped separately. The existing venv had a missing Python host, so the local test used a separate 3.12 environment referencing installed package files. Clean-machine installation and public deployment were not tested.

## Reproduction

From backend with dependencies installed, run python -m unittest -v. From the root, run python tests/browser.py with the same Python environment, Playwright for Node resolvable via NODE_PATH and CHROMIUM set to a local Edge or Chromium executable. Port 8765 must be free. Tests create temporary databases and disable configuration file loading. Use only demo data for visual tests.

## Known limits and next work

- Interface localization is partial. Several tool labels, demo instructions, errors and planner details remain English. Arabic uses system fonts. Validate with native speakers and assistive technology.
- Reader shows extracted text. No OCR, PDF canvas, chapter detection, persistent annotations, full vocabulary dictionary or dedicated revision checklist. Printing uses the browser. Tutor output is plain text without rich Markdown, code highlighting or formula rendering.
- Short demos are glossary-based. Ten-question sets can reverse the question direction. There is no proctored exam mode, server-enforced deadline or exact incorrect-only retry. The practice timer is local. Card decks are course-based. No named deck editor or comprehensive session recap.
- Map labels depend on consistent topic names. Repeated questions can inflate confidence. Current recommendations use fixed rules. Improve with concept normalization, independent questions and longitudinal evaluation.
- Exam Rescue schedules one course at a time. No combined month calendar, cross-course optimization or background timer. Badges and XP derive from retained activities. No durable rewards ledger, full chart suite or course completion model. Offline use still requires the local server.
- No live provider calls, public authentication, distributed rate limiting, deployment, full browser compatibility matrix or load testing. Before wider release, validate live source grounding, strengthen prompt-injection safeguards, add migrations and backups for future schema changes, finish translation, type checks, code splitting and accessibility review.

