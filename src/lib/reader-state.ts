import { useEffect, useState } from "react";
import type { Post } from "./chronicle";
const KEY = "chronicle-reader-v1";
const EVENT = "chronicle-reader-change";
export interface Bookmark {
  slug: string;
  title: string;
  kind: "article" | "project";
  categories: string[];
  savedAt: string;
}
export interface ReaderState {
  bookmarks: Bookmark[];
  completed: string[];
}
const EMPTY: ReaderState = { bookmarks: [], completed: [] };
const validSlug = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[a-zA-Z0-9_-]+$/.test(value) &&
  value.length < 200;
export function readReaderState(): ReaderState {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "{}");
    return {
      bookmarks: Array.isArray(data.bookmarks)
        ? data.bookmarks
            .filter(
              (item: Bookmark) =>
                validSlug(item.slug) &&
                typeof item.title === "string" &&
                Array.isArray(item.categories),
            )
            .slice(0, 500)
        : [],
      completed: Array.isArray(data.completed)
        ? data.completed.filter(validSlug).slice(0, 1000)
        : [],
    };
  } catch {
    return EMPTY;
  }
}
function writeReaderState(state: ReaderState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
export function useReaderState() {
  const [state, setState] = useState(readReaderState);
  useEffect(() => {
    const refresh = () => setState(readReaderState());
    window.addEventListener("storage", refresh);
    window.addEventListener(EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(EVENT, refresh);
    };
  }, []);
  function toggleBookmark(
    post: Pick<Post, "slug" | "title" | "kind" | "categories">,
  ) {
    const current = readReaderState();
    const exists = current.bookmarks.some((item) => item.slug === post.slug);
    return writeReaderState({
      ...current,
      bookmarks: exists
        ? current.bookmarks.filter((item) => item.slug !== post.slug)
        : [
            {
              slug: post.slug,
              title: post.title,
              kind:
                post.kind === "project"
                  ? ("project" as const)
                  : ("article" as const),
              categories: post.categories || [],
              savedAt: new Date().toISOString(),
            },
            ...current.bookmarks,
          ].slice(0, 500),
    });
  }
  function toggleCompleted(slug: string) {
    const current = readReaderState();
    return writeReaderState({
      ...current,
      completed: current.completed.includes(slug)
        ? current.completed.filter((value) => value !== slug)
        : [...current.completed, slug],
    });
  }
  return { ...state, toggleBookmark, toggleCompleted };
}
