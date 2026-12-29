const { createHash } = require("node:crypto");
const Feedback = require("../models/ArticleFeedback");
const Post = require("../models/Post");
const AuthLimit = require("../models/AuthLimit");
const { publishedFilter } = require("../lib/publication");
const WINDOW = 60 * 60 * 1000;
const YEAR = 365 * 24 * WINDOW;
let indexSetup;
function ensureFeedbackIndexes() {
  if (!indexSetup)
    indexSetup = (async () => {
      await Feedback.createIndexes();
      await AuthLimit.createIndexes();
    })().catch((error) => {
      indexSetup = undefined;
      throw error;
    });
  return indexSetup;
}
function validateFeedback(req, res, next) {
  const { clientId, value } = req.body || {};
  if (
    typeof req.params.slug !== "string" ||
    !/^[a-zA-Z0-9_-]{1,199}$/.test(req.params.slug) ||
    typeof clientId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      clientId,
    ) ||
    !["yes", "no"].includes(value)
  )
    return res
      .status(400)
      .json({ message: "Choose yes or no with a valid browser feedback ID." });
  next();
}
async function feedbackLimiter(req, res, next) {
  const now = Date.now();
  const bucket = Math.floor(now / WINDOW);
  const identity = createHash("sha256")
    .update(`${bucket}:${req.ip || req.socket?.remoteAddress || "unknown"}`)
    .digest("hex");
  try {
    await ensureFeedbackIndexes();
    const limited = await Promise.all(
      [
        [identity, 30],
        ["global", 300],
      ].map(async ([key, limit]) => {
        const row = await AuthLimit.findOneAndUpdate(
          { _id: `feedback:${key}:${bucket}` },
          {
            $inc: { count: 1 },
            $setOnInsert: { expiresAt: new Date((bucket + 2) * WINDOW) },
          },
          { upsert: true, returnDocument: "after" },
        );
        return row.count > limit;
      }),
    );
    if (limited.some(Boolean)) {
      res.set(
        "Retry-After",
        String(Math.ceil(((bucket + 1) * WINDOW - now) / 1000)),
      );
      return res.status(429).json({
        message: "Feedback is busy right now. Please try again later.",
      });
    }
    next();
  } catch {
    return res
      .status(503)
      .json({ message: "Feedback is temporarily unavailable." });
  }
}
async function submitFeedback(req, res) {
  res.set("Cache-Control", "no-store");
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      ...publishedFilter(),
    })
      .select("_id")
      .lean();
    if (!post)
      return res.status(404).json({ message: "Published article not found." });
    // Cold starts must ensure retention indexes after the database connects.
    await ensureFeedbackIndexes();
    const id = createHash("sha256")
      .update(`${post._id}:${req.body.clientId.toLowerCase()}`)
      .digest("hex");
    const update = {
      $set: {
        post: post._id,
        value: req.body.value,
        expiresAt: new Date(Date.now() + YEAR),
      },
    };
    try {
      await Feedback.findOneAndUpdate({ _id: id }, update, {
        upsert: true,
        runValidators: true,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      await Feedback.updateOne({ _id: id }, update, { runValidators: true });
    }
    return res.json({ value: req.body.value });
  } catch {
    return res
      .status(503)
      .json({ message: "Couldn’t save feedback. Please try again." });
  }
}
async function getFeedback(req, res) {
  try {
    await ensureFeedbackIndexes();
    const groups = await Feedback.aggregate([
      { $match: { expiresAt: { $gt: new Date() } } },
      {
        $group: {
          _id: "$post",
          yes: { $sum: { $cond: [{ $eq: ["$value", "yes"] }, 1, 0] } },
          no: { $sum: { $cond: [{ $eq: ["$value", "no"] }, 1, 0] } },
          updatedAt: { $max: "$updatedAt" },
        },
      },
      { $sort: { updatedAt: -1 } },
      { $limit: 100 },
    ]);
    const posts = await Post.find({ _id: { $in: groups.map((g) => g._id) } })
      .select("title slug kind")
      .lean();
    return res.json(
      groups.map((g) => {
        const post = posts.find((p) => String(p._id) === String(g._id));
        return {
          title: post?.title || "Removed article",
          slug: post?.slug || "",
          yes: g.yes,
          no: g.no,
        };
      }),
    );
  } catch {
    return res.status(503).json({ message: "Couldn’t load article feedback." });
  }
}
module.exports = {
  validateFeedback,
  feedbackLimiter,
  submitFeedback,
  getFeedback,
};
