import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Pipeline from "@/components/chronicle/Pipeline";
import BlogListing from "@/pages/BlogListing";
import { excerpt, Post, safeUrl } from "@/lib/chronicle";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function renderJournal(url: string, posts: Post[]) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string) => {
      const url = new URL(input, "http://localhost");
      const search = url.searchParams.get("search")?.toLowerCase() || "";
      const category = url.searchParams.get("category");
      const filtered = posts.filter(
        (post) =>
          (!category || post.categories.includes(category)) &&
          JSON.stringify(post).toLowerCase().includes(search),
      );
      const page = Number(url.searchParams.get("page") || 1);
      return {
        ok: true,
        json: async () => ({
          posts: filtered.slice((page - 1) * 9, page * 9),
          page,
          limit: 9,
          total: filtered.length,
          totalPages: Math.max(1, Math.ceil(filtered.length / 9)),
        }),
      };
    }),
  );
  client.setQueryData(
    ["categories"],
    [
      { name: "Docker", description: "Containers", icon: "Container" },
      { name: "Linux", description: "Servers", icon: "Terminal" },
    ],
  );
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <BlogListing />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
const posts: Post[] = [
  {
    title: "A Docker experiment",
    content: "Building containers",
    categories: ["Docker"],
    createdAt: "2026-01-01",
    slug: "docker-experiment",
  },
  {
    title: "Linux permissions",
    content: "Making sense of chmod",
    categories: ["Linux"],
    createdAt: "2026-01-02",
    slug: "linux-permissions",
  },
];
describe("pipeline demo", () => {
  it("runs all four stages and becomes available to run again", () => {
    vi.useFakeTimers();
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Run pipeline" }));
    expect(screen.getByRole("button", { name: "Running" })).toBeDisabled();
    expect(screen.getByText("git push origin main")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3400));
    expect(screen.getByRole("button", { name: "Run pipeline" })).toBeEnabled();
    expect(
      screen.getByText("kubectl apply -f deployment.yaml"),
    ).toBeInTheDocument();
  });
  it("lets readers inspect each stage", () => {
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Build" }));
    expect(
      screen.getByText("docker build -t commityard ."),
    ).toBeInTheDocument();
  });
});
describe("journal", () => {
  it("filters from the mobile topic selector and resets pagination", async () => {
    renderJournal("/blog?page=2", posts);
    fireEvent.change(screen.getByRole("combobox", { name: "FILTER BY TOPIC" }), { target: { value: "Linux" } });
    expect(await screen.findByRole("heading", { name: "Linux permissions" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "A Docker experiment" })).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "FILTER BY TOPIC" })).toHaveValue("Linux");
    fireEvent.click(screen.getByRole("link", { name: "Clear" }));
    expect(await screen.findByRole("heading", { name: "A Docker experiment" })).toBeInTheDocument();
  });
  it("combines the URL topic and search filters", async () => {
    renderJournal("/blog?category=Docker&q=experiment", posts);
    expect(
      await screen.findByRole("heading", { name: "A Docker experiment" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Linux permissions" }),
    ).not.toBeInTheDocument();
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search journal" }),
      { target: { value: "chmod" } },
    );
    expect(
      await screen.findByText("No entries match this search."),
    ).toBeInTheDocument();
  });
  it("paginates the collection and keeps the query in sync", async () => {
    renderJournal(
      "/blog",
      Array.from({ length: 10 }, (_, index) => ({
        ...posts[0],
        title: `Entry ${index}`,
        slug: `entry-${index}`,
      })),
    );
    expect(await screen.findAllByRole("article")).toHaveLength(9);
    fireEvent.click(screen.getByRole("link", { name: "Next" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(1));
    expect(
      screen.getByRole("heading", { name: "Entry 9" }),
    ).toBeInTheDocument();
  });
});
describe("content helpers", () => {
  it("keeps markdown syntax and code fences out of article previews", () => {
    expect(
      excerpt(
        "# Hello **world**\n```sh\nsecret command\n```\n[Read this](https://example.com)",
      ),
    ).toBe("Hello world Read this");
  });
  it("normalizes profile links and rejects unsafe schemes", () => {
    expect(safeUrl("github.com/Vaidik-Gampawar")).toBe(
      "https://github.com/Vaidik-Gampawar",
    );
    expect(safeUrl("javascript:alert(1)")).toBeUndefined();
  });
});
