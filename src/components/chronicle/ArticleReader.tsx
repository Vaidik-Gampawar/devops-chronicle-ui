import { useEffect, useMemo, useRef, useState } from "react";
import { useTrackReadingPosition } from "@/lib/reading-position";
import type { Post } from "@/lib/chronicle";
import { ChevronDown, List } from "lucide-react";
import MarkdownContent from "@/components/reader/MarkdownContent";
import { articleOutline } from "@/lib/article-outline";
function ReadingProgress({
  article,
}: {
  article: React.RefObject<HTMLElement>;
}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const element = article.current;
        if (!element) return;
        const rect = element.getBoundingClientRect();
        const visibleHeight = window.innerHeight - 130;
        const distance = Math.max(1, rect.height - visibleHeight);
        setProgress(
          Math.round(
            Math.max(0, Math.min(1, (130 - rect.top) / distance)) * 100,
          ),
        );
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    if (article.current) observer.observe(article.current);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [article]);
  return (
    <div className="reading-progress">
      <div className="mono">
        <span>READING PROGRESS</span>
        <span>{progress}%</span>
      </div>
      <div
        className="reading-progress-track"
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
export default function ArticleReader({
  content,
  post,
  resume = false,
}: {
  content: string;
  post?: Post;
  resume?: boolean;
}) {
  const article = useRef<HTMLElement>(null);
  useTrackReadingPosition(article, post, resume);
  const outline = useMemo(() => articleOutline(content), [content]);
  const [active, setActive] = useState("");
  const [outlineOpen, setOutlineOpen] = useState(
    () => !window.matchMedia("(max-width: 900px)").matches,
  );
  useEffect(() => {
    if (!article.current || !outline.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-130px 0px -55% 0px" },
    );
    article.current
      .querySelectorAll("h2[id],h3[id]")
      .forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [outline]);
  return (
    <div className="article-reader">
      <aside className="reader-sidebar">
        <div className="reader-sidebar-inner">
          <ReadingProgress article={article} />
          {!!outline.length && (
            <details
              className="reader-outline"
              open={outlineOpen}
              onToggle={(event) => setOutlineOpen(event.currentTarget.open)}
            >
              <summary>
                <List size={15} /> ON THIS PAGE{" "}
                <ChevronDown className="outline-chevron" size={15} />
              </summary>
              <nav aria-label="On this page">
                {outline.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => {
                      if (window.matchMedia("(max-width: 900px)").matches)
                        setOutlineOpen(false);
                    }}
                    className={`${item.depth === 3 ? "subheading" : ""} ${active === item.id ? "active" : ""}`}
                    aria-current={active === item.id ? "location" : undefined}
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
            </details>
          )}
          <p className="reader-note mono">
            TAKE YOUR TIME.
            <br />
            TRY THE COMMANDS.
            <br />
            MAKE IT YOURS.
          </p>
        </div>
      </aside>
      <article className="article-body" ref={article}>
        <MarkdownContent content={content} />
      </article>
    </div>
  );
}
