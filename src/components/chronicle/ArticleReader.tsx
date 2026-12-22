import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, List, Terminal } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import { toast } from "sonner";
import { articleOutline } from "@/lib/article-outline";
function CodeSnippet({ children }: { children?: ReactNode }) {
  const code = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code.current?.textContent || "");
      setCopied(true);
    } catch {
      toast.error(
        "Couldn’t copy this snippet. You can select and copy it directly.",
      );
    }
  }
  return (
    <div className="code-snippet">
      <div className="code-snippet-toolbar">
        <span>
          <Terminal size={13} /> CODE / FIELD NOTES
        </span>
        <button
          onClick={copy}
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>
      <pre ref={code}>{children}</pre>
    </div>
  );
}
const components: Components = {
  h2: ({ node, children, ...props }) => (
    <h2 id={`section-${node?.position?.start.line}`} {...props}>
      {children}
    </h2>
  ),
  h3: ({ node, children, ...props }) => (
    <h3 id={`section-${node?.position?.start.line}`} {...props}>
      {children}
    </h3>
  ),
  pre: ({ children }) => <CodeSnippet>{children}</CodeSnippet>,
};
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
export default function ArticleReader({ content }: { content: string }) {
  const article = useRef<HTMLElement>(null);
  const outline = useMemo(() => articleOutline(content), [content]);
  const [active, setActive] = useState("");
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
            <details className="reader-outline" open>
              <summary>
                <List size={15} /> ON THIS PAGE
              </summary>
              <nav aria-label="On this page">
                {outline.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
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
        <ReactMarkdown remarkPlugins={[remarkBreaks]} components={components}>
          {content}
        </ReactMarkdown>
      </article>
    </div>
  );
}
