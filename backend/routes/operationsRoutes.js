const router = require("express").Router();
const mongoose = require("mongoose");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter } = require("../middleware/loginLimiter");
const { collectBackup, packBackup } = require("../lib/backup");
router.use(protect);
router.get("/status", async (req, res) => {
  res.json({
    database:
      mongoose.connection.readyState === 1 ? "connected" : "unavailable",
    backup: {
      mode: "encrypted-download-or-local-schedule",
      remoteStorage: false,
    },
    monitor: { healthEndpoint: "/api/health", localScheduleAvailable: true },
    publishing: { mode: "publish-on-read", backgroundJobs: false },
  });
});
router.post("/backup", loginLimiter, async (req, res) => {
  if (
    typeof req.body.passphrase !== "string" ||
    req.body.passphrase.length < 16
  )
    return res
      .status(400)
      .json({
        message: "Choose a backup passphrase of at least 16 characters.",
      });
  try {
    const manifest = await collectBackup(mongoose.connection.db);
    const backup = await packBackup(manifest, req.body.passphrase);
    if (backup.length > 4 * 1024 * 1024)
      return res
        .status(413)
        .json({
          message: "Use the local backup command for exports larger than 4 MB.",
        });
    res
      .set(
        "Content-Disposition",
        `attachment; filename="chronicle-${new Date().toISOString().slice(0, 10)}.dcb"`,
      )
      .type("application/octet-stream")
      .send(backup);
  } catch {
    res
      .status(500)
      .json({
        message: "Backup export failed. Please try the local backup command.",
      });
  }
});
module.exports = router;
