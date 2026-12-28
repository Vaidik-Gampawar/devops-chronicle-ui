const { createHash } = require("node:crypto");
const AuthLimit = require("../models/AuthLimit");
const WINDOW_MS = 15 * 60 * 1000;
async function loginLimiter(req, res, next) {
  const now = Date.now();
  const bucket = Math.floor(now / WINDOW_MS);
  const identity = createHash("sha256")
    .update(req.ip || req.socket.remoteAddress || "unknown")
    .digest("hex");
  try {
    const results = await Promise.all(
      [
        ["global", 100],
        [identity, 10],
      ].map(async ([key, limit]) => {
        const record = await AuthLimit.findOneAndUpdate(
          { _id: `${key}:${bucket}` },
          {
            $inc: { count: 1 },
            $setOnInsert: { expiresAt: new Date((bucket + 2) * WINDOW_MS) },
          },
          { upsert: true, new: true },
        );
        return record.count > limit;
      }),
    );
    if (results.some(Boolean)) {
      res.set(
        "Retry-After",
        String(Math.ceil(((bucket + 1) * WINDOW_MS - now) / 1000)),
      );
      return res
        .status(429)
        .json({
          message: "Too many sign-in attempts. Please try again later.",
        });
    }
    next();
  } catch {
    res.status(503).json({ message: "Sign-in is temporarily unavailable." });
  }
}
module.exports = { loginLimiter, WINDOW_MS };
