import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import ArticleReader from "@/components/chronicle/ArticleReader";
import LearningPaths from "@/components/chronicle/LearningPaths";
import { articleOutline } from "@/lib/article-outline";
beforeEach(() => {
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
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const markdown =
  "## First **steps**\n\n```bash\n## Not a heading\nprintf 'hello'\n```\n\n## First **steps**\n\n### A `command`\n\nAnother section\n---\n";
describe("article navigation", () => {
  it("extracts real headings, ignores code fences, and gives duplicates distinct anchors", () => {
    const outline = articleOutline(markdown);
    expect(outline.map((item) => item.title)).toEqual([
      "First steps",
      "First steps",
      "A command",
      "Another section",
    ]);
    expect(new Set(outline.map((item) => item.id)).size).toBe(4);
    render(<ArticleReader content={markdown} />);
    const headings = screen.getAllByRole("heading");
    for (const item of outline) {
      expect(headings.find((heading) => heading.id === item.id)).toBeDefined();
      expect(
        screen
          .getAllByRole("link", { name: item.title })
          .some((link) => link.getAttribute("href") === `#${item.id}`),
      ).toBe(true);
    }
  });
  it("copies only the code content", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<ArticleReader content={"```bash\nprintf 'hello'\n```"} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Code copied" }),
      ).toBeInTheDocument(),
    );
    expect(writeText).toHaveBeenCalledWith("printf 'hello'\n");
  });
  it("keeps code available when clipboard access fails", async () => {
    vi.stubGlobal("navigator", {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    render(<ArticleReader content={"```bash\nprintf 'hello'\n```"} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Copy code" })).toBeEnabled(),
    );
    expect(document.querySelector("pre code")?.textContent).toBe(
      "printf 'hello'\n",
    );
  });
});
describe("learning paths", () => {
  it("switches routes and links each step to its matching journal search", () => {
    render(
      <MemoryRouter>
        <LearningPaths />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: /Linux & the shell/ }),
    ).toHaveAttribute("href", "/blog?q=Linux");
    fireEvent.mouseDown(screen.getByRole("tab", { name: "03 / DELIVERY" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(screen.getByRole("tab", { name: "03 / DELIVERY" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByRole("link", { name: /CI\/CD pipelines/ }),
    ).toHaveAttribute("href", "/blog?q=CI%2FCD");
    expect(
      screen.queryByRole("link", { name: /Linux & the shell/ }),
    ).not.toBeInTheDocument();
  });
});
