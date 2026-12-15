# StudyBridge AI — Learn. Understand. Succeed.

## Inspiration
A student can understand the idea behind a networking protocol in Arabic, read its definition in French, and still need to answer an exam question in English. Each switch costs time, especially when the source is a long lecture.

## What we built
StudyBridge AI keeps French source text next to an explanation in the learner’s chosen language. A student can save a difficult term, answer a quiz and follow a missed concept back to the page that explains it. The Knowledge Gap Map separates untested concepts from repeated errors and shows the answers behind each recommendation. Exam Rescue uses this evidence to prioritize limited study time.

## Implementation
React and TypeScript connect to FastAPI. PyMuPDF preserves page positions, SQLite stores practice history and a configurable OpenAI integration returns validated JSON for uploaded materials. The server grades quizzes. Four labeled, prewritten courses support a repeatable demonstration without an API key. These examples illustrate the workflow. They do not measure learning gains.

## Short pitch
Imagine learning computer science in three languages at once. StudyBridge lets you read a French course, understand it in Arabic and test yourself in English. When you miss a question, the map shows the evidence, the page to revisit and a way to practice again. That gives a student with twenty minutes before class a concrete place to start.

## Judge questions

**How is progress measured?** Each submitted answer contributes to one topic. The map reports counts, recent answers and explicit thresholds. A single lucky guess cannot turn a node green.

**Why keep the original terms?** Students need to recognize the lecturer’s vocabulary in assessments. Source quotes stay visible beside explanations.

**What works offline?** With the local server and dependencies installed, prepared courses, practice, stored resources and planning run without an AI connection. Novel AI generation requires connectivity.

**What is the biggest technical risk?** A valid page reference does not guarantee the answer is correct. Students can inspect the source. The next evaluation would compare generated answers with teacher annotations.

**How would you establish impact?** Pilot with multilingual students, compare delayed recall on unseen questions and track time to locate a misunderstood concept. No such study has been conducted yet.

**Is this safe to share publicly?** The current version is for trusted local use. Public deployment needs real accounts, access controls, retention policies and independent security review.

## AI development disclosure
OpenAI Codex assisted with code, interface design, educational examples, tests and documentation. The application can use OpenAI for live study tasks. During this revision provider behavior was tested with mocks, with no paid model calls. Demo explanations and question banks are predefined. Quiz choices are shuffled locally by the server. Course examples should receive educator review before classroom adoption.

