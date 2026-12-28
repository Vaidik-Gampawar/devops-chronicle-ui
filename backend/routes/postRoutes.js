const router = require("express").Router();
const controller = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
router.get("/stats", protect, controller.getStats);
router.get("/admin", protect, controller.getAdminPosts);
router.get("/", controller.getPosts);
router.get("/:slug", controller.getPostBySlug);
router.post("/", protect, controller.createPost);
router.get("/:id/revisions", protect, controller.getRevisions);
router.post(
  "/:id/revisions/:revisionId/restore",
  protect,
  controller.restoreRevision,
);
router.put("/:id", protect, controller.updatePost);
router.delete("/:id", protect, controller.deletePost);
module.exports = router;
