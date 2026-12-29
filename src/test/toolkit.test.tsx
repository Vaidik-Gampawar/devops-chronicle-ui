import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Commands from "@/pages/Commands";
import ArticleFeedback from "@/components/reader/ArticleFeedback";
import ReadingPreferences from "@/components/reader/ReadingPreferences";
import {
  PREFERENCES_KEY,
  readPreferences,
  useReadingPreferences,
} from "@/lib/reading-preferences";
import { filterCommands, commands } from "@/lib/commands";
import { buildRoadmap } from "@/lib/roadmap";
import { checkContent } from "@/lib/content-checks";
import { type Post } from "@/lib/chronicle";
const post: Post = {
  title: "Docker basics",
  slug: "docker-basics",
  content: "## Start\n\nA note.",
  description: "A useful description.",
  categories: ["Docker"],
  createdAt: "2026-01-01",
  status: "published",
};
beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("command library", () => {
  it("combines all search terms with the selected tool", () => {
    expect(filterCommands("logs recent", "Docker").map((c) => c.id)).toEqual([
      "docker-logs",
    ]);
    expect(filterCommands("git", "Docker")).toEqual([]);
    expect(new Set(commands.map((c) => c.id)).size).toBe(commands.length);
  });
  it("supports linked searches, clear filters, and copying the exact command", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(
      <MemoryRouter initialEntries={["/commands?topic=Docker&q=logs"]}>
        <Commands />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Read recent container logs" }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Copy Read recent container logs" }),
    );
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "docker logs --tail 100 CONTAINER",
      ),
    );
    fireEvent.click(screen.getByRole("link", { name: "Clear filters" }));
    expect(
      screen.getAllByRole("button", { name: /^Cop(y|ied) / }),
    ).toHaveLength(commands.length);
  });
});
describe("learning roadmap", () => {
  it("assigns each published note once, prioritizes its title, and preserves the source", () => {
    const git = {
      ...post,
      title: "Git branches",
      slug: "git-branches",
      categories: ["CI/CD"],
    };
    const docker = { ...post, categories: ["CI/CD"], createdAt: "2026-01-02" };
    const other = {
      ...post,
      title: "A new experiment",
      categories: [],
      slug: "another-note",
    };
    const input = [docker, git, other, docker];
    const groups = buildRoadmap(input);
    expect(groups.find((g) => g.id === "version-control")?.posts[0].slug).toBe(
      git.slug,
    );
    expect(groups.find((g) => g.id === "containers")?.posts[0].slug).toBe(
      docker.slug,
    );
    expect(groups.find((g) => g.id === "further")?.posts[0].slug).toBe(
      other.slug,
    );
    expect(groups.flatMap((g) => g.posts)).toHaveLength(3);
    expect(input[0]).toBe(docker);
  });
});
describe("publishing checks", () => {
  it("ignores code examples and resolves reference links while flagging real issues", () => {
    const content =
      "## Start\n\n[Valid](/commands)\n\n[Published][note]\n\n[note]: /blog/docker-basics\n\n![]()\n\n```md\n![](/missing.png)\n[bad](/not-real)\n```\n\n[Draft](/blog/private-note)\n\n[Bad anchor](#missing)\n\n[Good anchor](#section-1)";
    const issues = checkContent({ ...post, description: "", content }, [
      post,
      { ...post, slug: "private-note", status: "draft" },
    ]);
    expect(issues).toHaveLength(4);
    expect(issues.some((i) => i.message.includes("/not-real"))).toBe(false);
    expect(issues.some((i) => i.message.includes("/blog/private-note"))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes("#missing"))).toBe(true);
  });
  it("recognizes due schedules and checks project-section images", () => {
    const issues = checkContent(
      {
        ...post,
        kind: "project",
        content: "[Due](/blog/due)",
        caseStudy: { architecture: "![](/images/diagram.png)" },
      },
      [{ ...post, slug: "due", status: "scheduled", publishAt: "2020-01-01" }],
    );
    expect(issues).toHaveLength(1);
    expect(issues[0].field).toBe("architecture");
  });
});
describe("reading preferences", () => {
  function PreferencesHarness() {
    const { preferences, update } = useReadingPreferences();
    return <ReadingPreferences value={preferences} onChange={update} />;
  }
  it("persists text size and exits focus mode with Escape", () => {
    const view = render(<PreferencesHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Large article text" }));
    fireEvent.click(screen.getByRole("button", { name: "Reading mode" }));
    expect(readPreferences()).toEqual({ size: 20, focus: true });
    view.unmount();
    render(<PreferencesHarness />);
    expect(
      screen.getByRole("button", { name: "Exit reading mode" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(readPreferences()).toEqual({ size: 20, focus: false });
  });
  it("rejects malformed and unsupported stored values", () => {
    localStorage.setItem(PREFERENCES_KEY, "null");
    expect(readPreferences()).toEqual({ size: 18, focus: false });
    localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ size: 200, focus: "true" }),
    );
    expect(readPreferences()).toEqual({ size: 18, focus: false });
  });
});
describe("article feedback", () => {
  it("saves only after server success and reuses the browser ID when changing an answer", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ value: "yes" }) });
    vi.stubGlobal("fetch", fetcher);
    render(<ArticleFeedback slug="docker-basics" />);
    fireEvent.click(screen.getByRole("button", { name: "Yes, helpful" }));
    await waitFor(() =>
      expect(localStorage.getItem("commityard-feedback:docker-basics")).toBe(
        "yes",
      ),
    );
    const first = JSON.parse(fetcher.mock.calls[0][1].body);
    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    await waitFor(() =>
      expect(localStorage.getItem("commityard-feedback:docker-basics")).toBe(
        "no",
      ),
    );
    expect(JSON.parse(fetcher.mock.calls[1][1].body).clientId).toBe(
      first.clientId,
    );
  });
  it("shows a failed submission without pretending it was saved", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ message: "Please try again later." }),
      }),
    );
    render(<ArticleFeedback slug="docker-basics" />);
    fireEvent.click(screen.getByRole("button", { name: "Yes, helpful" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Please try again later.",
      ),
    );
    expect(
      localStorage.getItem("commityard-feedback:docker-basics"),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Yes, helpful" }),
    ).toHaveAttribute("aria-pressed", "false");
  });
});

it("keeps publishing checks local and advisory", async () => {
  const { default: ContentChecks } =
    await import("@/components/admin/ContentChecks");
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  render(
    <ContentChecks
      draft={{
        ...post,
        description: "",
        content: "![](/images/example.png)\n\n[Missing](/blog/not-published)",
      }}
      posts={[post]}
    />,
  );
  expect(screen.getByText("3 TO REVIEW")).toBeInTheDocument();
  expect(screen.getByText(/Suggestions don’t block/)).toBeInTheDocument();
  expect(fetcher).not.toHaveBeenCalled();
});
it("shows feedback totals in the authenticated admin panel", async () => {
  const { default: FeedbackSummary } =
    await import("@/components/admin/FeedbackSummary");
  const { QueryClient, QueryClientProvider } =
    await import("@tanstack/react-query");
  const fetcher = vi
    .fn()
    .mockResolvedValue({
      ok: true,
      json: async () => [
        { title: "Docker basics", slug: "docker-basics", yes: 4, no: 1 },
      ],
    });
  vi.stubGlobal("fetch", fetcher);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <FeedbackSummary token="fixture-token" />
    </QueryClientProvider>,
  );
  await waitFor(() =>
    expect(
      screen.getByRole("cell", { name: "Docker basics" }),
    ).toBeInTheDocument(),
  );
  expect(screen.getByRole("cell", { name: "4" })).toBeInTheDocument();
  expect(fetcher.mock.calls[0][1].headers.Authorization).toBe(
    "Bearer fixture-token",
  );
});
