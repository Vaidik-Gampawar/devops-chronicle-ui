import { ArrowUpRight, BookOpen, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
interface Props {
  loading?: boolean;
  error?: boolean;
  retry?: () => void;
  empty?: string;
  description?: string;
  action?: { label: string; to: string };
}
export default function ContentState({
  loading,
  error,
  retry,
  empty = "The next chapter is on its way.",
  description = "Notes, experiments, and lessons from the journey will appear here.",
  action,
}: Props) {
  if (loading)
    return (
      <div className="loading-cards" aria-label="Loading journal" role="status">
        {[0, 1, 2].map((index) => (
          <div className="skeleton-card" key={index}>
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  return (
    <div className="content-state">
      <span className="state-icon">
        <BookOpen size={25} strokeWidth={1.4} />
      </span>
      <span className="mono state-label">
        {error ? "CONNECTION INTERRUPTED" : "ROOM TO EXPLORE"}
      </span>
      <h3>{error ? "The journal is taking a breather." : empty}</h3>
      <p>
        {error
          ? "The entries couldn’t be loaded right now. Give it another try in a moment."
          : description}
      </p>
      {error && retry && (
        <button onClick={retry} className="text-link">
          <RotateCcw size={14} /> Try again
        </button>
      )}
      {!error && action && (
        <Link className="button button-outline" to={action.to}>
          {action.label} <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}
