import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRef } from "react";
import { readReadingPosition, saveReadingPosition, useTrackReadingPosition } from "@/lib/reading-position";
import ContinueReading from "@/components/reader/ContinueReading";
import type { Post } from "@/lib/chronicle";

const post: Post = { slug: "docker-notes", title: "Docker notes", content: "A note", kind: "article", categories: ["Docker"], createdAt: "2026-01-01" };
const saved = { slug: post.slug, kind: "article" as const, fraction: 0.4, updatedAt: 1 };
let top = 130;
beforeEach(() => {
  localStorage.clear();
  top = 130;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({ top, height: 2000, left: 0, right: 600, bottom: top + 2000, width: 600, x: 0, y: top, toJSON() {} }));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function Tracker({ resume = false }: { resume?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useTrackReadingPosition(ref, post, resume);
  return <article ref={ref}>A long field note</article>;
}
function card() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(["post", post.slug], post);
  return render(<QueryClientProvider client={client}><MemoryRouter><ContinueReading /></MemoryRouter></QueryClientProvider>);
}
it("saves meaningful scroll progress on exit without erasing bookmarks", () => {
  vi.useFakeTimers();
  localStorage.setItem("chronicle-reader-v1", '{"bookmarks":[],"completed":[]}');
  const view = render(<Tracker />);
  expect(readReadingPosition()).toBeNull();
  top = -400;
  fireEvent.scroll(window);
  expect(readReadingPosition()).toBeNull();
  view.unmount();
  expect(readReadingPosition()?.fraction).toBeGreaterThan(0.3);
  expect(localStorage.getItem("chronicle-reader-v1")).toBe('{"bookmarks":[],"completed":[]}');
});
it("resumes relative to the rendered article only when requested", () => {
  saveReadingPosition(saved);
  const view = render(<Tracker />);
  expect(window.scrollTo).not.toHaveBeenCalled();
  view.unmount();
  render(<Tracker resume />);
  expect(window.scrollTo).toHaveBeenCalledWith({ top: saved.fraction * (2000 - (window.innerHeight - 130)), behavior: "instant" });
});
it("ignores malformed positions and a position belonging to another article", () => {
  localStorage.setItem("commityard-reading-position-v1", JSON.stringify({ ...saved, slug: "javascript:alert(1)" }));
  expect(readReadingPosition()).toBeNull();
  saveReadingPosition({ ...saved, slug: "another-note" });
  render(<Tracker resume />);
  expect(window.scrollTo).not.toHaveBeenCalled();
});
it("shows a validated article link and lets the reader dismiss it", () => {
  saveReadingPosition(saved);
  card();
  expect(screen.getByRole("heading", { name: "Docker notes" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Continue reading" })).toHaveAttribute("href", "/blog/docker-notes?resume=1");
  fireEvent.click(screen.getByRole("button", { name: "Dismiss reading reminder" }));
  expect(screen.queryByRole("link", { name: "Continue reading" })).toBeNull();
  expect(readReadingPosition()).toBeNull();
});
it("hides completed notes and updates when completion changes", () => {
  saveReadingPosition(saved);
  card();
  act(() => {
    localStorage.setItem("chronicle-reader-v1", JSON.stringify({ bookmarks: [], completed: [post.slug] }));
    window.dispatchEvent(new Event("chronicle-reader-change"));
  });
  expect(screen.queryByRole("link", { name: "Continue reading" })).toBeNull();
});
it("does not interrupt reading if local storage is unavailable", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
  expect(() => saveReadingPosition(saved)).not.toThrow();
  expect(readReadingPosition()).toBeNull();
});
