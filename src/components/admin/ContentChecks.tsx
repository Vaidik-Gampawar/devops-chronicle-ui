import { useMemo } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { checkContent } from "@/lib/content-checks";
import type { Post, Category } from "@/lib/chronicle";
export default function ContentChecks({
  draft,
  posts,
  categories = [],
}: {
  draft: Pick<
    Post,
    "slug" | "content" | "description" | "kind" | "series" | "caseStudy"
  >;
  posts: Post[];
  categories?: Category[];
}) {
  const issues = useMemo(
    () => checkContent(draft, posts, window.location.origin, categories),
    [draft, posts, categories],
  );
  return (
    <details className="content-checks" open>
      <summary>
        <ClipboardCheck size={17} /> Before you publish{" "}
        <span className="mono">
          {issues.length ? `${issues.length} TO REVIEW` : "CHECKS CLEAR"}
        </span>
      </summary>
      <p>
        Checks the description, Markdown image alt text, internal page links,
        and current-section heading links. External URLs and image availability
        aren’t fetched. Suggestions don’t block saving or publishing.
      </p>
      {issues.length ? (
        <ul>
          {issues.map((issue, index) => (
            <li key={`${issue.field}-${index}`}>
              <span className="mono">
                {issue.field}
                {issue.line ? ` / line ${issue.line}` : ""}
              </span>
              <span>{issue.message}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="checks-clear">
          <CheckCircle2 size={16} /> No issues found in these checks. Review the
          preview before publishing.
        </p>
      )}
    </details>
  );
}
