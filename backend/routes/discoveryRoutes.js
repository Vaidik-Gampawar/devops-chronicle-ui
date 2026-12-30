const router = require("express").Router();
const Post = require("../models/Post");
const Profile = require("../models/AboutProfile");
const { requireDatabase } = require("../middleware/databaseMiddleware");
const { publishedFilter } = require("../lib/publication");
const { listOptions, summarizePost } = require("../lib/post-list");
const { publicCategories } = require("../lib/categories");
const {
  renderPage,
  postMeta,
  rss,
  sitemap,
  seo,
  escapeHtml: e,
} = require("../lib/seo");
const html = require("../lib/public-html");
const { renderSocialCard } = require("../lib/social-card");
const commands = require("../../shared/commands.json");
const queryOf = (req) =>
  new URLSearchParams(req.originalUrl.split("?")[1] || "");
function unavailable(res, error) {
  console.error("Public page unavailable", { errorName: error.name });
  return res
    .set("Retry-After", "60")
    .status(503)
    .type("html")
    .send(
      "<h1>CommitYard is temporarily unavailable.</h1><p>Please try again shortly.</p>",
    );
}
async function sendPage(res, meta, content, status = 200) {
  const shared = await seo();
  const body = html.shell(meta, content, shared);
  res.set("Cache-Control", "no-store");
  if (meta.noIndex || process.env.VERCEL_ENV === "preview")
    res.set("X-Robots-Tag", "noindex, follow");
  return res
    .status(status)
    .type("html")
    .send(await renderPage({ ...meta, body }));
}
const seed = (key, data) => ({ key, data });
const items = (posts) =>
  posts.map((post) => ({
    name: post.title,
    url: require("../lib/seo").postPath(post),
  }));
async function allPosts() {
  return (
    await Post.find(publishedFilter()).sort({ createdAt: -1, _id: -1 }).lean()
  ).map(summarizePost);
}
async function loadPage({
  page = 1,
  limit = 9,
  category = "",
  search = "",
  kind = "",
}) {
  const options = listOptions({
    page: String(page),
    limit: String(limit),
    category,
    search,
    kind,
    summary: "1",
  });
  const total = await Post.countDocuments(options.query);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const rows = await Post.find(options.query)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
  return { posts: rows.map(summarizePost), page, limit, total, totalPages };
}
const pageSeed = (data, category = "", search = "", kind = "") =>
  seed(["postPage", data.page, data.limit, category, search, kind], data);
router.use((req, res, next) => {
  if (
    req.path.length > 1 &&
    req.path.endsWith("/") &&
    !req.path.startsWith("/api/")
  )
    return res.redirect(
      308,
      req.path.replace(/\/+$/, "") +
        (req.originalUrl.includes("?")
          ? "?" + req.originalUrl.split("?")[1]
          : ""),
    );
  next();
});
router.get("/index.html", (req, res) => res.redirect(308, "/"));
router.get(
  ["/commands", "/documentation", "/saved", "/admin"],
  async (req, res) => {
    try {
      const shared = await seo();
      const pathname = req.path.toLowerCase();
      if (req.path !== pathname) return res.redirect(308, pathname);
      const query = queryOf(req);
      query.delete("page");
      const meta = shared.collectionMeta(pathname, query);
      let content = html.intro(meta);
      if (pathname === "/commands") {
        const term = (query.get("q") || "")
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        const topic = query.get("topic") || "";
        const entries = commands.filter(
          (c) =>
            (!topic || c.topic === topic) &&
            term.every((t) =>
              `${c.title} ${c.command} ${c.description} ${c.topic}`
                .toLowerCase()
                .includes(t),
            ),
        );
        meta.items = entries.map((c) => ({
          name: c.title,
          url: `/commands#${c.id}`,
        }));
        content += `<div class="command-grid">${entries.map((c) => `<article class="command-card" id="${e(c.id)}"><span class="eyebrow">${e(c.topic)}</span><h2>${e(c.title)}</h2><pre><code>${e(c.command)}</code></pre><p>${e(c.description)}</p>${c.note ? `<p>${e(c.note)}</p>` : ""}<a href="${e(c.docs)}">Official documentation</a></article>`).join("")}</div>`;
      } else if (pathname === "/documentation")
        content +=
          '<h2>The building blocks.</h2><p>A React and TypeScript frontend, with an Express API and MongoDB database.</p><p><a href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui">Explore the source</a></p>';
      else
        content +=
          "<p>This page needs JavaScript for its private, interactive features.</p>";
      return await sendPage(res, meta, content);
    } catch (error) {
      return unavailable(res, error);
    }
  },
);
router.get(
  ["/", "/blog", "/categories", "/about", "/projects", "/series", "/roadmap"],
  requireDatabase,
  async (req, res) => {
    try {
      const shared = await seo();
      const pathname = req.path.toLowerCase();
      if (req.path !== pathname) return res.redirect(308, pathname);
      const query = queryOf(req);
      const meta = shared.collectionMeta(pathname, query);
      meta.seeds = [];
      let content = html.intro(meta);
      if (pathname === "/") {
        const [recent, projects, categories, profile] = await Promise.all([
          loadPage({ limit: 4 }),
          loadPage({ limit: 1, kind: "project" }),
          publicCategories(),
          Profile.findOne().lean(),
        ]);
        meta.items = items(recent.posts);
        meta.seeds = [
          pageSeed(recent),
          pageSeed(projects, "", "", "project"),
          seed(["categories"], categories),
          ...(profile ? [seed(["aboutProfile"], profile)] : []),
        ];
        const startingPoints = require("../../shared/start-here.json");
        content += `<section aria-labelledby="start-here-title"><h2 id="start-here-title">Start with one small step.</h2><p>Pick a starting point. Open a note. Try something out.</p><ol>${startingPoints.map((point) => `<li><h3><a href="${e(point.url)}">${e(point.title)}</a></h3><p>${e(point.description)}</p></li>`).join("")}</ol><a href="/roadmap">See the full roadmap</a></section>`;
        content +=
          "<h2>Fresh from the terminal.</h2>" +
          html.postList(recent.posts) +
          `<h2>Explore DevOps topics</h2><ul>${categories.map((c) => `<li><a href="${e(shared.topicPath(c))}">${e(c.name)}</a> — ${e(c.description)}</li>`).join("")}</ul><p><a href="/blog">All field notes</a></p>`;
      } else if (pathname === "/blog") {
        const page = Math.max(1, Math.floor(Number(query.get("page"))) || 1);
        if (page > 100000)
          return await sendPage(
            res,
            {
              title: "Page not found — CommitYard",
              pathname: "/blog",
              heading: "Page not found.",
              noIndex: true,
            },
            '<h1>Page not found.</h1><a href="/blog">Explore the journal</a>',
            404,
          );
        const category = query.get("category") || "",
          search = (query.get("q") || "").trim();
        const [data, categories] = await Promise.all([
          loadPage({ page, category, search }),
          publicCategories(),
        ]);
        if (page > data.totalPages)
          return await sendPage(
            res,
            {
              title: "Page not found — CommitYard",
              pathname: meta.pathname,
              noIndex: true,
            },
            '<h1>Page not found.</h1><a href="/blog">Explore the journal</a>',
            404,
          );
        meta.items = items(data.posts);
        meta.seeds = [
          pageSeed(data, category, search),
          seed(["categories"], categories),
        ];
        content +=
          html.postList(data.posts) +
          html.pagination("/blog", page, data.totalPages, query);
      } else if (pathname === "/categories") {
        const categories = await publicCategories();
        meta.seeds = [seed(["categories"], categories)];
        meta.items = categories.map((c) => ({
          name: c.name,
          url: shared.topicPath(c),
        }));
        content += `<div class="server-post-list">${categories.map((c) => `<article><h2><a href="${e(shared.topicPath(c))}">${e(c.name)}</a></h2><p>${e(c.description)}</p><p>${c.count} entries</p></article>`).join("")}</div>`;
      } else if (pathname === "/about") {
        const profile = await Profile.findOne().lean();
        if (profile) {
          meta.seeds = [seed(["aboutProfile"], profile)];
          content = html.intro({ ...meta, lede: profile.bio });
          content += `<section><h2>${e(profile.name)}</h2><p>${e(profile.role)}</p><h2>In my toolbox</h2><ul>${(profile.skills || []).map((s) => `<li>${e(s.name)}</li>`).join("")}</ul>${(profile.journey || []).map((j) => `<section><h2>${e(j.title)}</h2><p>${e(j.date)}</p><p>${e(j.description)}</p></section>`).join("")}</section>`;
        }
      } else {
        const posts = await allPosts();
        meta.seeds = [seed(["publishedPosts"], posts)];
        let selected = posts;
        if (pathname === "/projects") {
          selected = posts.filter((p) => p.kind === "project");
          content +=
            '<h2>The journal is a build, too.</h2><p>CommitYard connects React and TypeScript to an Express API and MongoDB Atlas.</p><p><a href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui">Explore the source</a></p>';
        }
        if (pathname === "/series") {
          const groups = [
            ...new Map(
              posts
                .filter((p) => p.series?.slug)
                .map((p) => [p.series.slug, p.series.title]),
            ).entries(),
          ];
          meta.noIndex = !groups.length;
          meta.items = groups.map(([slug, name]) => ({
            name,
            url: `/series/${encodeURIComponent(slug)}`,
          }));
          content += groups.length
            ? `<ul>${groups.map(([slug, title]) => `<li><a href="/series/${encodeURIComponent(slug)}">${e(title)}</a></li>`).join("")}</ul>`
            : "<p>The first series is taking shape.</p>";
          selected = [];
        }
        if (pathname === "/roadmap")
          selected = [...posts].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
          );
        if (pathname !== "/series") meta.items = items(selected);
        content += html.postList(selected);
      }
      return await sendPage(res, meta, content);
    } catch (error) {
      return unavailable(res, error);
    }
  },
);
router.get("/topics/:slug", requireDatabase, async (req, res) => {
  try {
    const shared = await seo();
    const categories = await publicCategories();
    const category = categories.find(
      (c) =>
        c.slug === req.params.slug ||
        shared.topicSlug(c.name) === req.params.slug,
    );
    if (!category)
      return await sendPage(
        res,
        {
          title: "Topic not found — CommitYard",
          pathname: req.path,
          noIndex: true,
        },
        '<h1>Topic not found.</h1><a href="/categories">Explore topics</a>',
        404,
      );
    const query = queryOf(req);
    const page = Math.max(1, Math.floor(Number(query.get("page"))) || 1);
    if (req.path !== shared.topicPath(category))
      return res.redirect(
        308,
        shared.topicPath(category) + (page > 1 ? `?page=${page}` : ""),
      );
    if (page > 100000)
      return await sendPage(
        res,
        {
          title: "Page not found — CommitYard",
          pathname: req.path,
          noIndex: true,
        },
        "<h1>Page not found.</h1>",
        404,
      );
    const data = await loadPage({ page, category: category.name });
    const meta = shared.topicMeta(category, page);
    if (page > data.totalPages)
      return await sendPage(
        res,
        { ...meta, noIndex: true },
        "<h1>Page not found.</h1>",
        404,
      );
    meta.items = items(data.posts);
    meta.seeds = [
      seed(["categories"], categories),
      pageSeed(data, category.name),
    ];
    return await sendPage(
      res,
      meta,
      html.intro({ ...meta, lede: category.description }) +
        html.postList(data.posts) +
        (!data.posts.length
          ? "<p>There are no published notes in this topic yet.</p>"
          : "") +
        html.pagination(shared.topicPath(category), page, data.totalPages),
    );
  } catch (error) {
    return unavailable(res, error);
  }
});
for (const [pathname, serialize, type] of [
  ["/rss.xml", rss, "application/rss+xml"],
  ["/sitemap.xml", sitemap, "application/xml"],
])
  router.get(pathname, requireDatabase, async (req, res) => {
    try {
      const [posts, categories] = await Promise.all([
        Post.find(publishedFilter()).sort({ createdAt: -1 }).lean(),
        pathname === "/sitemap.xml" ? publicCategories() : [],
      ]);
      return res
        .set("Cache-Control", "public, max-age=0, s-maxage=60")
        .type(type)
        .send(serialize(posts, categories));
    } catch (error) {
      return unavailable(res, error);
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
        return await sendPage(
          res,
          {
            title: "Article not found — CommitYard",
            pathname: req.path,
            noIndex: true,
          },
          '<h1>Article not found.</h1><a href="/blog">Explore the journal</a>',
          404,
        );
      const shared = await seo();
      const canonical = shared.postPath(post);
      if (req.path !== canonical) return res.redirect(308, canonical);
      const categories = await publicCategories();
      const meta = {
        ...postMeta(post),
        seeds: [
          seed(["post", post.slug], post),
          seed(["categories"], categories),
        ],
      };
      return await sendPage(res, meta, await html.article(post, categories));
    } catch (error) {
      return unavailable(res, error);
    }
  },
);
router.get("/series/:slug", requireDatabase, async (req, res) => {
  try {
    const shared = await seo();
    const posts = await allPosts();
    const selected = posts
      .filter((p) => p.series?.slug === req.params.slug)
      .sort((a, b) => (a.series.order || 1) - (b.series.order || 1));
    if (!selected.length)
      return await sendPage(
        res,
        {
          title: "Series not found — CommitYard",
          pathname: req.path,
          noIndex: true,
        },
        '<h1>Series not found.</h1><a href="/series">Explore learning series</a>',
        404,
      );
    const meta = {
      title: `${selected[0].series.title} — CommitYard`,
      description: `Follow the ${selected[0].series.title} learning series on CommitYard.`,
      label: selected[0].series.title,
      heading: selected[0].series.title,
      pathname: `/series/${encodeURIComponent(req.params.slug)}`,
      parent: { name: "Series", pathname: "/series" },
      type: "CollectionPage",
      items: items(selected),
      seeds: [seed(["publishedPosts"], posts)],
    };
    return await sendPage(
      res,
      meta,
      html.intro(meta) + html.postList(selected),
    );
  } catch (error) {
    return unavailable(res, error);
  }
});
router.use(async (req, res) => {
  if (req.path.startsWith("/api/"))
    return res.status(404).json({ message: "Endpoint not found." });
  try {
    return await sendPage(
      res,
      {
        title: "Page not found — CommitYard",
        pathname: req.path,
        noIndex: true,
      },
      '<h1>A little off the path.</h1><p>This page doesn’t exist.</p><a href="/">Back to home</a>',
      404,
    );
  } catch (error) {
    return unavailable(res, error);
  }
});
module.exports = router;
