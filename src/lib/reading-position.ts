import { useEffect, useState, type RefObject } from "react";
import type { Post } from "./chronicle";

const KEY = "commityard-reading-position-v1";
const EVENT = "commityard-reading-position-change";
export interface ReadingPosition {
  slug: string;
  kind: "article" | "project";
  fraction: number;
  updatedAt: number;
}
export function readReadingPosition(): ReadingPosition | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "null");
    if (
      !value || typeof value.slug !== "string" ||
      !/^[a-zA-Z0-9_-]{1,199}$/.test(value.slug) ||
      !["article", "project"].includes(value.kind) ||
      !Number.isFinite(value.fraction) || value.fraction < 0.02 || value.fraction > 1 ||
      !Number.isFinite(value.updatedAt)
    ) return null;
    return value;
  } catch { return null; }
}
export function saveReadingPosition(value: ReadingPosition | null) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch { /* Reading remains available when browser storage is blocked. */ }
}
export function useReadingPosition() {
  const [position, setPosition] = useState(readReadingPosition);
  useEffect(() => {
    const refresh = () => setPosition(readReadingPosition());
    window.addEventListener("storage", refresh);
    window.addEventListener(EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(EVENT, refresh);
    };
  }, []);
  return position;
}

// Positions are relative to the article, so a new screen size can still resume.
export function useTrackReadingPosition(article: RefObject<HTMLElement>, post?: Post, resume = false) {
  const slug = post?.slug;
  const kind = post?.kind;
  useEffect(() => {
    if (!slug || !article.current) return;
    const element = article.current;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending: ReadingPosition | null = null;
    let restoring = resume;
    const distance = () => Math.max(1, element.getBoundingClientRect().height - (window.innerHeight - 130));
    const flush = () => {
      if (pending) { saveReadingPosition(pending); pending = null; }
      clearTimeout(timer);
      timer = undefined;
    };
    const track = () => {
      if (restoring) return;
      const rect = element.getBoundingClientRect();
      const fraction = Math.max(0, Math.min(1, (130 - rect.top) / distance()));
      if (fraction < 0.02) return;
      pending = { slug, kind: kind === "project" ? "project" : "article", fraction, updatedAt: Date.now() };
      if (!timer) timer = setTimeout(flush, 1000);
    };
    const saved = readReadingPosition();
    if (resume && saved?.slug === slug) {
      // Wait for the route's initial scroll reset and the rendered article layout.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          window.scrollTo({ top: Math.max(0, window.scrollY + element.getBoundingClientRect().top - 130 + saved.fraction * distance()), behavior: "instant" });
          restoring = false;
        });
      });
    } else restoring = false;
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", track);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [article, slug, kind, resume]);
}
