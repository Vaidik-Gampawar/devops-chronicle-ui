import { useEffect } from "react";
import {
  PAGES,
  SITE_URL,
  brandedTitle,
  structuredData,
  textExcerpt,
  isoDate,
} from "../../../shared/seo.js";
import type { Post } from "@/lib/chronicle";
export interface MetaProps {
  title?: string;
  description?: string;
  pathname: string;
  image?: string;
  noIndex?: boolean;
  post?: Post;
  type?: string;
  label?: string;
  parent?: { name: string; pathname: string };
  items?: { name: string; url: string }[];
}
export default function PageMeta(props: MetaProps) {
  const config = PAGES[props.pathname.split("?")[0]] || {};
  const title = brandedTitle(props.title || config.title || "CommitYard");
  const description = textExcerpt(
    props.description || config.description || PAGES["/"].description,
    200,
  );
  const image =
    props.image || `${SITE_URL}/social-card.png?brand=transparent-v1`;
  const noIndex = props.noIndex ?? config.noIndex ?? false;
  const meta = { ...config, ...props, title, description, image };
  const graph = JSON.stringify(structuredData(meta));
  const isArticle = !!props.post;
  const articleTitle = props.post?.title;
  const published = isoDate(props.post?.publishAt || props.post?.createdAt);
  const modified = isoDate(props.post?.updatedAt || props.post?.createdAt);
  useEffect(() => {
    document.title = title;
    const preview =
      document.head.querySelector<HTMLMetaElement>(
        'meta[name="commityard-indexable"]',
      )?.content === "false";
    const tags: Record<string, string> = {
      description,
      author: "Vaidik Gampawar",
      "og:title": title,
      "og:site_name": "CommitYard",
      "og:type": isArticle ? "article" : "website",
      "og:locale": "en_US",
      "og:description": description,
      "og:url": SITE_URL + props.pathname,
      "og:image": image,
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": articleTitle || "CommitYard — Where ideas become builds.",
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt":
        articleTitle || "CommitYard — Where ideas become builds.",
      robots:
        noIndex || preview
          ? "noindex,follow"
          : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    };
    if (published)
      tags["article:published_time"] = new Date(published).toISOString();
    if (modified)
      tags["article:modified_time"] = new Date(modified).toISOString();
    if (isArticle) tags["article:author"] = SITE_URL + "/about";
    document.head
      .querySelectorAll('meta[property^="article:"]')
      .forEach((el) => el.remove());
    for (const [name, content] of Object.entries(tags)) {
      const attribute =
        name.startsWith("og:") || name.startsWith("article:")
          ? "property"
          : "name";
      const matches = document.head.querySelectorAll<HTMLMetaElement>(
        `meta[${attribute}="${name}"]`,
      );
      let element = matches[0];
      matches.forEach((e, i) => {
        if (i) e.remove();
      });
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.append(element);
      }
      element.content = content;
    }
    const matches = document.head.querySelectorAll<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    let canonical = matches[0];
    matches.forEach((e, i) => {
      if (i) e.remove();
    });
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = SITE_URL + props.pathname;
    document.head
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((el) => {
        if (el.id !== "commityard-structured-data") el.remove();
      });
    let schema = document.getElementById("commityard-structured-data");
    if (!schema) {
      schema = document.createElement("script");
      schema.id = "commityard-structured-data";
      schema.setAttribute("type", "application/ld+json");
      document.head.append(schema);
    }
    schema.textContent = graph;
  }, [
    title,
    description,
    image,
    noIndex,
    props.pathname,
    isArticle,
    articleTitle,
    published,
    modified,
    graph,
  ]);
  return null;
}
