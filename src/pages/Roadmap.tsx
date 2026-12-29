import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Compass } from "lucide-react";
import { useMemo } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageMeta from "@/components/reader/PageMeta";
import ContentState from "@/components/chronicle/ContentState";
import { postUrl, usePosts } from "@/lib/chronicle";
import { buildRoadmap } from "@/lib/roadmap";
import { useReaderState } from "@/lib/reader-state";
import { toast } from "sonner";
export default function Roadmap() {
  const posts = usePosts();
  const state = useReaderState();
  const stages = useMemo(() => buildRoadmap(posts.data || []), [posts.data]);
  const total = stages.reduce((n, s) => n + s.posts.length, 0);
  const completed = stages.reduce(
    (n, s) =>
      n + s.posts.filter((p) => state.completed.includes(p.slug)).length,
    0,
  );
  return (
    <>
      <Navbar />
      <PageMeta
        title="DevOps Learning Roadmap — CommitYard"
        description="Follow published field notes from Linux and Git through containers, CI/CD, and cloud infrastructure. Track your reading progress on this device."
        pathname="/roadmap"
      />
      <main className="shell toolkit-page" id="main-content">
        <header className="page-intro">
          <div className="eyebrow">
            <Compass size={16} /> YOUR LEARNING ROADMAP / ONE STEP AT A TIME
          </div>
          <h1>
            A path through
            <br />
            the field notes<span className="lime">.</span>
          </h1>
          <p>
            A suggested order for the published journal, from the foundations to
            the cloud. Read, experiment, and mark each note complete when you’re
            ready.
          </p>
        </header>
        {posts.isPending || posts.isError ? (
          <ContentState
            loading={posts.isPending}
            error={posts.isError}
            retry={() => posts.refetch()}
          />
        ) : (
          <>
            <div className="roadmap-summary">
              <div>
                <span className="eyebrow">YOUR PROGRESS / THIS DEVICE</span>
                <strong>
                  {completed}
                  <span> / {total} notes complete</span>
                </strong>
                <p>
                  Uses the same completion marks as the article reader. This
                  tracks reading, not mastery.
                </p>
              </div>
              <div
                className="roadmap-progress"
                role="progressbar"
                aria-label="Roadmap reading progress"
                aria-valuenow={completed}
                aria-valuemin={0}
                aria-valuemax={Math.max(1, total)}
              >
                <span
                  style={{ width: `${total ? (completed / total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <ol className="roadmap-stages">
              {stages.map((stage, index) => {
                const count = stage.posts.filter((p) =>
                  state.completed.includes(p.slug),
                ).length;
                return (
                  <li key={stage.id} id={stage.id}>
                    <header className="roadmap-stage-heading">
                      <span className="roadmap-number mono">0{index + 1}</span>
                      <div>
                        <div className="eyebrow">
                          {stage.posts.length
                            ? `${count} / ${stage.posts.length} COMPLETE`
                            : "NOTES TO COME"}
                        </div>
                        <h2>{stage.title}</h2>
                        <p>{stage.description}</p>
                      </div>
                    </header>
                    {stage.posts.length ? (
                      <ul className="roadmap-lessons">
                        {stage.posts.map((post) => (
                          <li key={post.slug}>
                            <button
                              type="button"
                              aria-pressed={state.completed.includes(post.slug)}
                              aria-label={`Mark ${post.title} ${state.completed.includes(post.slug) ? "incomplete" : "complete"}`}
                              onClick={() => {
                                if (!state.toggleCompleted(post.slug))
                                  toast.error(
                                    "Couldn’t save progress in this browser.",
                                  );
                              }}
                            >
                              {state.completed.includes(post.slug) ? (
                                <Check size={16} />
                              ) : (
                                <span />
                              )}
                            </button>
                            <Link to={postUrl(post)}>
                              <span>
                                <strong>{post.title}</strong>
                                <small>{post.readTime || "Field note"}</small>
                              </span>
                              <ArrowUpRight size={17} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="roadmap-coming">
                        <p>
                          There aren’t any published notes in this stage yet.
                        </p>
                        <Link
                          className="text-link"
                          to={`/commands${stage.query === "Docker" ? "?topic=Docker" : ""}`}
                        >
                          Explore the command library <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
