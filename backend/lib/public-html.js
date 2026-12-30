const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { escapeHtml: e, excerpt, postPath } = require("./seo");
let markdownModules;
async function markdown(content = "") {
  if (!markdownModules)
    markdownModules = Promise.all([
      import("react-markdown"),
      import("remark-breaks"),
    ]);
  const [{ default: Markdown }, { default: breaks }] = await markdownModules;
  const components = {
    h2: ({ node, children }) =>
      React.createElement(
        "h2",
        { id: `section-${node.position?.start.line}` },
        children,
      ),
    h3: ({ node, children }) =>
      React.createElement(
        "h3",
        { id: `section-${node.position?.start.line}` },
        children,
      ),
  };
  return renderToStaticMarkup(
    React.createElement(
      Markdown,
      { remarkPlugins: [breaks], components },
      content,
    ),
  );
}
function navigation() {
  return `<header class="shell server-header"><a class="server-brand" href="/" aria-label="CommitYard home">CommitYard</a><nav aria-label="Main navigation"><a href="/blog">Journal</a><a href="/categories">Topics</a><a href="/projects">Projects</a><a href="/commands">Commands</a><a href="/roadmap">Roadmap</a><a href="/about">About</a></nav></header>`;
}
function crumbs(items) {
  return items.length
    ? `<nav aria-label="Breadcrumb" class="breadcrumbs"><ol>${items.map((c, i) => `<li>${i < items.length - 1 ? `<a href="${e(c.pathname)}">${e(c.name)}</a>` : `<span aria-current="page">${e(c.name)}</span>`}</li>`).join("")}</ol></nav>`
    : "";
}
function shell(meta, content, shared) {
  return `${navigation()}<main id="main-content" class="shell server-document">${crumbs(shared.breadcrumbs(meta))}${content}</main><footer class="shell server-footer"><a href="/rss.xml">RSS feed</a><a href="/categories">Explore topics</a><a href="/about">About Vaidik</a><p>CommitYard — Where ideas become builds.</p></footer>`;
}
function intro(meta) {
  return `<header class="page-intro"><h1>${e(meta.heading || meta.label || meta.title)}</h1><p>${e(meta.lede || meta.description)}</p></header>`;
}
function postList(posts) {
  return `<div class="server-post-list">${posts.map((p) => `<article><h2><a href="${e(postPath(p))}">${e(p.title)}</a></h2><p>${e(p.description || excerpt(p.content).slice(0, 160))}</p><p class="mono">${e(p.readTime || "Field note")}</p></article>`).join("")}</div>`;
}
async function article(post, categories = []) {
  const content = await markdown(post.content);
  let details = "";
  if (post.kind === "project" && post.caseStudy) {
    for (const [key, label] of [
      ["architecture", "Architecture & decisions"],
      ["deployment", "Deployment walkthrough"],
      ["challenges", "What broke & how I fixed it"],
      ["lessons", "Lessons learned"],
      ["outcomes", "Results & next steps"],
    ])
      if (post.caseStudy[key])
        details += `<section id="project-${key}"><h2>${e(label)}</h2>${await markdown(post.caseStudy[key])}</section>`;
  }
  const links = (post.categories || [])
    .map((name) => {
      const category = categories.find((c) => c.name === name);
      return `<a href="${category ? `/topics/${encodeURIComponent(category.slug)}` : `/blog?category=${encodeURIComponent(name)}`}">${e(name)}</a>`;
    })
    .join(" ");
  return `<header class="article-header"><div class="article-categories">${links}</div><h1>${e(post.title)}</h1><p>By <a href="/about">Vaidik Gampawar</a> · ${e(new Date(post.publishAt || post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }))}</p></header><article class="article-body">${content}${details}</article><p><a href="/blog">Explore more field notes</a></p>`;
}
function pagination(path, page, totalPages, query = new URLSearchParams()) {
  const url = (n) => {
    const next = new URLSearchParams();
    for (const key of ["q", "category", "topic"])
      if (query.get(key)) next.set(key, query.get(key));
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    return path + (next.toString() ? `?${next}` : "");
  };
  return totalPages > 1
    ? `<nav class="pagination" aria-label="Journal pages">${page > 1 ? `<a href="${e(url(page - 1))}">Previous</a>` : ""}<span>${page} / ${totalPages}</span>${page < totalPages ? `<a href="${e(url(page + 1))}">Next</a>` : ""}</nav>`
    : "";
}
module.exports = { markdown, shell, intro, article, postList, pagination };
