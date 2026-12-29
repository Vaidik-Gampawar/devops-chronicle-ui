import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import ContentState from "@/components/chronicle/ContentState";
import { postCard, topics, useCategories, usePostPage } from "@/lib/chronicle";
const PAGE_SIZE = 9;
export default function BlogListing() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const query = params.get("q") || "";
  const [search, setSearch] = useState(query);
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(query), 250);
    return () => window.clearTimeout(timer);
  }, [query]);
  const searching = search !== query;
  const requestedPage = Math.max(
    1,
    Math.floor(Number(params.get("page"))) || 1,
  );
  const posts = usePostPage({
    page: requestedPage,
    limit: PAGE_SIZE,
    category,
    search,
  });
  const categories = useCategories();
  const entries = posts.data?.posts || [];
  const total = posts.data?.total || 0;
  const pageCount = posts.data?.totalPages || 1;
  const page = posts.data?.page || requestedPage;
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key === "q" });
  }
  const names = (categories.data?.length ? categories.data : topics).map(
    (item) => item.name,
  );
  return (
    <>
      <Navbar />
      <main className="shell" id="main-content">
        <header className="page-intro">
          <div className="eyebrow">
            <span className="status-dot" /> THE JOURNAL / EVERY COMMIT COUNTS
          </div>
          <h1>
            Notes from the journey<span className="lime">.</span>
          </h1>
          <p>
            A growing collection of things I’ve built, broken, and figured out.
            Grab a topic and follow the thread.
          </p>
        </header>
        <section
          className="listing-content"
          aria-busy={posts.isFetching || searching}
        >
          <div className="listing-toolbar">
            <div className="search-field listing-search">
              <Search size={17} />
              <label className="sr-only" htmlFor="journal-search">
                Search journal
              </label>
              <input
                id="journal-search"
                type="search"
                placeholder="Search the journal…"
                value={query}
                onChange={(event) => update("q", event.target.value)}
              />
            </div>
            <span className="mono" role="status" aria-live="polite">
              {posts.isPending || searching
                ? "LOADING ENTRIES…"
                : `${String(total).padStart(2, "0")} ${total === 1 ? "ENTRY" : "ENTRIES"}${category ? ` / ${category}` : " / THE FULL COLLECTION"}`}
            </span>
          </div>
          <div className="journal-filter">
            <div className="filter-tabs" aria-label="Filter by topic">
              {[
                "",
                ...new Set([...names, ...(category ? [category] : [])]),
              ].map((name) => (
                <button
                  key={name}
                  className={category === name ? "selected" : ""}
                  aria-pressed={category === name}
                  onClick={() => update("category", name)}
                >
                  {name || "All entries"}
                </button>
              ))}
            </div>
            {(query || category) && (
              <Link to="/blog" className="text-link">
                <X size={12} /> Clear
              </Link>
            )}
          </div>
          {posts.isPending || searching || posts.isError || !entries.length ? (
            <ContentState
              loading={posts.isPending || searching}
              error={posts.isError}
              retry={() => posts.refetch()}
              empty={
                query || category ? "No entries match this search." : undefined
              }
              description={
                query || category
                  ? "Try a broader phrase or clear your filters to explore the full journal."
                  : undefined
              }
              action={
                query || category
                  ? { label: "View all entries", to: "/blog" }
                  : undefined
              }
            />
          ) : (
            <div className="post-grid">
              {entries.map((post) => (
                <PostCard key={post.slug} {...postCard(post)} />
              ))}
            </div>
          )}
          {!searching && pageCount > 1 && (
            <nav className="pagination" aria-label="Journal pages">
              <button
                disabled={page <= 1}
                onClick={() => update("page", String(page - 1))}
              >
                <ArrowLeft size={14} /> Previous
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button
                disabled={page >= pageCount}
                onClick={() => update("page", String(page + 1))}
              >
                Next <ArrowRight size={14} />
              </button>
            </nav>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
