import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Clock,
  Code2,
  Eye,
  FilePlus2,
  History,
  Italic,
  Link2,
  List,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import MarkdownContent from "@/components/reader/MarkdownContent";
import { adminRequest } from "@/lib/admin-api";
import { type Category, type Post, postUrl } from "@/lib/chronicle";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import ContentChecks from "./ContentChecks";
interface Draft {
  _id: string;
  version: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  categories: string[];
  tags: string[];
  featuredImage: string;
  status: "draft" | "published" | "scheduled";
  publishAt: string;
  kind: "article" | "project";
  series: { title: string; slug: string; order: number };
  caseStudy: Required<NonNullable<Post["caseStudy"]>>;
}
const emptyDraft = (): Draft => ({
  _id: "",
  version: 0,
  title: "",
  slug: "",
  description: "",
  content: "",
  categories: [],
  tags: [],
  featuredImage: "",
  status: "draft",
  publishAt: "",
  kind: "article",
  series: { title: "", slug: "", order: 1 },
  caseStudy: {
    repositoryUrl: "",
    demoUrl: "",
    architectureImage: "",
    architecture: "",
    deployment: "",
    challenges: "",
    lessons: "",
    outcomes: "",
  },
});
function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function localDate(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function fromPost(post: Post): Draft {
  return {
    ...emptyDraft(),
    _id: post._id || "",
    version: post.__v || 0,
    title: post.title,
    slug: post.slug,
    content: post.content,
    description: post.description || "",
    categories: post.categories || [],
    tags: post.tags || [],
    featuredImage: post.featuredImage || "",
    kind: post.kind || "article",
    status: post.status || "draft",
    publishAt: localDate(post.publishAt),
    series: { ...emptyDraft().series, ...post.series },
    caseStudy: { ...emptyDraft().caseStudy, ...post.caseStudy },
  };
}
interface Revision {
  _id: string;
  createdAt: string;
  sourceVersion: number;
  snapshot: Partial<Draft>;
}
function readRecovery(id: string) {
  try {
    const value = JSON.parse(
      localStorage.getItem(`chronicle-editor:${id || "new"}`) || "null",
    );
    return value &&
      typeof value.draft?.content === "string" &&
      typeof value.draft?.title === "string"
      ? (value as { draft: Draft; savedAt: string })
      : null;
  } catch {
    return null;
  }
}
export default function PostsAdminForm({
  token,
  hideForm = false,
}: {
  token: string;
  hideForm?: boolean;
}) {
  const queryClient = useQueryClient();
  const [tagText, setTagText] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [recovery, setRecovery] = useState(() => readRecovery(""));
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const latestDraft = useRef({ draft, dirty });
  latestDraft.current = { draft, dirty };
  const flushRecovery = useCallback(() => {
    const current = latestDraft.current;
    if (!current.dirty) return;
    try {
      localStorage.setItem(
        `chronicle-editor:${current.draft._id || "new"}`,
        JSON.stringify({
          draft: current.draft,
          savedAt: new Date().toISOString(),
        }),
      );
    } catch {
      /* Manual server saves remain available when storage is blocked. */
    }
  }, []);
  useEffect(() => {
    window.addEventListener("pagehide", flushRecovery);
    window.addEventListener("beforeunload", flushRecovery);
    return () => {
      flushRecovery();
      window.removeEventListener("pagehide", flushRecovery);
      window.removeEventListener("beforeunload", flushRecovery);
    };
  }, [flushRecovery]);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [entries, topics] = await Promise.all([
        adminRequest<Post[]>(token, "/posts/admin"),
        adminRequest<Category[]>(token, "/categories"),
      ]);
      setPosts(entries);
      setCategories(topics);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load posts.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      try {
        const savedAt = new Date().toISOString();
        localStorage.setItem(
          `chronicle-editor:${draft._id || "new"}`,
          JSON.stringify({ draft, savedAt }),
        );
        setSavedAt(savedAt);
      } catch {
        setSavedAt("");
        toast.error(
          "Your browser could not autosave. Save a server draft before leaving this page.",
        );
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [draft, dirty]);
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDirty(true);
    setDraft((current) => ({
      ...current,
      [key]: value,
      ...(key === "title" && !current._id
        ? { slug: slugify(String(value)) }
        : {}),
    }));
  }
  function edit(post: Post) {
    if (saving) return;
    flushRecovery();
    setDraft(fromPost(post));
    setTagText((post.tags || []).join(", "));
    setDirty(false);
    setSavedAt("");
    setRecovery(readRecovery(post._id || ""));
    setRevisions([]);
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function newPost() {
    if (saving) return;
    flushRecovery();
    setDraft(emptyDraft());
    setTagText("");
    setDirty(false);
    setSavedAt("");
    setRecovery(readRecovery(""));
    setRevisions([]);
    setHistoryOpen(false);
  }
  function format(prefix: string, suffix = prefix) {
    const input = textarea.current;
    if (!input) return;
    const start = input.selectionStart,
      end = input.selectionEnd;
    const selection = draft.content.slice(start, end) || "text";
    update(
      "content",
      draft.content.slice(0, start) +
        prefix +
        selection +
        suffix +
        draft.content.slice(end),
    );
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selection.length,
      );
    });
  }
  async function save(status: Draft["status"]) {
    if (
      !draft.title.trim() ||
      !draft.slug ||
      !draft.content.trim() ||
      !draft.categories.length
    )
      return toast.error(
        "Add a title, URL slug, content, and at least one category.",
      );
    if (draft.series.title && !draft.series.slug)
      return toast.error("Add a slug for the learning series.");
    if (
      status === "scheduled" &&
      (!draft.publishAt || new Date(draft.publishAt) <= new Date())
    )
      return toast.error("Choose a future publishing date and time.");
    setSaving(true);
    try {
      const payload = {
        ...draft,
        version: draft.version,
        status,
        publishAt:
          status === "scheduled"
            ? new Date(draft.publishAt).toISOString()
            : null,
        readTime: `${Math.max(1, Math.ceil(draft.content.split(/\s+/).length / 200))} min read`,
      };
      const saved = await adminRequest<Post>(
        token,
        draft._id ? `/posts/${draft._id}` : "/posts",
        { method: draft._id ? "PUT" : "POST", body: JSON.stringify(payload) },
      );
      try {
        localStorage.removeItem(`chronicle-editor:${draft._id || "new"}`);
      } catch {
        /* Browser storage may be disabled. */
      }
      setDraft(fromPost(saved));
      setDirty(false);
      setRecovery(null);
      setSavedAt("");
      setHistoryOpen(false);
      toast.success(
        status === "scheduled"
          ? "Post scheduled. It becomes public at the selected time."
          : status === "draft"
            ? "Server draft saved."
            : "Post published.",
      );
      await load();
      queryClient.invalidateQueries({ queryKey: ["publishedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["postPage"] });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save this post.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function loadHistory() {
    if (!draft._id) return;
    try {
      setRevisions(
        await adminRequest<Revision[]>(token, `/posts/${draft._id}/revisions`),
      );
      setHistoryOpen(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load revisions.",
      );
    }
  }
  async function restore(revision: Revision) {
    setSaving(true);
    try {
      const post = await adminRequest<Post>(
        token,
        `/posts/${draft._id}/revisions/${revision._id}/restore`,
        { method: "POST", body: JSON.stringify({ version: draft.version }) },
      );
      edit(post);
      toast.success(
        "Revision restored as a private draft. Review it before publishing.",
      );
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not restore revision.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove() {
    if (!deleteId) return;
    try {
      await adminRequest(token, `/posts/${deleteId}`, { method: "DELETE" });
      if (draft._id === deleteId) newPost();
      toast.success("Post removed.");
      await load();
      queryClient.invalidateQueries({ queryKey: ["publishedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["postPage"] });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove post.",
      );
    } finally {
      setDeleteId(null);
    }
  }
  return (
    <div className="admin-posts">
      {(!hideForm || draft._id) && (
        <section className="admin-editor">
          <fieldset disabled={saving}>
            <div className="admin-section-heading">
              <div>
                <span className="eyebrow">THE WRITING DESK</span>
                <h2>
                  {draft._id ? "Edit your field notes" : "Start a new entry"}
                </h2>
              </div>
              <button type="button" onClick={newPost} className="admin-button">
                <FilePlus2 size={15} /> New entry
              </button>
            </div>
            <div className="autosave-status mono" role="status">
              {saving
                ? "Saving…"
                : dirty
                  ? savedAt
                    ? `Autosaved on this browser at ${new Date(savedAt).toLocaleTimeString()}`
                    : "Unsaved changes — autosaving locally…"
                  : "Server version loaded. Local recovery is saved while you type."}
            </div>
            {recovery && (
              <div className="draft-recovery">
                <span>
                  An unsaved browser draft from{" "}
                  {new Date(recovery.savedAt).toLocaleString()} is available
                  {recovery.draft.version !== draft.version
                    ? " from an older server version"
                    : ""}
                  .
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraft({
                      ...recovery.draft,
                      _id: draft._id,
                      version: draft.version,
                    });
                    setTagText((recovery.draft.tags || []).join(", "));
                    setDirty(true);
                    setRecovery(null);
                  }}
                >
                  Restore unsaved text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem(
                        `chronicle-editor:${draft._id || "new"}`,
                      );
                    } catch {
                      /* Browser storage is optional. */
                    }
                    setRecovery(null);
                  }}
                >
                  Discard recovery
                </button>
              </div>
            )}
            <div className="editor-fields">
              <label>
                Entry type
                <select
                  value={draft.kind}
                  onChange={(event) =>
                    update("kind", event.target.value as Draft["kind"])
                  }
                >
                  <option value="article">Journal article</option>
                  <option value="project">Project case study</option>
                </select>
              </label>
              <label>
                Title
                <input
                  maxLength={200}
                  value={draft.title}
                  onChange={(event) => update("title", event.target.value)}
                  placeholder="What did you learn or build?"
                />
              </label>
              <label>
                URL slug
                <input
                  value={draft.slug}
                  pattern="[a-z0-9-]+"
                  onChange={(event) =>
                    update("slug", slugify(event.target.value))
                  }
                  placeholder="a-useful-field-note"
                />
              </label>
              <label>
                Search/share description
                <input
                  maxLength={160}
                  value={draft.description}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  placeholder="A clear summary for readers and search engines"
                />
                <small>{draft.description.length}/160 characters</small>
              </label>
            </div>
            <fieldset className="editor-categories">
              <legend>Topics — select at least one</legend>
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.name}
                  aria-pressed={draft.categories.includes(category.name)}
                  onClick={() =>
                    update(
                      "categories",
                      draft.categories.includes(category.name)
                        ? draft.categories.filter(
                            (value) => value !== category.name,
                          )
                        : [...draft.categories, category.name],
                    )
                  }
                >
                  {category.name}
                </button>
              ))}
              {!categories.length && (
                <p>Create a category in the Topics tab before publishing.</p>
              )}
            </fieldset>
            <div className="editor-fields">
              <label>
                Tags — separated by commas
                <input
                  value={tagText}
                  onChange={(event) => {
                    setTagText(event.target.value);
                    update(
                      "tags",
                      event.target.value
                        .split(",")
                        .map((value) => value.trim())
                        .filter(Boolean),
                    );
                  }}
                />
              </label>
              <label>
                Cover image URL
                <input
                  type="url"
                  value={draft.featuredImage}
                  onChange={(event) =>
                    update("featuredImage", event.target.value)
                  }
                  placeholder="https://… or leave blank for topic artwork"
                />
              </label>
            </div>
            <div className="editor-toolbar">
              {[
                { icon: Bold, label: "Bold", prefix: "**" },
                { icon: Italic, label: "Italic", prefix: "_" },
                {
                  icon: Code2,
                  label: "Code block",
                  prefix: "\n```bash\n",
                  suffix: "\n```\n",
                },
                { icon: List, label: "List", prefix: "\n- ", suffix: "" },
                {
                  icon: Link2,
                  label: "Link",
                  prefix: "[",
                  suffix: "](https://example.com)",
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  aria-label={item.label}
                  onClick={() => format(item.prefix, item.suffix)}
                >
                  <item.icon size={16} />
                </button>
              ))}
              <button
                type="button"
                aria-pressed={showPreview}
                onClick={() => setShowPreview(!showPreview)}
              >
                <Eye size={16} />{" "}
                {showPreview ? "Hide preview" : "Live preview"}
              </button>
            </div>
            <div
              className={`editor-writing ${showPreview ? "with-preview" : ""}`}
            >
              <label>
                <span className="sr-only">Markdown content</span>
                <textarea
                  ref={textarea}
                  rows={18}
                  value={draft.content}
                  onChange={(event) => update("content", event.target.value)}
                  placeholder="Write in Markdown. Explain the decisions, include the commands, keep the lessons."
                />
              </label>
              {showPreview && (
                <div
                  className="article-body editor-preview"
                  aria-label="Live Markdown preview"
                >
                  <MarkdownContent
                    content={
                      draft.content ||
                      "*Your preview appears here as you write.*"
                    }
                  />
                </div>
              )}
            </div>
            <details className="editor-options">
              <summary>Learning series & lesson order</summary>
              <div className="editor-fields">
                <label>
                  Series title
                  <input
                    value={draft.series.title}
                    onChange={(event) =>
                      update("series", {
                        ...draft.series,
                        title: event.target.value,
                        slug: slugify(event.target.value),
                      })
                    }
                    placeholder="Docker from the ground up"
                  />
                </label>
                <label>
                  Series URL slug
                  <input
                    value={draft.series.slug}
                    onChange={(event) =>
                      update("series", {
                        ...draft.series,
                        slug: slugify(event.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  Lesson order
                  <input
                    type="number"
                    min={1}
                    value={draft.series.order}
                    onChange={(event) =>
                      update("series", {
                        ...draft.series,
                        order: Math.max(1, Number(event.target.value) || 1),
                      })
                    }
                  />
                </label>
              </div>
            </details>
            {draft.kind === "project" && (
              <details className="editor-options" open>
                <summary>Project case study</summary>
                <div className="editor-fields">
                  {(
                    [
                      { key: "repositoryUrl", label: "GitHub repository URL" },
                      { key: "demoUrl", label: "Live demo URL" },
                      {
                        key: "architectureImage",
                        label: "Architecture diagram image URL",
                      },
                    ] as const
                  ).map((item) => (
                    <label key={item.key}>
                      {item.label}
                      <input
                        type="url"
                        value={draft.caseStudy[item.key]}
                        onChange={(event) =>
                          update("caseStudy", {
                            ...draft.caseStudy,
                            [item.key]: event.target.value,
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
                {(
                  [
                    { key: "architecture", label: "Architecture & decisions" },
                    { key: "deployment", label: "Deployment walkthrough" },
                    { key: "challenges", label: "Failures & fixes" },
                    { key: "lessons", label: "Lessons learned" },
                    { key: "outcomes", label: "Results & next steps" },
                  ] as const
                ).map((item) => (
                  <label className="editor-long-field" key={item.key}>
                    {item.label} — Markdown
                    <textarea
                      rows={4}
                      value={draft.caseStudy[item.key]}
                      onChange={(event) =>
                        update("caseStudy", {
                          ...draft.caseStudy,
                          [item.key]: event.target.value,
                        })
                      }
                    />
                  </label>
                ))}
              </details>
            )}
            <ContentChecks
              draft={draft}
              posts={posts}
              categories={categories}
            />
            <div className="editor-publish">
              <div>
                <label>
                  Publish later — your local time
                  <input
                    type="datetime-local"
                    value={draft.publishAt}
                    onChange={(event) =>
                      update("publishAt", event.target.value)
                    }
                  />
                </label>
                <small>
                  Time zone: {Intl.DateTimeFormat().resolvedOptions().timeZone}.
                  Scheduled entries appear on public requests after the selected
                  time.
                </small>
              </div>
              <div className="editor-save-buttons">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => save("draft")}
                  className="admin-button"
                >
                  <Save size={15} /> Save server draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => save("scheduled")}
                  className="admin-button"
                >
                  <Clock size={15} /> Schedule
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => save("published")}
                  className="button button-primary"
                >
                  Publish now
                </button>
                {draft._id && (
                  <button
                    type="button"
                    onClick={loadHistory}
                    className="admin-button"
                  >
                    <History size={15} /> Revisions
                  </button>
                )}
              </div>
            </div>
            {historyOpen && (
              <section className="revision-history">
                <h3>Revision history</h3>
                <p>
                  Up to 20 previous versions are retained. Restoring creates a
                  draft and preserves the current version.
                </p>
                {!revisions.length ? (
                  <p>No previous versions yet.</p>
                ) : (
                  revisions.map((revision) => (
                    <details key={revision._id}>
                      <summary>
                        {new Date(revision.createdAt).toLocaleString()} —{" "}
                        {revision.snapshot.title}
                      </summary>
                      <pre>{revision.snapshot.content}</pre>
                      <button
                        disabled={saving}
                        type="button"
                        onClick={() => restore(revision)}
                        className="admin-button"
                      >
                        <History size={15} /> Restore as draft
                      </button>
                    </details>
                  ))
                )}
              </section>
            )}
          </fieldset>
        </section>
      )}
      <section className="admin-table-section">
        <div className="admin-section-heading">
          <h2>All entries</h2>
          <button onClick={load} className="admin-button">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
        {loading ? (
          <p>Loading entries…</p>
        ) : !posts.length ? (
          <p>No entries yet. Start with a server draft.</p>
        ) : (
          <div className="admin-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Type</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post._id}>
                    <td>
                      <strong>{post.title}</strong>
                      {post.series?.title && (
                        <small>
                          {post.series.title} / lesson {post.series.order}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className={`post-status status-${post.status}`}>
                        {post.status === "scheduled" &&
                        post.publishAt &&
                        new Date(post.publishAt) <= new Date()
                          ? "published"
                          : post.status}
                      </span>
                      {post.status === "scheduled" && post.publishAt && (
                        <small>
                          {new Date(post.publishAt).toLocaleString()}
                        </small>
                      )}
                    </td>
                    <td>{post.kind || "article"}</td>
                    <td>
                      {new Date(
                        post.updatedAt || post.createdAt,
                      ).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          disabled={saving}
                          onClick={() => edit(post)}
                          aria-label={`Edit ${post.title}`}
                        >
                          <Save size={15} />
                        </button>
                        {(post.status === "published" ||
                          (post.status === "scheduled" &&
                            post.publishAt &&
                            new Date(post.publishAt) <= new Date())) && (
                          <a
                            href={postUrl(post)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`View ${post.title}`}
                          >
                            <Eye size={15} />
                          </a>
                        )}
                        <button
                          disabled={saving}
                          onClick={() => setDeleteId(post._id || null)}
                          aria-label={`Delete ${post.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        onConfirm={remove}
        title="Delete this entry?"
        description="This removes the entry and its revision history. Make a backup first if you may need it later."
      />
    </div>
  );
}
