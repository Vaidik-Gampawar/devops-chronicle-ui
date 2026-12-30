const fs = require("node:fs");
const path = require("node:path");
// Vercel serves existing files before rewrites. Keep the runtime template away
// from /index.html so / is handled by Express and returns public HTML content.
fs.renameSync(
  path.join(__dirname, "../dist/index.html"),
  path.join(__dirname, "../dist/app-shell.html"),
);
console.log("Prepared the server-rendered application shell.");
