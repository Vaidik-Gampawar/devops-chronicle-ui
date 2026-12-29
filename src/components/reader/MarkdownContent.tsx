import {
  type ReactNode,
  isValidElement,
  useEffect,
  useMemo,
  useState,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import { Check, Copy, Terminal } from "lucide-react";
import { toast } from "sonner";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import nginx from "highlight.js/lib/languages/nginx";
import sql from "highlight.js/lib/languages/sql";
for (const [name, language] of Object.entries({
  bash,
  json,
  yaml,
  dockerfile,
  javascript,
  typescript,
  python,
  nginx,
  sql,
}))
  hljs.registerLanguage(name, language);
const aliases: Record<string, string> = {
  sh: "bash",
  shell: "bash",
  yml: "yaml",
  js: "javascript",
  ts: "typescript",
  py: "python",
  docker: "dockerfile",
};
function CodeSnippet({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const element = isValidElement<{ children?: ReactNode; className?: string }>(
    children,
  )
    ? children
    : null;
  const code = String(element?.props.children || "");
  const requested =
    element?.props.className?.replace("language-", "") || "text";
  const language = aliases[requested] || requested;
  const highlighted = useMemo(
    () =>
      hljs.getLanguage(language)
        ? hljs.highlight(code, { language, ignoreIllegals: true }).value
        : null,
    [code, language],
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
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
          <Terminal size={13} />
          {requested.toUpperCase()} / FIELD NOTES
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}{" "}
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>
      <pre>
        {highlighted ? (
          <code
            className="hljs"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}
const components: Components = {
  h2: ({ node, children, ...props }) => (
    <h2 {...props} id={`section-${node?.position?.start.line}`}>
      {children}
    </h2>
  ),
  h3: ({ node, children, ...props }) => (
    <h3 {...props} id={`section-${node?.position?.start.line}`}>
      {children}
    </h3>
  ),
  pre: ({ children }) => <CodeSnippet>{children}</CodeSnippet>,
  a: ({ href, children, ...props }) => (
    <a
      {...props}
      href={href}
      {...(/^https?:/.test(href || "")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {children}
    </a>
  ),
};
export default function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkBreaks]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
