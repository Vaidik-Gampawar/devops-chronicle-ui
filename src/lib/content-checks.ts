import { SITE_URL, topicPath } from "../../shared/seo.js";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { articleOutline } from "./article-outline";
import { type Post, type Category, postUrl } from "./chronicle";
interface Node {
  type: string;
  url?: string;
  alt?: string;
  identifier?: string;
  children?: Node[];
  position?: { start: { line: number } };
}
export interface ContentIssue {
  message: string;
  line?: number;
  field: string;
}
const staticPages = new Set([
  "/",
  "/blog",
  "/categories",
  "/about",
  "/projects",
  "/series",
  "/saved",
  "/documentation",
  "/commands",
  "/roadmap",
  "/admin",
]);
export function checkContent(
  draft: Pick<
    Post,
    "slug" | "content" | "description" | "kind" | "series" | "caseStudy"
  >,
  posts: Post[],
  origin = SITE_URL,
  categories: Category[] = [],
): ContentIssue[] {
  const issues: ContentIssue[] = [];
  if (!draft.description?.trim())
    issues.push({
      field: "Description",
      message:
        "Add a search/share description so readers know what this entry covers.",
    });
  else if (draft.description.length > 160)
    issues.push({
      field: "Description",
      message: "Keep the search/share description within 160 characters.",
    });
  const publicPosts = posts.filter(
    (p) =>
      p.slug === draft.slug ||
      (p.status === "published" &&
        (!p.publishAt || new Date(p.publishAt) <= new Date())) ||
      (p.status === "scheduled" &&
        !!p.publishAt &&
        new Date(p.publishAt) <= new Date()),
  );
  const known = new Set([
    ...staticPages,
    ...categories.map(topicPath),
    ...publicPosts.flatMap((p) => [`/blog/${p.slug}`, `/projects/${p.slug}`]),
    postUrl(draft as Post),
    `/blog/${draft.slug}`,
    `/projects/${draft.slug}`,
    ...publicPosts
      .filter((p) => p.series?.slug)
      .map((p) => `/series/${p.series!.slug}`),
    ...(draft.series?.slug ? [`/series/${draft.series.slug}`] : []),
  ]);
  const base = new URL(postUrl(draft as Post), origin);
  const documents: [string, string][] = [["Article", draft.content || ""]];
  if (draft.kind === "project")
    for (const [key, value] of Object.entries(draft.caseStudy || {}))
      if (
        [
          "architecture",
          "deployment",
          "challenges",
          "lessons",
          "outcomes",
        ].includes(key) &&
        value
      )
        documents.push([key, String(value)]);
  for (const [field, content] of documents) {
    const tree = unified().use(remarkParse).parse(content) as Node;
    const nodes: Node[] = [];
    const walk = (node: Node) => {
      nodes.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);
    const definitions = new Map(
      nodes
        .filter((n) => n.type === "definition")
        .map((n) => [n.identifier, n.url]),
    );
    const anchors = new Set(articleOutline(content).map((h) => h.id));
    for (const node of nodes) {
      if (["image", "imageReference"].includes(node.type) && !node.alt?.trim())
        issues.push({
          field,
          line: node.position?.start.line,
          message: "Add descriptive alt text to this Markdown image.",
        });
      if (!["link", "linkReference"].includes(node.type)) continue;
      const href =
        node.type === "linkReference"
          ? definitions.get(node.identifier)
          : node.url;
      if (!href) {
        issues.push({
          field,
          line: node.position?.start.line,
          message:
            "This link is missing a destination or reference definition.",
        });
        continue;
      }
      let url: URL;
      try {
        url = new URL(href, base);
      } catch {
        issues.push({
          field,
          line: node.position?.start.line,
          message: `Check this link: ${href}`,
        });
        continue;
      }
      if (
        url.origin !== new URL(origin).origin &&
        url.origin !== SITE_URL &&
        url.origin !== "https://devops-chronicle.vercel.app"
      )
        continue;
      const pathname = url.pathname.replace(/\/$/, "") || "/";
      if (
        /^\/(media|uploads|branding|images)\//.test(pathname) ||
        ["/rss.xml", "/sitemap.xml"].includes(pathname)
      )
        continue;
      if (!known.has(pathname))
        issues.push({
          field,
          line: node.position?.start.line,
          message: `No public page or publishable article matches ${pathname}.`,
        });
      else if (pathname === base.pathname && url.hash) {
        let id = "";
        try {
          id = decodeURIComponent(url.hash.slice(1));
        } catch {
          /* Invalid encoding remains unmatched. */
        }
        if (!anchors.has(id))
          issues.push({
            field,
            line: node.position?.start.line,
            message: `No rendered heading matches ${url.hash} in this section.`,
          });
      }
    }
  }
  return issues;
}
