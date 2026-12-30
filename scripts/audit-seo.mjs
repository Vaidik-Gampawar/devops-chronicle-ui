import fs from "node:fs/promises";
import { JSDOM } from "jsdom";
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const base = option("--base", "https://devops-chronicle.vercel.app").replace(
  /\/$/,
  "",
);
const output = option("--out", "");
const failures = [];
const warnings = [];
const results = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};
async function fetchPage(path) {
  const response = await fetch(base + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  const text = await response.text();
  return { response, text };
}
const { response: sitemapResponse, text: xml } =
  await fetchPage("/sitemap.xml");
check(sitemapResponse.status === 200, "Sitemap must return 200");
const map = new JSDOM(xml, { contentType: "application/xml" }).window.document;
const urls = [...map.querySelectorAll("url > loc")].map((e) => e.textContent);
check(urls.length > 0, "Sitemap must contain public URLs");
check(new Set(urls).size === urls.length, "Sitemap must not duplicate URLs");
const audit = async (canonical) => {
  const url = new URL(canonical);
  const path = url.pathname + url.search;
  try {
    const { response, text } = await fetchPage(path);
    const doc = new JSDOM(text).window.document;
    const title = doc.title;
    const root = doc.querySelector("#root");
    const schema = doc.querySelectorAll('script[type="application/ld+json"]');
    const description = doc.querySelector('meta[name="description"]')?.content;
    const robots = doc.querySelector('meta[name="robots"]')?.content || "";
    check(response.status === 200, `${path}: status ${response.status}`);
    check(
      doc.querySelectorAll("title").length === 1,
      `${path}: exactly one title`,
    );
    check(
      doc.querySelectorAll('link[rel="canonical"]').length === 1,
      `${path}: exactly one canonical`,
    );
    check(
      doc.querySelector('link[rel="canonical"]')?.href === canonical,
      `${path}: canonical mismatch`,
    );
    check(!!description, `${path}: missing description`);
    check(
      !robots.includes("noindex"),
      `${path}: sitemap includes noindex page`,
    );
    check(
      root?.querySelectorAll("h1").length === 1,
      `${path}: one visible initial HTML h1`,
    );
    check(
      (root?.textContent || "").trim().length > 80,
      `${path}: readable HTML before JavaScript`,
    );
    check(
      !root?.hasAttribute("inert"),
      `${path}: no-JavaScript content must be interactive`,
    );
    check(schema.length === 1, `${path}: exactly one structured-data graph`);
    let graph = [];
    try {
      graph = JSON.parse(schema[0]?.textContent || "{}")["@graph"] || [];
    } catch {
      check(false, `${path}: invalid JSON-LD`);
    }
    check(
      graph.some((n) => n["@type"] === "WebSite"),
      `${path}: website identity missing`,
    );
    if (/^\/(blog|projects)\/[^/]+$/.test(url.pathname))
      check(
        graph.some(
          (n) => n["@type"] === "BlogPosting" && n.datePublished && n.author,
        ),
        `${path}: article metadata missing`,
      );
    if (title.length > 80)
      warnings.push(
        `${path}: long title (${title.length} characters); consider a concise editorial title`,
      );
    results.push({
      path,
      status: response.status,
      title,
      canonical,
      htmlCharacters: (root?.textContent || "").trim().length,
      schemaTypes: graph.map((n) => n["@type"]),
    });
  } catch (error) {
    check(false, `${path}: ${error.message}`);
  }
};
for (let i = 0; i < urls.length; i += 4)
  await Promise.all(urls.slice(i, i + 4).map(audit));
for (const path of [
  "/admin",
  "/saved",
  "/blog?q=docker",
  "/commands?topic=Docker",
]) {
  const { response, text } = await fetchPage(path);
  check(response.status === 200, `${path}: expected 200`);
  check(
    /noindex/.test(response.headers.get("x-robots-tag") || ""),
    `${path}: noindex header missing`,
  );
  check(
    /name="robots" content="noindex/.test(text),
    `${path}: noindex HTML missing`,
  );
}
for (const path of [
  "/not-a-real-seo-page",
  "/blog/not-a-real-seo-entry",
  "/topics/not-a-real-seo-topic",
  "/blog?page=999999",
]) {
  const { response } = await fetchPage(path);
  check(response.status === 404, `${path}: expected real 404`);
}
const { response: robotsResponse, text: robots } =
  await fetchPage("/robots.txt");
check(
  robotsResponse.status === 200 && robots.includes("Sitemap:"),
  "robots.txt must advertise sitemap",
);
check(
  !/Disallow:\s*\/(?:admin|saved)\b/.test(robots),
  "Allow crawlers to see private-page noindex rules",
);
const report = {
  checkedAt: new Date().toISOString(),
  base,
  pagesChecked: results.length,
  failures,
  warnings,
  results: results.sort((a, b) => a.path.localeCompare(b.path)),
};
if (output) await fs.writeFile(output, JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify({ pagesChecked: results.length, failures, warnings }, null, 2),
);
if (failures.length) process.exitCode = 1;
