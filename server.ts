import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("mediguide.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    data TEXT,
    status TEXT,
    created_at INTEGER,
    updated_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    session_id TEXT,
    data TEXT,
    created_at INTEGER,
    FOREIGN KEY(session_id) REFERENCES sessions(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/sessions/:id", (req, res) => {
    const session = db.prepare("SELECT * FROM sessions WHERE id = ?").get(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(JSON.parse(session.data));
  });

  app.post("/api/sessions", (req, res) => {
    const { id, data, status } = req.body;
    const now = Date.now();
    db.prepare(`
      INSERT OR REPLACE INTO sessions (id, data, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, JSON.stringify(data), status, now, now);
    res.json({ success: true });
  });

  app.post("/api/reports", (req, res) => {
    const report = req.body;
    const now = Date.now();
    db.prepare(`
      INSERT INTO reports (id, session_id, data, created_at)
      VALUES (?, ?, ?, ?)
    `).run(report.id, report.sessionId, JSON.stringify(report), now);
    res.json({ success: true });
  });

  app.get("/api/reports", (req, res) => {
    const reports = db.prepare("SELECT * FROM reports ORDER BY created_at DESC").all();
    res.json(reports.map(r => JSON.parse(r.data)));
  });

  app.get("/api/reports/:sessionId", (req, res) => {
    const report = db.prepare("SELECT * FROM reports WHERE session_id = ?").get(req.params.sessionId);
    if (!report) return res.status(404).json({ error: "Report not found" });
    res.json(JSON.parse(report.data));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
