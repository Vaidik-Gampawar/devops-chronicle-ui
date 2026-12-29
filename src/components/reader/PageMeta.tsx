import { useEffect } from "react";
const SITE = "https://devops-chronicle.vercel.app";
export default function PageMeta({
  title,
  description,
  pathname,
  image,
  noIndex = false,
}: {
  title: string;
  description: string;
  pathname: string;
  image?: string;
  noIndex?: boolean;
}) {
  useEffect(() => {
    document.title = title.includes("CommitYard")
      ? title
      : `${title} — CommitYard`;
    const tags: Record<string, string> = {
      description,
      "og:title": document.title,
      "og:site_name": "CommitYard",
      "og:description": description,
      "og:url": SITE + pathname,
      "og:image": image || `${SITE}/social-card.png?brand=commityard-logo`,
      "twitter:title": document.title,
      "twitter:description": description,
      "twitter:image": image || `${SITE}/social-card.png?brand=commityard-logo`,
      robots: noIndex ? "noindex,follow" : "index,follow",
    };
    for (const [name, content] of Object.entries(tags)) {
      const attribute = name.startsWith("og:") ? "property" : "name";
      let element = document.head.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${name}"]`,
      );
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.append(element);
      }
      element.content = content;
    }
    let canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = SITE + pathname;
  }, [title, description, pathname, image, noIndex]);
  return null;
}
