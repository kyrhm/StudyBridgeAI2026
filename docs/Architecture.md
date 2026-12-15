# Architecture

React 18 and TypeScript use a state-driven shell in src/main.tsx. The guest token is generated with Web Crypto. api.ts supplies the session header and real XHR upload progress. i18n.tsx handles locale selection and navigation labels. Pages separate onboarding, dashboard, reader, quizzes, tutor, cards, planner and study tools. CSS variables define surfaces, contrast and spacing. Inter is local. Arabic uses system font fallbacks.

FastAPI serves frontend/dist after registering /api. PyMuPDF extracts selectable text per page, keeping page positions. SQLAlchemy stores owner hashes, document links and JSON payloads in the existing records table. New sheet and review kinds need no schema change. No destructive conversion is performed. Course deletion removes linked records under the same owner. Dashboard and mastery values are derived from stored events.

AI requests use overlapping passages. Questions and targeted practice rank chunks by term matching. Broad requests sample long documents. Pydantic checks response structure, answer bounds, distinct options, page membership and verbatim excerpts for summary points. Page membership cannot prove that a paraphrase is correct. The provider receives selected passages, settings, questions and recent chat context. Prepared demos use local catalog data and bypass the provider. Saved non-demo sheets are reused on matching options. Clear the course to remove cached server resources.

Local browser storage holds preferences, chat, plan, timer history and guest access. The server stores imported text, quizzes, cards and generated sheets in plaintext. This design assumes a trusted single-user device. Shared profiles share access. The app does not upload original PDF bytes to the model.

