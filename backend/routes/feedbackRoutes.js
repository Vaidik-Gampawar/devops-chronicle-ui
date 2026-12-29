const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const {
  validateFeedback,
  feedbackLimiter,
  submitFeedback,
  getFeedback,
} = require("../controllers/feedbackController");
router.get("/", protect, getFeedback);
router.post("/:slug", validateFeedback, feedbackLimiter, submitFeedback);
module.exports = router;
