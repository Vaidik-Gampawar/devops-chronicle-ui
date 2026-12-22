import { BookOpen, RotateCcw } from "lucide-react";
interface Props {
  loading?: boolean;
  error?: boolean;
  retry?: () => void;
  empty?: string;
}
export default function ContentState({
  loading,
  error,
  retry,
  empty = "The next chapter is on its way.",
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
      <BookOpen size={25} strokeWidth={1.4} />
      <h3>{error ? "The journal is taking a breather." : empty}</h3>
      <p>
        {error
          ? "The entries couldn’t be loaded right now. Give it another try in a moment."
          : "Notes, experiments, and lessons from the journey will appear here."}
      </p>
      {error && retry && (
        <button onClick={retry} className="text-link">
          <RotateCcw size={14} /> Try again
        </button>
      )}
    </div>
  );
}
