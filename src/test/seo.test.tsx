import { afterEach, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import PageMeta from "@/components/reader/PageMeta";
import {
  collectionMeta,
  brandedTitle,
  structuredData,
  topicMeta,
} from "../../shared/seo.js";
import { createQueryClient } from "@/lib/query-client";
import type { Post } from "@/lib/chronicle";
const post: Post = {
  title: "Docker field notes",
  slug: "docker-notes",
  content: "## Start",
  categories: ["Docker"],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-02",
  featuredImage: "/media/docker.webp",
};
afterEach(() => {
  cleanup();
  document
    .querySelectorAll(
      '#commityard-page-data,#commityard-structured-data,meta[name="commityard-indexable"]',
    )
    .forEach((el) => el.remove());
});
it("keeps pagination canonical while excluding internal search results", () => {
  const page = collectionMeta(
    "/blog",
    new URLSearchParams("page=2&utm_source=test"),
  );
  expect(page.pathname).toBe("/blog?page=2");
  expect(page.noIndex).toBe(false);
  expect(page.title).toContain("Page 2");
  const search = collectionMeta(
    "/blog",
    new URLSearchParams("q=docker&category=Docker"),
  );
  expect(search.noIndex).toBe(true);
  expect(search.pathname).toBe("/blog?q=docker&category=Docker");
});
it("replaces article schemas and social metadata on client navigation", () => {
  const view = render(
    <PageMeta
      title={post.title}
      description="Docker experiments."
      pathname="/blog/docker-notes"
      post={post}
    />,
  );
  expect(document.querySelector('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article",
  );
  expect(
    document.querySelector('meta[property="article:published_time"]'),
  ).not.toBeNull();
  let schema = JSON.parse(
    document.querySelector("#commityard-structured-data")!.textContent!,
  );
  expect(schema["@graph"].some((n) => n["@type"] === "BlogPosting")).toBe(true);
  view.rerender(<PageMeta pathname="/commands" />);
  schema = JSON.parse(
    document.querySelector("#commityard-structured-data")!.textContent!,
  );
  expect(schema["@graph"].some((n) => n["@type"] === "BlogPosting")).toBe(
    false,
  );
  expect(
    document.querySelector('meta[property="article:published_time"]'),
  ).toBeNull();
  expect(document.querySelector('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "website",
  );
  expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(
    document.querySelectorAll('script[type="application/ld+json"]'),
  ).toHaveLength(1);
});
it("preserves preview noindex and provides genuine author and topic breadcrumbs", () => {
  const policy = document.createElement("meta");
  policy.name = "commityard-indexable";
  policy.content = "false";
  document.head.append(policy);
  render(<PageMeta pathname="/" />);
  expect(
    document.querySelector('meta[name="robots"]')?.getAttribute("content"),
  ).toBe("noindex,follow");
  const meta = topicMeta({
    name: "CI/CD",
    slug: "cicd",
    description: "Build pipelines.",
    count: 2,
  });
  const graph = structuredData(meta)["@graph"];
  expect(
    graph
      .find((n) => n["@type"] === "BreadcrumbList")
      .itemListElement.map((i) => i.name),
  ).toEqual(["Home", "Topics", "CI/CD"]);
  expect(graph.find((n) => n["@type"] === "Person").name).toBe(
    "Vaidik Gampawar",
  );
});
it("reuses only public server query data and tolerates malformed data", () => {
  const script = document.createElement("script");
  script.id = "commityard-page-data";
  script.type = "application/json";
  script.textContent = JSON.stringify([
    { key: ["post", "docker-notes"], data: post },
    { key: ["admin", "stats"], data: { private: true } },
  ]);
  document.head.append(script);
  const client = createQueryClient();
  expect(client.getQueryData(["post", "docker-notes"])).toEqual(post);
  expect(client.getQueryData(["admin", "stats"])).toBeUndefined();
  expect(document.querySelector("#commityard-page-data")).toBeNull();
  const bad = document.createElement("script");
  bad.id = "commityard-page-data";
  bad.type = "application/json";
  bad.textContent = "{bad";
  document.head.append(bad);
  expect(() => createQueryClient()).not.toThrow();
});

it("omits redundant branding from a long search title without truncating its words", () => {
  const title =
    "Jenkins Not Working After an EC2 Restart? Understand the Real Root Cause";
  expect(brandedTitle(title)).toBe(title);
  expect(brandedTitle(`${title} — CommitYard`)).toBe(title);
  expect(brandedTitle("Docker field notes")).toBe(
    "Docker field notes — CommitYard",
  );
});
