import ResponsiveImage from "@/components/chronicle/ResponsiveImage";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ExternalLink,
  Github,
} from "lucide-react";
import { toast } from "sonner";
import {
  type Post,
  postUrl,
  groupSeries,
  usePosts,
  postCard,
  safeUrl,
} from "@/lib/chronicle";
import { useReaderState } from "@/lib/reader-state";
import PostCard from "@/components/blog/PostCard";
import MarkdownContent from "./MarkdownContent";
export function ReaderActions({ post }: { post: Post }) {
  const state = useReaderState();
  const saved = state.bookmarks.some((item) => item.slug === post.slug);
  const completed = state.completed.includes(post.slug);
  function change(action: () => boolean) {
    if (!action())
      toast.error(
        "This browser could not save your preferences. Check whether local storage is enabled.",
      );
  }
  return (
    <div className="reader-actions">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => change(() => state.toggleBookmark(post))}
      >
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{" "}
        {saved ? "Saved on this device" : "Save for later"}
      </button>
      <button
        type="button"
        aria-pressed={completed}
        onClick={() => change(() => state.toggleCompleted(post.slug))}
      >
        {completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}{" "}
        {completed ? "Marked complete" : "Mark as complete"}
      </button>
      <Link to="/saved">
        Your reading list <ArrowRight size={14} />
      </Link>
    </div>
  );
}
export function SeriesNavigation({ post }: { post: Post }) {
  const { data: posts = [] } = usePosts();
  const { completed } = useReaderState();
  const series = groupSeries(posts).find(
    (group) => group.slug === post.series?.slug,
  );
  if (!series) return null;
  const index = series.posts.findIndex((item) => item.slug === post.slug);
  const previous = series.posts[index - 1],
    next = series.posts[index + 1];
  return (
    <nav className="series-navigation" aria-label="Series navigation">
      <div>
        <Link to={`/series/${series.slug}`} className="mono">
          SERIES / {series.title}
        </Link>
        <span className="mono">
          {index + 1} OF {series.posts.length} ·{" "}
          {series.posts.filter((item) => completed.includes(item.slug)).length}{" "}
          COMPLETED
        </span>
      </div>
      <div>
        {previous ? (
          <Link to={postUrl(previous)}>
            <ArrowLeft size={16} />
            <span>
              <small>PREVIOUS LESSON</small>
              {previous.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={postUrl(next)}>
            <span>
              <small>NEXT LESSON</small>
              {next.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <Link to={`/series/${series.slug}`}>
            View the complete series <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </nav>
  );
}
export function RelatedPosts({ post }: { post: Post }) {
  const { data: posts = [] } = usePosts();
  const related = posts
    .filter((item) => item.slug !== post.slug)
    .map((item) => ({
      post: item,
      score:
        (item.categories || []).filter((c) => post.categories?.includes(c))
          .length *
          3 +
        (item.tags || []).filter((tag) => post.tags?.includes(tag)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (!related.length) return null;
  return (
    <section className="related-posts" aria-labelledby="related-title">
      <div className="section-heading">
        <div>
          <div className="eyebrow">KEEP FOLLOWING THE THREAD</div>
          <h2 id="related-title">A FEW MORE FIELD NOTES.</h2>
        </div>
      </div>
      <div className="post-grid">
        {related.map((item) => (
          <PostCard key={item.post.slug} {...postCard(item.post)} />
        ))}
      </div>
    </section>
  );
}
export function ProjectOverview({ post }: { post: Post }) {
  const study = post.caseStudy;
  if (post.kind !== "project" || !study) return null;
  return (
    <section className="project-overview" aria-label="Project overview">
      <div className="project-tech">
        {post.tags?.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="project-links">
        {safeUrl(study.repositoryUrl) && (
          <a
            href={safeUrl(study.repositoryUrl)}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={16} /> Source repository <ExternalLink size={13} />
          </a>
        )}
        {safeUrl(study.demoUrl) && (
          <a href={safeUrl(study.demoUrl)} target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> Live demo
          </a>
        )}
      </div>
      {safeUrl(study.architectureImage) && (
        <figure>
          <ResponsiveImage
            src={safeUrl(study.architectureImage)}
            alt={`Architecture diagram for ${post.title}`}
            loading="lazy"
          />
          <figcaption className="mono">ARCHITECTURE / {post.title}</figcaption>
        </figure>
      )}
    </section>
  );
}
export function ProjectDetails({ post }: { post: Post }) {
  const study = post.caseStudy;
  if (post.kind !== "project" || !study) return null;
  return (
    <section className="project-details">
      {(
        [
          { key: "architecture", title: "Architecture & decisions" },
          { key: "deployment", title: "Deployment walkthrough" },
          { key: "challenges", title: "What broke & how I fixed it" },
          { key: "lessons", title: "Lessons learned" },
          { key: "outcomes", title: "Results & next steps" },
        ] as const
      ).map((item) =>
        study[item.key] ? (
          <section
            key={item.key}
            className={`article-body project-section-${item.key}`}
            id={`project-${item.key}`}
          >
            <h2>{item.title}</h2>
            <MarkdownContent content={study[item.key] || ""} />
          </section>
        ) : null,
      )}
    </section>
  );
}
