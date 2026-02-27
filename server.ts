import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("lendlocal.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    location TEXT NOT NULL,
    amount REAL NOT NULL,
    interest_rate REAL NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/listings", (req, res) => {
    const { location, role } = req.query;
    let query = "SELECT * FROM listings WHERE 1=1";
    const params = [];

    if (location) {
      query += " AND location = ?";
      params.push(location);
    }
    if (role) {
      query += " AND role = ?";
      params.push(role);
    }

    query += " ORDER BY created_at DESC";
    const listings = db.prepare(query).all(...params);
    res.json(listings);
  });

  app.post("/api/listings", (req, res) => {
    const { name, role, location, amount, interest_rate, description } = req.body;
    const stmt = db.prepare(`
      INSERT INTO listings (name, role, location, amount, interest_rate, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name, role, location, amount, interest_rate, description);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/locations", (req, res) => {
    const locations = db.prepare("SELECT DISTINCT location FROM listings").all();
    res.json(locations.map(l => (l as any).location));
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(vite.middlewares);

    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith("/api")) return next();
      
      try {
        let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // Production mode: serve static files from dist
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      if (req.originalUrl.startsWith("/api")) return res.status(404).json({ error: "Not found" });
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
