const path = require("node:path");
const express = require("express");
const cors = require("cors");

// Vercel must use its configured secrets, never a checked-in development file.
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });
}

const { requireDatabase } = require("./middleware/databaseMiddleware");
const app = express();
if (process.env.VERCEL) app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  if (
    (req.path.startsWith("/api/") && !req.path.startsWith("/api/og/")) ||
    req.path === "/app-shell.html"
  )
    res.set("X-Robots-Tag", "noindex, nofollow");
  next();
});
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", requireDatabase, (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ status: "ok", database: "connected" });
});

// The first request awaits connection; warm invocations reuse the connection.
app.use(
  [
    "/api/about",
    "/api/auth",
    "/api/posts",
    "/api/categories",
    "/api/tags",
    "/api/settings",
    "/api/operations",
    "/api/feedback",
  ],
  requireDatabase,
);

app.use("/api/about", require("./routes/aboutRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/tags", require("./routes/tagRoutes"));

app.use("/api/operations", require("./routes/operationsRoutes"));
app.use(express.static(path.join(__dirname, "../dist"), { index: false }));
app.use(require("./routes/discoveryRoutes"));

const PORT = process.env.PORT || 5000;
if (require.main === module && process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
