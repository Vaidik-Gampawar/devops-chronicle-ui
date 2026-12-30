import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ThemeProvider } from "next-themes";
import { MemoryRouter } from "react-router-dom";
import ThemeToggle from "@/components/layout/ThemeToggle";
import Navbar from "@/components/layout/Navbar";
import ArticleReader from "@/components/chronicle/ArticleReader";
beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("defaults to dark and preserves the reader's selected theme after remount", async () => {
  function Toggle() {
    return (
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        storageKey="chronicle-theme"
      >
        <ThemeToggle />
      </ThemeProvider>
    );
  }
  const view = render(<Toggle />);
  await waitFor(() => expect(document.documentElement).toHaveClass("dark"));
  fireEvent.click(
    screen.getByRole("button", { name: "Switch to light theme" }),
  );
  await waitFor(() => expect(document.documentElement).toHaveClass("light"));
  expect(localStorage.getItem("chronicle-theme")).toBe("light");
  view.unmount();
  render(<Toggle />);
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeInTheDocument(),
  );
});
it("closes mobile navigation with Escape and returns focus to its trigger", () => {
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
  expect(document.getElementById("mobile-navigation")).not.toBeNull();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(document.getElementById("mobile-navigation")).toBeNull();
  expect(screen.getByRole("button", { name: "Open navigation" })).toHaveFocus();
});
it("starts article contents collapsed on mobile while keeping section anchors available", () => {
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    matches: query.includes("max-width: 900px"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  render(
    <ArticleReader
      content={"## Start here\nA useful note.\n\n## Next steps\nKeep building."}
    />,
  );
  expect(document.querySelector(".reader-outline")).not.toHaveAttribute("open");
  expect(screen.getByRole("heading", { name: "Start here" })).toHaveAttribute(
    "id",
  );
  expect(screen.getByText("ON THIS PAGE")).toBeInTheDocument();
});

it("identifies Topics as the current mobile destination on a topic detail page", () => {
  render(<MemoryRouter initialEntries={["/topics/linux"]}><Navbar /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
  const mobile = document.getElementById("mobile-navigation")!;
  const topics = Array.from(mobile.querySelectorAll("a")).find((a) => a.textContent?.includes("TOPICS"))!;
  expect(topics).toHaveAttribute("aria-current", "page");
  expect(topics).toHaveClass("active");
});
