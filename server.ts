import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Support JSON payload parsing up to 50MB
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Routes - Google API proxy
  app.all("/api/google-proxy", async (req, res) => {
    try {
      const targetUrl = req.query.url as string;
      if (!targetUrl) {
        res.status(400).json({ error: "Missing url query parameter" });
        return;
      }

      // Allow list Google API endpoints
      if (!targetUrl.startsWith("https://www.googleapis.com/") && 
          !targetUrl.startsWith("https://sheets.googleapis.com/")) {
        res.status(400).json({ error: "Invalid proxy target URL. Only Google API endpoints are allowed." });
        return;
      }

      const authHeader = req.headers["authorization"];
      if (!authHeader) {
        res.status(401).json({ error: "Missing Authorization header" });
        return;
      }

      const fetchOptions: RequestInit = {
        method: req.method,
        headers: {
          "Authorization": authHeader,
        },
      };

      const contentType = req.headers["content-type"];
      if (contentType) {
        (fetchOptions.headers as Record<string, string>)["Content-Type"] = contentType;
      }

      // Forward request body if present
      if (req.method !== "GET" && req.method !== "HEAD") {
        if (req.body && typeof req.body === "object" && Object.keys(req.body).length > 0) {
          fetchOptions.body = JSON.stringify(req.body);
        } else if (req.body && typeof req.body !== "object") {
          fetchOptions.body = req.body;
        }
      }

      const response = await fetch(targetUrl, fetchOptions);
      const dataText = await response.text();

      res.status(response.status);

      const resContentType = response.headers.get("content-type");
      if (resContentType) {
        res.setHeader("content-type", resContentType);
      }

      try {
        const dataJson = JSON.parse(dataText);
        res.json(dataJson);
      } catch {
        res.send(dataText);
      }
    } catch (error: any) {
      console.error("Error in google-proxy:", error);
      res.status(500).json({ error: error.message || "Internal proxy error" });
    }
  });

  app.get("/api/drive-image", async (req, res) => {
    try {
      const fileId = req.query.fileId as string;
      const token = req.query.token as string;
      if (!fileId || !token) {
        res.status(400).send("Missing fileId or token");
        return;
      }
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        res.status(response.status).send("Failed to fetch image from Google Drive");
        return;
      }
      const contentType = response.headers.get("content-type") || "image/jpeg";
      res.setHeader("Content-Type", contentType);
      
      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (error: any) {
      console.error("Error in drive-image proxy:", error);
      res.status(500).send(error.message);
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
