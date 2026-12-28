import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReaderActions } from "@/components/reader/ArticleExtras";
import MarkdownContent from "@/components/reader/MarkdownContent";
import PostsAdminForm from "@/components/admin/PostsAdminForm";
import { groupSeries, type Post } from "@/lib/chronicle";
import { readReaderState } from "@/lib/reader-state";
const article: Post = {
  title: "Docker notes",
  slug: "docker-notes",
  content: "## Start here\nUse a container.",
  categories: ["Docker"],
  createdAt: "2026-01-01",
  kind: "article",
};
beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("browser reading preferences", () => {
  it("persists bookmarks and completion and restores them on remount", () => {
    const view = render(
      <MemoryRouter>
        <ReaderActions post={article} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save for later" }));
    fireEvent.click(screen.getByRole("button", { name: "Mark as complete" }));
    expect(readReaderState().bookmarks[0].slug).toBe("docker-notes");
    expect(readReaderState().completed).toContain("docker-notes");
    view.unmount();
    render(
      <MemoryRouter>
        <ReaderActions post={article} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("button", { name: "Saved on this device" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Marked complete" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
  it("rejects malformed browser storage without breaking the site", () => {
    localStorage.setItem("chronicle-reader-v1", "{not json");
    expect(readReaderState()).toEqual({ bookmarks: [], completed: [] });
    localStorage.setItem(
      "chronicle-reader-v1",
      JSON.stringify({
        bookmarks: [
          { slug: "javascript:alert(1)", title: "bad", categories: [] },
        ],
        completed: ["bad/slug", "valid-slug"],
      }),
    );
    expect(readReaderState().bookmarks).toEqual([]);
    expect(readReaderState().completed).toEqual(["valid-slug"]);
  });
});
it("orders learning series by lesson number without mutating the source list", () => {
  const posts = [
    {
      ...article,
      slug: "two",
      series: { slug: "docker", title: "Docker from scratch", order: 2 },
    },
    {
      ...article,
      slug: "one",
      series: { slug: "docker", title: "Docker from scratch", order: 1 },
    },
  ];
  const groups = groupSeries(posts);
  expect(groups[0].posts.map((post) => post.slug)).toEqual(["one", "two"]);
  expect(posts[0].slug).toBe("two");
});
it("highlights code while escaping HTML instead of executing it", () => {
  render(
    <MarkdownContent
      content={
        "```html\n<script>alert(1)</script>\n```\n\n```bash\nprintf 'hello'\n```"
      }
    />,
  );
  expect(document.querySelector(".article-body script")).toBeNull();
  expect(document.querySelector("script")).toBeNull();
  expect(document.querySelector("pre code")?.textContent).toBe(
    "<script>alert(1)</script>\n",
  );
  expect(document.querySelector(".hljs-built_in")).not.toBeNull();
});
it("offers live preview and recovers a browser-autosaved editor draft", async () => {
  localStorage.setItem(
    "chronicle-editor:new",
    JSON.stringify({
      draft: {
        _id: "",
        version: 0,
        title: "Unsaved idea",
        slug: "unsaved-idea",
        description: "",
        content: "## A recovered lesson",
        categories: ["Docker"],
        tags: [],
        featuredImage: "",
        status: "draft",
        publishAt: "",
        kind: "article",
        series: { title: "", slug: "", order: 1 },
        caseStudy: {},
      },
      savedAt: "2026-01-01",
    }),
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () =>
        url.includes("/categories")
          ? [{ name: "Docker", description: "Containers", icon: "Container" }]
          : [],
    })),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <PostsAdminForm token="test-token" />
    </QueryClientProvider>,
  );
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Restore unsaved text" }),
    ).toBeInTheDocument(),
  );
  fireEvent.click(screen.getByRole("button", { name: "Restore unsaved text" }));
  expect(screen.getByDisplayValue("Unsaved idea")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Live preview" }));
  expect(
    screen.getByRole("heading", { name: "A recovered lesson" }),
  ).toBeInTheDocument();
});
it("flushes the newest editor text when leaving before the autosave timer", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => [] })),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <PostsAdminForm token="test-token" />
    </QueryClientProvider>,
  );
  await waitFor(() =>
    expect(screen.queryByText("Loading entries…")).not.toBeInTheDocument(),
  );
  fireEvent.change(screen.getByLabelText("Title", { exact: true }), {
    target: { value: "Last second idea" },
  });
  fireEvent.change(screen.getByLabelText("Markdown content"), {
    target: { value: "Do not lose these notes." },
  });
  view.unmount();
  const recovery = JSON.parse(
    localStorage.getItem("chronicle-editor:new") || "null",
  );
  expect(recovery.draft.content).toBe("Do not lose these notes.");
  expect(recovery.draft.title).toBe("Last second idea");
});
