const { test, before, after, mock } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { JSDOM } = require("jsdom");
const express = require("express");
const Post = require("../models/Post");
const Category = require("../models/Category");
const Profile = require("../models/AboutProfile");
const { isPublished } = require("../lib/publication");
const { renderPage, postMeta } = require("../lib/seo");
const template =
  '<html lang="en"><head><title>Old</title><script type="application/ld+json">{"@type":"WebSite"}</script></head><body><div id="root" inert></div></body></html>';
const posts = Array.from({ length: 15 }, (_, i) => ({
  _id: String(i),
  title: `Docker lesson ${i}`,
  slug: `docker-${i}`,
  description: "Practical container field notes.",
  content: `## Start\n\nA readable field note ${i}.\n\n[Docker topic](/topics/docker)\n\n<script>alert(1)</script>`,
  categories: i === 0 ? ["Docker", "CI/CD"] : ["Docker"],
  createdAt: new Date(Date.UTC(2026, 0, i + 1)),
  updatedAt: new Date(Date.UTC(2026, 1, i + 1)),
  status: "published",
  featuredImage: "/media/docker.webp",
  ...(i < 2
    ? {
        series: {
          title: "Docker from scratch",
          slug: "docker-from-scratch",
          order: i + 1,
        },
      }
    : {}),
}));
const hidden = [
  {
    ...posts[0],
    slug: "private",
    status: "draft",
    content: "PRIVATE MUST NOT LEAK",
  },
  {
    ...posts[0],
    slug: "future",
    status: "scheduled",
    publishAt: new Date("2999-01-01"),
  },
];
const categories = [
  {
    name: "Docker",
    slug: "docker",
    description: "Containers and images.",
    count: 15,
  },
  { name: "CI/CD", slug: "cicd", description: "Automated builds.", count: 1 },
  { name: "Linux", slug: "linux", description: "Linux systems.", count: 0 },
];
const stubs = [];
let server, base;
function rows(query) {
  assert.equal(query.$or[0].status, "published");
  return [...posts, ...hidden]
    .filter((p) => isPublished(p))
    .filter((p) => !query.categories || p.categories.includes(query.categories))
    .filter((p) => !query.kind || p.kind === query.kind)
    .filter(
      (p) =>
        !query.$and ||
        query.$and[0].$or.some((condition) =>
          Object.entries(condition).some(([key, re]) =>
            re.test(String(p[key] || "")),
          ),
        ),
    );
}
before(async () => {
  const originalRead = fs.readFileSync;
  stubs.push(
    mock.method(fs, "readFileSync", (file, ...args) =>
      typeof file === "string" && /\/dist\/(app-shell|index)\.html$/.test(file)
        ? template
        : originalRead.call(fs, file, ...args),
    ),
  );
  stubs.push(
    mock.method(Post, "find", (query) => {
      let start = 0,
        limit = Infinity;
      const result = rows(query).sort((a, b) => b.createdAt - a.createdAt);
      const cursor = {
        sort() {
          return cursor;
        },
        skip(n) {
          start = n;
          return cursor;
        },
        limit(n) {
          limit = n;
          return cursor;
        },
        lean: async () => result.slice(start, start + limit),
      };
      return cursor;
    }),
  );
  stubs.push(
    mock.method(Post, "countDocuments", async (query) => rows(query).length),
  );
  stubs.push(
    mock.method(Post, "findOne", (query) => ({
      lean: async () => rows(query).find((p) => p.slug === query.slug) || null,
    })),
  );
  stubs.push(mock.method(Category, "aggregate", async () => categories));
  stubs.push(
    mock.method(Profile, "findOne", () => ({
      lean: async () => ({
        name: "Vaidik Gampawar",
        role: "DevOps learner",
        bio: "Building and documenting.",
        skills: [],
        journey: [],
      }),
    })),
  );
  const database = require("../middleware/databaseMiddleware");
  const middleware = mock.method(
    database,
    "requireDatabase",
    (_req, _res, next) => next(),
  );
  const router = require("../routes/discoveryRoutes");
  middleware.mock.restore();
  const app = express();
  app.use(router);
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  stubs.forEach((s) => s.mock.restore());
});
async function page(path) {
  const response = await fetch(base + path, { redirect: "manual" });
  const html = await response.text();
  return { response, html, doc: new JSDOM(html).window.document };
}
test("articles have readable initial HTML and one safe graph before JavaScript", async () => {
  const { response, html, doc } = await page("/blog/docker-0");
  assert.equal(response.status, 200);
  assert.ok(
    doc
      .querySelector("#root main")
      .textContent.includes("A readable field note 0."),
  );
  assert.equal(doc.querySelector("#root").hasAttribute("inert"), false);
  assert.equal(
    doc.querySelectorAll('script[type="application/ld+json"]').length,
    1,
  );
  assert.equal(doc.querySelectorAll("title").length, 1);
  assert.equal(doc.querySelector("#root script"), null);
  const graph = JSON.parse(
    doc.querySelector("#commityard-structured-data").textContent,
  )["@graph"];
  assert.equal(
    graph.find((n) => n["@type"] === "BlogPosting").headline,
    "Docker lesson 0",
  );
  assert.equal(
    graph.find((n) => n["@type"] === "BreadcrumbList").itemListElement[1].name,
    "Journal",
  );
  assert.equal(html.includes("PRIVATE MUST NOT LEAK"), false);
  assert.equal(
    doc.querySelector('meta[property="og:type"]').content,
    "article",
  );
  assert.ok(
    doc
      .querySelector('meta[name="robots"]')
      .content.includes("max-image-preview:large"),
  );
});
test("all public content pages contain headings and links without running scripts", async () => {
  for (const path of [
    "/",
    "/categories",
    "/about",
    "/projects",
    "/series",
    "/commands",
    "/roadmap",
  ]) {
    const { response, doc } = await page(path);
    assert.equal(response.status, 200, path);
    assert.ok(doc.querySelector("#root h1"), path);
    assert.ok(doc.querySelector("#root a[href]"), path);
  }
  const { doc } = await page("/commands");
  assert.equal(doc.querySelectorAll(".command-card").length, 24);
});
test("pagination has its own canonical and crawlable previous link", async () => {
  const { response, doc } = await page("/blog?page=2&utm_source=test");
  assert.equal(response.status, 200);
  assert.equal(
    doc.querySelector('link[rel="canonical"]').href,
    "https://devops-chronicle.vercel.app/blog?page=2",
  );
  assert.match(doc.title, /Page 2/);
  assert.equal(doc.querySelectorAll(".server-post-list article").length, 6);
  assert.equal(
    doc.querySelector(".pagination a").getAttribute("href"),
    "/blog",
  );
  const seeds = JSON.parse(
    doc.querySelector("#commityard-page-data").textContent,
  );
  assert.deepEqual(seeds[0].key, ["postPage", 2, 9, "", "", ""]);
});
test("wrong-kind and topic alias URLs redirect permanently to the canonical route", async () => {
  const article = await page("/projects/docker-0");
  assert.equal(article.response.status, 308);
  assert.equal(article.response.headers.get("location"), "/blog/docker-0");
  const topic = await page("/topics/ci-cd");
  assert.equal(topic.response.status, 308);
  assert.equal(topic.response.headers.get("location"), "/topics/cicd");
});
test("private, missing, empty and filtered pages have appropriate indexing policies", async () => {
  for (const path of [
    "/admin",
    "/saved",
    "/blog?q=container",
    "/commands?topic=Docker",
    "/topics/linux",
  ]) {
    const { response, doc } = await page(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.match(doc.querySelector('meta[name="robots"]').content, /noindex/);
  }
  for (const path of [
    "/made-up-seo-path",
    "/blog/private",
    "/blog/future",
    "/blog?page=999",
    "/topics/missing",
    "/series/missing",
  ]) {
    const { response, html, doc } = await page(path);
    assert.equal(response.status, 404, path);
    assert.match(doc.querySelector('meta[name="robots"]').content, /noindex/);
    assert.equal(html.includes("PRIVATE MUST NOT LEAK"), false);
  }
});
test("sitemap contains only active topic hubs and actual article dates/images", async () => {
  const { response, html } = await page("/sitemap.xml");
  assert.equal(response.status, 200);
  const doc = new JSDOM(html, { contentType: "application/xml" }).window
    .document;
  assert.equal(doc.querySelector("parsererror"), null);
  assert.ok(html.includes("/topics/docker"));
  assert.ok(html.includes("/topics/cicd"));
  assert.equal(html.includes("/topics/linux"), false);
  assert.equal(html.includes("/blog/private"), false);
  assert.equal(html.includes("/blog/future"), false);
  assert.ok(html.includes("<image:loc>"));
  assert.ok(html.includes("/blog?page=2"));
});
test("HTML replacement preserves literal dollar sequences and script boundaries", async () => {
  const html = await renderPage(
    {
      ...postMeta({ ...posts[0], title: "Dollar $& $' $` <script>" }),
      body: "<main><h1>Dollar $& text</h1></main>",
      seeds: [
        {
          key: ["post", "test"],
          data: { content: "</script><script>bad()</script>" },
        },
      ],
    },
    template,
  );
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelector("h1").textContent, "Dollar $& text");
  assert.ok(doc.title.includes("$& $' $`"));
  assert.equal(doc.querySelector("script:not([type])"), null);
  assert.equal(
    JSON.parse(doc.querySelector("#commityard-page-data").textContent)[0].data
      .content,
    "</script><script>bad()</script>",
  );
});
