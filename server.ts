import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "operational", 
      uptime: process.uptime(),
      engine: "Ensemble-v2.4",
      nodes: 4
    });
  });

  // Mock Camera Management API
  app.get("/api/cameras", (req, res) => {
    // In a real app, this would fetch from a DB
    res.json([
      { id: 'CAM-001', location: 'Broadway & 42nd St', status: 'active' },
      { id: 'CAM-002', location: '5th Ave & 59th St', status: 'active' },
      { id: 'CAM-003', location: 'Wall St & Water St', status: 'active' },
      { id: 'CAM-004', location: 'Lexington Ave & 86th St', status: 'inactive' },
    ]);
  });

  // System Configuration API
  app.get("/api/settings", (req, res) => {
    res.json({
      detectionSensitivity: 0.75,
      alertRecipients: ["emergency@city.gov"],
      autoAlert: true,
      retentionDays: 30
    });
  });

  app.post("/api/log-event", express.json(), (req, res) => {
    const event = req.body;
    console.log("Backend received event log:", event);
    res.status(201).json({ status: "logged", eventId: Math.random().toString(36).substr(2, 9) });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
