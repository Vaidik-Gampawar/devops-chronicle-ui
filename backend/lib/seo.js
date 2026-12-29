const fs = require("node:fs");
const path = require("node:path");
const SITE_URL = (
  process.env.SITE_URL || "https://devops-chronicle.vercel.app"
).replace(/\/$/, "");
function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}
function excerpt(value = "") {
  return String(value)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*`>_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function postPath(post) {
  return `/${post.kind === "project" ? "projects" : "blog"}/${encodeURIComponent(post.slug)}`;
}
function postMeta(post) {
  return {
    title: `${post.title} — CommitYard`,
    description: post.description || excerpt(post.content).slice(0, 160),
    pathname: postPath(post),
    image: `${SITE_URL}/api/og/${encodeURIComponent(post.slug)}?brand=transparent-v1`,
    post,
  };
}
function renderPage(meta, template) {
  let html =
    template ||
    fs.readFileSync(path.join(__dirname, "../../dist/index.html"), "utf8");
  const title = meta.title || "CommitYard — DevOps Projects & Learning Journal";
  const description =
    meta.description ||
    "Where ideas become builds. DevOps projects and practical Linux, containers, cloud infrastructure, and automation notes by Vaidik Gampawar.";
  const canonical = `${SITE_URL}${meta.pathname || "/"}`;
  const image =
    meta.image || `${SITE_URL}/social-card.png?brand=transparent-v1`;
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(
      /<meta\s[^>]*(?:name=["'](?:description|author|twitter:[^"']*)["']|property=["']og:[^"']*["'])[^>]*>/gi,
      "",
    )
    .replace(/<link\s[^>]*rel=["']canonical["'][^>]*>/gi, "")
    .replace(/<link\s[^>]*type=["']application\/rss\+xml["'][^>]*>/gi, "");
  const tags = `<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="author" content="Vaidik Gampawar"><link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:site_name" content="CommitYard"><meta property="og:type" content="${meta.post ? "article" : "website"}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(canonical)}"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(image)}"><link rel="alternate" type="application/rss+xml" title="CommitYard" href="${SITE_URL}/rss.xml">`;
  html = html.replace("</head>", `${tags}</head>`);
  if (meta.post) {
    const post = meta.post;
    const json = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      datePublished: new Date(post.publishAt || post.createdAt).toISOString(),
      dateModified: new Date(post.updatedAt || post.createdAt).toISOString(),
      author: {
        "@type": "Person",
        name: "Vaidik Gampawar",
        url: `${SITE_URL}/about`,
      },
      publisher: {
        "@type": "Organization",
        name: "CommitYard",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/branding/commityard-icon-180.png`,
          width: 180,
          height: 180,
        },
      },
      mainEntityOfPage: canonical,
      image: [image],
    }).replace(/</g, "\\u003c");
    html = html.replace(
      "</head>",
      `<script type="application/ld+json">${json}</script></head>`,
    );
    // A readable no-JavaScript fallback also gives crawlers the article's text.
    html = html.replace(
      "</body>",
      `<noscript><main><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(excerpt(post.content))}</p><a href="${SITE_URL}/blog">Read more notes</a></main></noscript></body>`,
    );
  }
  return html;
}
function rss(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>CommitYard</title><link>${SITE_URL}</link><description>Where ideas become builds. A DevOps field journal by Vaidik Gampawar.</description><language>en</language>${posts.map((post) => `<item><title>${escapeHtml(post.title)}</title><link>${SITE_URL}${postPath(post)}</link><guid isPermaLink="true">${SITE_URL}${postPath(post)}</guid><description>${escapeHtml(post.description || excerpt(post.content).slice(0, 500))}</description><pubDate>${new Date(post.publishAt || post.createdAt).toUTCString()}</pubDate>${(post.categories || []).map((c) => `<category>${escapeHtml(c)}</category>`).join("")}</item>`).join("")}</channel></rss>`;
}
function sitemap(posts) {
  const pages = [
    "/",
    "/blog",
    "/categories",
    "/about",
    "/projects",
    "/series",
    "/documentation",
    "/commands",
    "/roadmap",
  ];
  const series = [
    ...new Set(posts.map((post) => post.series?.slug).filter(Boolean)),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages, ...series.map((s) => `/series/${encodeURIComponent(s)}`)].map((p) => `<url><loc>${escapeHtml(SITE_URL + p)}</loc></url>`).join("")}${posts.map((post) => `<url><loc>${escapeHtml(SITE_URL + postPath(post))}</loc><lastmod>${new Date(post.updatedAt || post.createdAt).toISOString()}</lastmod></url>`).join("")}</urlset>`;
}
module.exports = {
  SITE_URL,
  escapeHtml,
  excerpt,
  postPath,
  postMeta,
  renderPage,
  rss,
  sitemap,
};
