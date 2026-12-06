import express from "express";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { audit, validateCall } from "./audit.js";

const app = express();
app.disable("x-powered-by");

// Keep browser responses private and make it harder to embed the app elsewhere.
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
    "Content-Security-Policy":
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
  });
  next();
});

// Same-origin requests work by default. Add exact extra origins only when needed.
// This is a browser policy, not a replacement for login or access control.
app.use("/api", (req, res, next) => {
  res.vary("Origin");
  const origin = req.get("Origin");
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const sameOrigin = origin === `${req.protocol}://${req.get("host")}`;
  if (origin && !sameOrigin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: "Origin is not allowed" });
  }
  if (origin && !sameOrigin) {
    res.set("Access-Control-Allow-Origin", origin);
  }
  if (req.method === "OPTIONS" && origin) {
    const requested = req.get("Access-Control-Request-Method");
    const headers = (req.get("Access-Control-Request-Headers") || "")
      .toLowerCase()
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (
      !["GET", "POST"].includes(requested) ||
      headers.some((x) => x !== "content-type")
    ) {
      return res
        .status(403)
        .json({ error: "Preflight request is not allowed" });
    }
    res.set("Access-Control-Allow-Methods", "GET, POST");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  next();
});

// Reject large or malformed JSON before it reaches the audit engine.
app.use(express.json({ limit: "1mb", strict: true }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.post("/api/audit", (req, res, next) => {
  try {
    validateCall(req.body);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  try {
    res.json(audit(req.body));
  } catch (err) {
    next(err);
  }
});
app.all(["/api/health", "/api/audit"], (_req, res) =>
  res.status(405).json({ error: "Method not allowed" }),
);
app.use("/api", (_req, res) =>
  res.status(404).json({ error: "API endpoint not found" }),
);

// Serve the built interface and let it handle its own navigation.
app.use(express.static(path.resolve("dist"), { index: false }));
app.get("*", (_req, res) => res.sendFile(path.resolve("dist/index.html")));

// Return safe messages to clients instead of internal error details.
app.use((err, _req, res, _next) => {
  if (err.type === "entity.too.large")
    return res.status(413).json({ error: "Request too large" });
  if (err instanceof SyntaxError && "body" in err)
    return res.status(400).json({ error: "Invalid JSON" });
  res.status(500).json({ error: "Internal server error" });
});

// Importing this file for a test must not start another server.
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, process.env.HOST || "127.0.0.1", () =>
    console.log(`Callguard available at http://127.0.0.1:${port}`),
  );
}
export default app;
