import express from "express";
import path from "path";
import dotenv from "dotenv";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { DB } from "./src/server/db.js";

// Load environment variables
dotenv.config();

// Import Routers
import authRouter from "./src/server/routes/auth.js";
import financeRouter from "./src/server/routes/finance.js";
import aiRouter from "./src/server/routes/ai.js";
import adminRouter from "./src/server/routes/admin.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable CORS for mobile WebViews and API calls
  app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
    credentials: true
  }));

  // Initialize database connection and data cache
  await DB.init();

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  app.use("/api/auth", authRouter);
  app.use("/api/finance", financeRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/admin", adminRouter);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Serve static assets or use Vite dev server
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`========================================`);
    console.log(`FinBuddy AI Server is online on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
    console.log(`========================================`);
  });
}

startServer().catch((err) => {
  console.error("Critical server startup failure:", err);
});
