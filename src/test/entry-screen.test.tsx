import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import EntryScreen from "@/components/chronicle/EntryScreen";
let root: HTMLDivElement;
let screen: HTMLDivElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(performance, "now").mockReturnValue(0);
  root = document.createElement("div");
  root.id = "root";
  root.setAttribute("inert", "");
  root.innerHTML = '<main id="main-content">The journal</main>';
  screen = document.createElement("div");
  screen.id = "entry-screen";
  screen.innerHTML = '<button id="entry-skip" disabled>Skip intro</button>';
  document.body.append(screen, root);
  document.body.classList.add("is-entering");
});
afterEach(() => {
  cleanup();
  root.remove();
  screen.remove();
  document.body.classList.remove("is-entering");
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it("reveals the already-mounted site and removes the intro after its fade", () => {
  render(<EntryScreen />);
  act(() => vi.advanceTimersByTime(1199));
  expect(root).toHaveAttribute("inert");
  act(() => vi.advanceTimersByTime(1));
  expect(root).not.toHaveAttribute("inert");
  expect(document.body).not.toHaveClass("is-entering");
  expect(screen).toHaveClass("entry-screen--leaving");
  act(() => vi.advanceTimersByTime(300));
  expect(document.getElementById("entry-screen")).toBeNull();
});
it("lets readers skip the intro and moves keyboard focus into the site", () => {
  render(<EntryScreen />);
  const skip = document.getElementById("entry-skip")!;
  expect(skip).toBeEnabled();
  skip.focus();
  fireEvent.click(skip);
  expect(root).not.toHaveAttribute("inert");
  expect(root.querySelector("main")).toHaveFocus();
  expect(screen).toHaveAttribute("aria-hidden", "true");
});
it("immediately reveals the site when reduced motion is requested", () => {
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => true,
  }));
  render(<EntryScreen />);
  act(() => vi.advanceTimersByTime(0));
  expect(root).not.toHaveAttribute("inert");
  expect(document.getElementById("entry-screen")).toBeNull();
});
