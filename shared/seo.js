export const SITE_URL = "https://devops-chronicle.vercel.app";
export const BRAND = "CommitYard";
export const AUTHOR = "Vaidik Gampawar";
export const PAGES = {
  "/": {
    title: "CommitYard — DevOps Field Notes, Commands & Projects",
    description:
      "Learn alongside Vaidik Gampawar through practical Linux, Docker, Git, AWS, and CI/CD field notes, a command library, and a DevOps learning roadmap.",
    label: "Home",
    heading: "Where ideas become builds.",
    type: "WebPage",
  },
  "/blog": {
    title: "DevOps Field Notes — Linux, Docker, Git & CI/CD | CommitYard",
    description:
      "Explore real DevOps experiments, debugging notes, and learning logs covering Linux, Docker, Git, AWS, and Jenkins. Written by Vaidik Gampawar.",
    label: "Journal",
    heading: "Notes from the journey.",
    type: "CollectionPage",
  },
  "/categories": {
    title: "DevOps Topics — Linux, Docker, AWS & CI/CD | CommitYard",
    description:
      "Explore DevOps field notes by topic: Linux, Docker, Git workflows, AWS, CI/CD, and networking. Find practical lessons from a documented learning journey.",
    label: "Topics",
    heading: "Follow your curiosity.",
    type: "CollectionPage",
  },
  "/about": {
    title: "Vaidik Gampawar — The Engineer Behind CommitYard",
    description:
      "Meet Vaidik Gampawar, the author of CommitYard. Follow a hands-on DevOps learning journey through Linux, containers, cloud infrastructure, and automation.",
    label: "About",
    heading: "Engineer in progress.",
    type: "ProfilePage",
  },
  "/projects": {
    title: "DevOps Projects & Architecture Case Studies | CommitYard",
    description:
      "Explore the CommitYard build and DevOps case studies: architecture, source code, deployment decisions, failures, and lessons from practical experiments.",
    label: "Projects",
    heading: "Infrastructure, in practice.",
    type: "CollectionPage",
  },
  "/series": {
    title: "DevOps Learning Series — Ordered Field Notes | CommitYard",
    description:
      "Follow connected DevOps lessons in order and track your reading progress on this device. Explore published learning series from the CommitYard journal.",
    label: "Series",
    heading: "One topic. A little deeper.",
    type: "CollectionPage",
  },
  "/commands": {
    title: "Linux, Docker, Git & Kubernetes Commands | CommitYard",
    description:
      "Find 24 practical Linux, Docker, Git, and kubectl commands with explanations, copy buttons, official documentation, and related DevOps field notes.",
    label: "Command library",
    heading: "Less searching. More understanding.",
    type: "CollectionPage",
  },
  "/roadmap": {
    title: "DevOps Learning Roadmap — Linux to CI/CD & Cloud | CommitYard",
    description:
      "Follow a suggested DevOps reading path through Linux, Git, Docker, Jenkins, and cloud field notes. Track completed lessons privately on this device.",
    label: "Learning roadmap",
    heading: "A path through the field notes.",
    type: "CollectionPage",
  },
  "/documentation": {
    title: "How CommitYard Is Built — React, Express & MongoDB",
    description:
      "Explore the purpose and architecture of CommitYard, a DevOps learning journal built with React, TypeScript, Express, and MongoDB, hosted on Vercel.",
    label: "Behind the project",
    heading: "A journal built to grow.",
    type: "WebPage",
  },
  "/saved": {
    title: "Your Saved Field Notes | CommitYard",
    description:
      "Bookmarks and completed lessons stored privately in this browser.",
    label: "Saved notes",
    heading: "For the next rabbit hole.",
    type: "WebPage",
    noIndex: true,
  },
  "/admin": {
    title: "Admin Sign In | CommitYard",
    description: "Private publishing workspace for CommitYard.",
    label: "Admin",
    heading: "CommitYard admin",
    type: "WebPage",
    noIndex: true,
  },
};
export function topicSlug(name = "") {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export function topicPath(category) {
  return `/topics/${encodeURIComponent(category.slug || topicSlug(category.name))}`;
}
export function postPath(post) {
  return `/${post.kind === "project" ? "projects" : "blog"}/${encodeURIComponent(post.slug)}`;
}
export function textExcerpt(value = "", length = 160) {
  return String(value)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*`>_~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);
}
export function brandedTitle(title = "") {
  const value = String(title || "").trim();
  if (value.includes(BRAND))
    return value.length > 80
      ? value.replace(/\s+(?:—|\|)\s+CommitYard$/, "")
      : value;
  const branded = `${value} — ${BRAND}`;
  return branded.length > 80 ? value : branded;
}
export function listingLocation(pathname, query) {
  const next = new URLSearchParams();
  for (const key of ["q", "category", "topic"]) {
    const value = query.get(key)?.trim();
    if (value) next.set(key, value.slice(0, 200));
  }
  const page = Math.floor(Number(query.get("page")));
  if (Number.isSafeInteger(page) && page > 1) next.set("page", String(page));
  return pathname + (next.toString() ? `?${next}` : "");
}
export function collectionMeta(pathname, query = new URLSearchParams()) {
  const config = PAGES[pathname] || PAGES["/"];
  const page = Math.max(1, Math.floor(Number(query.get("page"))) || 1);
  const filtered = ["q", "category", "topic"].some(
    (key) => !!query.get(key)?.trim(),
  );
  return {
    ...config,
    pathname: listingLocation(pathname, query),
    title:
      page > 1 ? `${config.label} — Page ${page} | ${BRAND}` : config.title,
    noIndex: !!config.noIndex || filtered,
  };
}
export function topicMeta(category, page = 1) {
  const path = topicPath(category);
  return {
    title: `${category.name} DevOps Field Notes${page > 1 ? ` — Page ${page}` : ""} | ${BRAND}`,
    description: textExcerpt(
      `Explore ${category.name} field notes on CommitYard. ${category.description || "Practical experiments, debugging notes, and lessons by Vaidik Gampawar."}`,
    ),
    label: category.name,
    heading: `${category.name} field notes.`,
    pathname: path + (page > 1 ? `?page=${page}` : ""),
    type: "CollectionPage",
    parent: { name: "Topics", pathname: "/categories" },
    noIndex: category.count === 0,
  };
}
export function isoDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? date.toISOString()
    : undefined;
}
export function breadcrumbs(meta) {
  if (meta.pathname === "/") return [];
  const parent = meta.post
    ? {
        name: meta.post.kind === "project" ? "Projects" : "Journal",
        pathname: meta.post.kind === "project" ? "/projects" : "/blog",
      }
    : meta.parent;
  return [
    { name: "Home", pathname: "/" },
    ...(parent ? [parent] : []),
    {
      name: meta.post?.title || meta.label || meta.heading || meta.title,
      pathname: meta.pathname,
    },
  ];
}
function absolute(value, site) {
  try {
    const url = new URL(value, site);
    return /^https?:$/.test(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
export function structuredData(meta, site = SITE_URL) {
  const canonical = site + meta.pathname;
  const image = absolute(
    meta.image || "/social-card.png?brand=transparent-v1",
    site,
  );
  const person = {
    "@type": "Person",
    "@id": `${site}/about#person`,
    name: AUTHOR,
    url: `${site}/about`,
    sameAs: ["https://github.com/Vaidik-Gampawar"],
  };
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${site}/#website`,
      name: BRAND,
      alternateName: "Commit Yard",
      url: site + "/",
      inLanguage: "en",
      publisher: { "@id": `${site}/#publisher` },
    },
    {
      "@type": "Organization",
      "@id": `${site}/#publisher`,
      name: BRAND,
      url: site + "/",
      logo: {
        "@type": "ImageObject",
        url: `${site}/branding/commityard-icon-180.png?v=transparent-v1`,
        width: 180,
        height: 180,
      },
    },
    person,
  ];
  const crumb = breadcrumbs(meta);
  const page = {
    "@type": meta.post ? "WebPage" : meta.type || "WebPage",
    "@id": canonical + "#webpage",
    url: canonical,
    name: brandedTitle(meta.title),
    description: meta.description,
    inLanguage: "en",
    isPartOf: { "@id": `${site}/#website` },
    ...(image
      ? { primaryImageOfPage: { "@type": "ImageObject", url: image } }
      : {}),
    ...(crumb.length
      ? { breadcrumb: { "@id": canonical + "#breadcrumb" } }
      : {}),
  };
  if (meta.post) {
    const post = meta.post;
    const cover = absolute(
      post.featuredImage ||
        meta.image ||
        "/social-card.png?brand=transparent-v1",
      site,
    );
    const article = {
      "@type": "BlogPosting",
      "@id": canonical + "#article",
      url: canonical,
      headline: post.title,
      description: meta.description,
      author: { "@id": person["@id"] },
      publisher: { "@id": `${site}/#publisher` },
      mainEntityOfPage: { "@id": page["@id"] },
      isPartOf: { "@id": `${site}/#website` },
      datePublished: isoDate(post.publishAt || post.createdAt),
      dateModified: isoDate(post.updatedAt || post.createdAt),
      inLanguage: "en",
      isAccessibleForFree: true,
      ...(cover ? { image: [cover] } : {}),
      ...(post.categories?.length ? { articleSection: post.categories } : {}),
      ...(post.tags?.length ? { keywords: post.tags } : {}),
    };
    graph.push(article);
    page.mainEntity = { "@id": article["@id"] };
  } else if (meta.type === "ProfilePage")
    page.mainEntity = { "@id": person["@id"] };
  else if (meta.items?.length)
    page.mainEntity = {
      "@type": "ItemList",
      itemListElement: meta.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absolute(item.url, site),
      })),
    };
  graph.push(page);
  if (crumb.length)
    graph.push({
      "@type": "BreadcrumbList",
      "@id": canonical + "#breadcrumb",
      itemListElement: crumb.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: site + item.pathname,
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}
