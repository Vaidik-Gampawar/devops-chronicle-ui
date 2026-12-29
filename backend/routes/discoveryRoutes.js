const router = require("express").Router();
const Post = require("../models/Post");
const { requireDatabase } = require("../middleware/databaseMiddleware");
const { publishedFilter } = require("../lib/publication");
const { renderPage, postMeta, rss, sitemap } = require("../lib/seo");
const { renderSocialCard } = require("../lib/social-card");
const pageMeta = {
  "/commands": {
    title: "DevOps Command Library — CommitYard",
    description:
      "Search Linux, Git, Docker, and Kubernetes commands with explanations and official documentation.",
  },
  "/roadmap": {
    title: "DevOps Learning Roadmap — CommitYard",
    description:
      "Follow the published field notes from Linux and Git to containers, CI/CD, and cloud infrastructure.",
  },
  "/": {
    title: "CommitYard — DevOps Projects & Learning Journal",
    description:
      "Where ideas become builds. A DevOps journal by Vaidik Gampawar. Real experiments with Linux, containers, cloud infrastructure, and automation.",
  },
  "/blog": {
    title: "The Journal — CommitYard",
    description:
      "Practical notes, tutorials, and experiments from a personal DevOps learning journey.",
  },
  "/categories": {
    title: "Explore DevOps Topics — CommitYard",
    description:
      "Browse Linux, Docker, Kubernetes, CI/CD, cloud infrastructure, and automation notes.",
  },
  "/about": {
    title: "About Vaidik Gampawar — CommitYard",
    description:
      "Meet the engineer behind CommitYard and follow a journey of continuous learning.",
  },
  "/projects": {
    title: "Projects & Case Studies — CommitYard",
    description:
      "Architecture, deployment steps, failures, and lessons from real DevOps projects.",
  },
  "/series": {
    title: "Learning Series — CommitYard",
    description:
      "Follow ordered lessons through DevOps topics and track your progress on this device.",
  },
  "/saved": {
    title: "Your Saved Notes — CommitYard",
    description:
      "Your bookmarks and completed articles, stored privately on this device.",
  },
  "/documentation": {
    title: "Behind the Project — CommitYard",
    description:
      "The mission, architecture, and building blocks behind CommitYard.",
  },
};
for (const pathname of Object.keys(pageMeta))
  router.get(pathname, (req, res) => {
    try {
      res.type("html").send(renderPage({ ...pageMeta[pathname], pathname }));
    } catch {
      res
        .status(503)
        .send("The frontend build is not available. Run npm run build first.");
    }
  });
for (const [pathname, serialize, contentType] of [
  ["/rss.xml", rss, "application/rss+xml"],
  ["/sitemap.xml", sitemap, "application/xml"],
])
  router.get(pathname, requireDatabase, async (req, res) => {
    try {
      const posts = await Post.find(publishedFilter())
        .sort({ createdAt: -1 })
        .lean();
      res
        .set("Cache-Control", "public, max-age=0, s-maxage=60")
        .type(contentType)
        .send(serialize(posts));
    } catch {
      res
        .status(503)
        .type("text")
        .send("Discovery is temporarily unavailable.");
    }
  });
router.get("/api/og/:slug", requireDatabase, async (req, res) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      ...publishedFilter(),
    }).lean();
    if (!post) return res.sendStatus(404);
    res
      .set("Cache-Control", "public, max-age=0, s-maxage=3600")
      .type("png")
      .send(renderSocialCard(post.title, post.categories?.[0]));
  } catch {
    res.sendStatus(503);
  }
});
router.get(
  ["/blog/:slug", "/projects/:slug"],
  requireDatabase,
  async (req, res) => {
    try {
      const post = await Post.findOne({
        slug: req.params.slug,
        ...publishedFilter(),
      }).lean();
      if (!post)
        return res
          .status(404)
          .type("html")
          .send(
            renderPage({
              title: "Article not found — CommitYard",
              pathname: req.path,
            }),
          );
      res
        .set("Cache-Control", "no-store")
        .type("html")
        .send(renderPage(postMeta(post)));
    } catch {
      res
        .status(503)
        .type("text")
        .send(
          "The article is temporarily unavailable. Please try again later.",
        );
    }
  },
);
router.get("/series/:slug", requireDatabase, async (req, res) => {
  try {
    const post = await Post.findOne({
      "series.slug": req.params.slug,
      ...publishedFilter(),
    }).lean();
    if (!post) return res.sendStatus(404);
    res.type("html").send(
      renderPage({
        title: `${post.series.title} — CommitYard`,
        description: `Follow the ${post.series.title} learning series.`,
        pathname: `/series/${encodeURIComponent(req.params.slug)}`,
      }),
    );
  } catch {
    res.sendStatus(503);
  }
});
module.exports = router;
