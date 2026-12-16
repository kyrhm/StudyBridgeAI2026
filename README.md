# StudyBridge AI
**Learn. Understand. Succeed.** · Ryze Hacks 2026

Study a French lecture in Arabic or English, keep the original terms in view, practice and follow a missed concept back to its source.

## Demo video
▶ [Watch the 2:39 walkthrough (StudyBridge-AI-Demo.mp4)](StudyBridge-AI-Demo.mp4)

## Windows quick start
Extract the entire archive into a writable directory. Install Python 3.12 with the Windows py launcher. Internet is required for initial dependency installation on a new computer. From PowerShell in the project directory run

```powershell
.\Start-Windows.bat
```

Open http://127.0.0.1:8000 in a regular browser profile. Stop the server with Ctrl+C. Four prepared demos run without registration or a provider key. Start with Computer Networks, choose Explore Live Demo, select AR for the explanation, then EN for the quiz. The landing preview is a separate DNS exercise.

## Linux / macOS quick start
```bash
./start.sh
```
Needs Python 3.12+ and Node.js 20+. Builds the frontend if sources changed, then serves http://127.0.0.1:8000.

## Guides
- [Windows and development](docs/Windows.md)
- [Features and scoring](docs/Features.md)
- [Architecture](docs/Architecture.md) and [API](docs/API.md)
- [Deployment](docs/Deployment.md)
- [Devpost, pitch, Q&A and AI disclosure](docs/Devpost.md)
- [Video script](docs/Video.md)
- [Verification, limitations and roadmap](docs/Testing.md)

Use demonstration or non-sensitive study material. Guest access is tied to the browser profile. Clearing site data can permanently remove access. Keep a private backup of backend/study.db with the server stopped. Never share the database, environment files, browser session token or uploaded content.

No external analytics or marketing integration. Live AI actions on personal documents require backend configuration and can incur costs. Verify educational content against the original pages.

