# MediGuide AI

MediGuide AI is an intelligent healthcare assistant that conducts **structured medical interviews**, analyzes symptoms using verified guidelines, and provides **personalized, safety-first guidance**. It generates **pre-consultation reports** that can help clinicians triage and prepare—improving early detection and access to reliable healthcare support, especially in underserved communities.

> **Disclaimer:** MediGuide AI is for informational and educational purposes only and is **not a substitute for professional medical advice, diagnosis, or treatment**. If you have urgent symptoms, seek emergency care immediately.

---

## Features

- **Structured interview flow** to capture symptoms consistently
- **Session storage** (SQLite) to save interview progress and status
- **Report generation & retrieval** for pre-consultation summaries
- **API endpoints** for sessions and reports (Express)
- **Vite + React** frontend with a Vite middleware dev server
- **Gemini integration-ready** via `GEMINI_API_KEY`

---

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Express (TypeScript)
- **Database:** SQLite (via `better-sqlite3`)
- **AI:** Google Gemini (`@google/genai`)
- **Styling:** Tailwind (Vite plugin)
- **Runtime/Tooling:** Node.js, TypeScript, `tsx`

---

## Project Structure

- `server.ts` — Express API + Vite middleware (dev) + static hosting (prod)
- `src/` — Frontend source code (React)
- `DEPLOYMENT.md` — Cloud deployment & security guidance
- `.env.example` — Environment variable template

---

## Getting Started (Local)

### Prerequisites
- **Node.js** (recommended: latest LTS)

### 1) Install dependencies
```bash
npm install
```

### 2) Configure environment variables
Create a `.env.local` file (or use your environment) and set:

- `GEMINI_API_KEY` — required for Gemini API calls

You can start from `.env.example`.

### 3) Run the app (development)
```bash
npm run dev
```

The server runs on:
- `http://localhost:3000`

---

## API

### Health check
- `GET /api/health` → `{ "status": "ok" }`

### Sessions
- `GET /api/sessions/:id` → returns stored session data
- `POST /api/sessions` → upserts a session  
  Body example:
  ```json
  { "id": "session-123", "data": { "answers": [] }, "status": "in_progress" }
  ```

### Reports
- `POST /api/reports` → stores a report  
- `GET /api/reports` → lists reports (latest first)
- `GET /api/reports/:sessionId` → fetch report by session

---

## Production Build

Build the frontend:
```bash
npm run build
```

In production mode, `server.ts` serves static files from `dist/`.

> Note: The `start` script currently runs `node server.ts`. Since `server.ts` is TypeScript, you may want to run a compiled output (or adjust the start script) depending on your deployment approach. See **DEPLOYMENT.md** for guidance.

---

## Deployment & Security

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for:
- Recommended cloud architecture (AWS example)
- Secrets management (avoid `.env` in production)
- TLS + encryption at rest
- Compliance considerations (HIPAA/GDPR)
- CI/CD suggestions

---

## Environment Variables

See [`.env.example`](./.env.example):

- `GEMINI_API_KEY` — Gemini API key (required)
- `APP_URL` — deployed app URL (used for hosted environments)

---

## License

No license is currently specified. If you intend others to use or contribute to this project, consider adding a license (e.g., MIT, Apache-2.0).
