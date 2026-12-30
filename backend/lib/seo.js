const fs = require("node:fs");
const path = require("node:path");
const SITE_URL = (
  process.env.SITE_URL || "https://devops-chronicle.vercel.app"
).replace(/\/$/, "");
const seo = () => import("../../shared/seo.js");
function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}
function jsonForHtml(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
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
async function renderPage(meta, template) {
  const shared = await seo();
  let html =
    template ||
    fs.readFileSync(
      path.join(
        __dirname,
        "../../dist/" +
          (fs.existsSync(path.join(__dirname, "../../dist/app-shell.html"))
            ? "app-shell.html"
            : "index.html"),
      ),
      "utf8",
    );
  const title = shared.brandedTitle(meta.title || shared.PAGES["/"].title);
  const description = shared.textExcerpt(
    meta.description || shared.PAGES["/"].description,
    200,
  );
  const canonical = SITE_URL + (meta.pathname || "/");
  const image =
    meta.image || `${SITE_URL}/social-card.png?brand=transparent-v1`;
  const preview = process.env.VERCEL_ENV === "preview";
  const noIndex = !!meta.noIndex || preview;
  const robots = noIndex
    ? "noindex,follow"
    : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
  html = html
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(
      /<meta\s[^>]*(?:name=["'](?:description|author|robots|twitter:[^"']*|commityard-indexable)["']|property=["'](?:og:|article:)[^"']*["'])[^>]*>/gi,
      "",
    )
    .replace(
      /<link\s[^>]*(?:rel=["']canonical["']|type=["']application\/rss\+xml["'])[^>]*>/gi,
      "",
    )
    .replace(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
      "",
    );
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    ...Object.entries({
      description,
      author: shared.AUTHOR,
      robots,
      "commityard-indexable": preview ? "false" : "true",
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt":
        meta.post?.title || "CommitYard — Where ideas become builds.",
    }).map(
      ([name, content]) =>
        `<meta name="${name}" content="${escapeHtml(content)}">`,
    ),
    ...Object.entries({
      "og:site_name": shared.BRAND,
      "og:locale": "en_US",
      "og:type": meta.post ? "article" : "website",
      "og:title": title,
      "og:description": description,
      "og:url": canonical,
      "og:image": image,
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt":
        meta.post?.title || "CommitYard — Where ideas become builds.",
      ...(meta.post
        ? {
            "article:published_time": shared.isoDate(
              meta.post.publishAt || meta.post.createdAt,
            ),
            "article:modified_time": shared.isoDate(
              meta.post.updatedAt || meta.post.createdAt,
            ),
            "article:author": SITE_URL + "/about",
          }
        : {}),
    })
      .filter(([, v]) => v)
      .map(
        ([property, content]) =>
          `<meta property="${property}" content="${escapeHtml(content)}">`,
      ),
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<link rel="alternate" type="application/rss+xml" title="CommitYard" href="${SITE_URL}/rss.xml">`,
    `<script id="commityard-structured-data" type="application/ld+json">${jsonForHtml(shared.structuredData({ ...meta, title, description }, SITE_URL))}</script>`,
  ];
  for (const [name, value] of [
    ["google-site-verification", process.env.GOOGLE_SITE_VERIFICATION],
    ["msvalidate.01", process.env.BING_SITE_VERIFICATION],
  ])
    if (typeof value === "string" && value.trim())
      tags.push(`<meta name="${name}" content="${escapeHtml(value.trim())}">`);
  if (meta.seeds?.length)
    tags.push(
      `<script id="commityard-page-data" type="application/json">${jsonForHtml(meta.seeds)}</script>`,
    );
  html = html.replace("</head>", () => tags.join("") + "</head>");
  if (meta.body)
    html = html.replace(
      /<div id="root"[^>]*><\/div>/,
      () => `<div id="root">${meta.body}</div>`,
    );
  return html;
}
function validDate(value) {
  const d = new Date(value);
  return value && Number.isFinite(d.getTime()) ? d.toISOString() : null;
}
function imageUrl(value) {
  try {
    const url = new URL(value, SITE_URL);
    return /^https?:$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
function rss(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>CommitYard</title><link>${SITE_URL}</link><atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/><description>Where ideas become builds. A DevOps field journal by Vaidik Gampawar.</description><language>en</language>${posts.map((post) => `<item><title>${escapeHtml(post.title)}</title><link>${SITE_URL}${postPath(post)}</link><guid isPermaLink="true">${SITE_URL}${postPath(post)}</guid><description>${escapeHtml(post.description || excerpt(post.content).slice(0, 500))}</description>${validDate(post.publishAt || post.createdAt) ? `<pubDate>${new Date(post.publishAt || post.createdAt).toUTCString()}</pubDate>` : ""}${(post.categories || []).map((c) => `<category>${escapeHtml(c)}</category>`).join("")}</item>`).join("")}</channel></rss>`;
}
function sitemap(posts, categories = []) {
  const pages = [
    "/",
    "/blog",
    "/categories",
    "/about",
    "/projects",
    ...(posts.some((p) => p.series?.slug) ? ["/series"] : []),
    "/documentation",
    "/commands",
    "/roadmap",
  ];
  const series = [...new Set(posts.map((p) => p.series?.slug).filter(Boolean))];
  const topics = categories
    .filter((c) => posts.some((p) => p.categories?.includes(c.name)))
    .flatMap((c) =>
      Array.from(
        {
          length: Math.max(
            1,
            Math.ceil(
              posts.filter((p) => p.categories?.includes(c.name)).length / 9,
            ),
          ),
        },
        (_, index) =>
          `/topics/${encodeURIComponent(c.slug)}${index ? `?page=${index + 1}` : ""}`,
      ),
    );
  for (let page = 2; page <= Math.ceil(posts.length / 9); page++)
    pages.push(`/blog?page=${page}`);
  const urls = [
    ...new Set([
      ...pages,
      ...series.map((s) => `/series/${encodeURIComponent(s)}`),
      ...topics,
    ]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.map((p) => `<url><loc>${escapeHtml(SITE_URL + p)}</loc></url>`).join("")}${posts.map((post) => `<url><loc>${escapeHtml(SITE_URL + postPath(post))}</loc>${validDate(post.updatedAt || post.createdAt) ? `<lastmod>${validDate(post.updatedAt || post.createdAt)}</lastmod>` : ""}${post.featuredImage && imageUrl(post.featuredImage) ? `<image:image><image:loc>${escapeHtml(imageUrl(post.featuredImage))}</image:loc></image:image>` : ""}</url>`).join("")}</urlset>`;
}
module.exports = {
  SITE_URL,
  escapeHtml,
  jsonForHtml,
  excerpt,
  postPath,
  postMeta,
  renderPage,
  rss,
  sitemap,
  seo,
};
