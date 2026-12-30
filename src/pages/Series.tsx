import { Link, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageMeta from "@/components/reader/PageMeta";
import ContentState from "@/components/chronicle/ContentState";
import { groupSeries, postUrl, usePosts } from "@/lib/chronicle";
import { useReaderState } from "@/lib/reader-state";
export default function Series() {
  const { slug } = useParams();
  const posts = usePosts();
  const groups = groupSeries(posts.data || []);
  const selected = slug ? groups.find((group) => group.slug === slug) : null;
  const { completed } = useReaderState();
  const title = selected?.title || "One topic. A little deeper";
  return (
    <>
      <Navbar />
      <PageMeta
        pathname={slug ? `/series/${slug}` : "/series"}
        {...(slug
          ? {
              title: selected
                ? `${selected.title} — CommitYard`
                : "Series not found — CommitYard",
              description: selected
                ? `Follow the ${selected.title} learning series on CommitYard.`
                : "Explore published DevOps learning series on CommitYard.",
              label: selected?.title || "Series not found",
              parent: { name: "Series", pathname: "/series" },
              type: "CollectionPage",
            }
          : {})}
        noIndex={
          !posts.isPending &&
          !posts.isError &&
          (slug ? !selected : !groups.length)
        }
        items={
          selected
            ? selected.posts.map((p) => ({ name: p.title, url: postUrl(p) }))
            : groups.map((g) => ({ name: g.title, url: `/series/${g.slug}` }))
        }
      />

      <main id="main-content" className="shell series-page">
        <header className="page-intro">
          <div className="eyebrow">
            <Layers size={15} /> THE LEARNING SERIES / CONNECT THE LESSONS
          </div>
          <h1>
            {title}
            <span className="lime">.</span>
          </h1>
          <p>
            Follow a topic from the first experiment to the next useful
            discovery. Completion is saved on this browser; no account needed.
          </p>
        </header>
        {posts.isPending || posts.isError ? (
          <ContentState
            loading={posts.isPending}
            error={posts.isError}
            retry={() => posts.refetch()}
          />
        ) : slug && !selected ? (
          <ContentState empty="This series is not available yet." />
        ) : selected ? (
          <ol className="series-lessons">
            {selected.posts.map((post, index) => (
              <li key={post.slug}>
                <Link to={postUrl(post)}>
                  <span className="series-lesson-number mono">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>{post.title}</strong>
                    <small>
                      {post.readTime || "5 min read"}
                      {completed.includes(post.slug) ? " · Completed" : ""}
                    </small>
                  </span>
                  {completed.includes(post.slug) ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <ArrowRight size={20} />
                  )}
                </Link>
              </li>
            ))}
          </ol>
        ) : groups.length ? (
          <div className="series-grid">
            {groups.map((group) => {
              const done = group.posts.filter((post) =>
                completed.includes(post.slug),
              ).length;
              return (
                <Link
                  key={group.slug}
                  to={`/series/${group.slug}`}
                  className="series-card"
                >
                  <Layers size={25} />
                  <h2>{group.title}</h2>
                  <p>
                    {group.posts.length}{" "}
                    {group.posts.length === 1 ? "lesson" : "lessons"} · {done}{" "}
                    completed
                  </p>
                  <div
                    className="series-progress"
                    aria-label={`${done} of ${group.posts.length} completed`}
                  >
                    <span
                      style={{ width: `${(done / group.posts.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-link">
                    Follow the series <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <ContentState empty="The first series is taking shape." />
        )}
      </main>
      <Footer />
    </>
  );
}
