import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
const DEVICE_KEY = "commityard-feedback-device-v1";
type Vote = "yes" | "no";
function cachedVote(slug: string): Vote | null {
  try {
    const value = localStorage.getItem(`commityard-feedback:${slug}`);
    return value === "yes" || value === "no" ? value : null;
  } catch {
    return null;
  }
}
export default function ArticleFeedback({ slug }: { slug: string }) {
  const [vote, setVote] = useState(() => cachedVote(slug));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function send(value: Vote) {
    setPending(true);
    setMessage("");
    try {
      let clientId: string;
      try {
        clientId = localStorage.getItem(DEVICE_KEY) || crypto.randomUUID();
        if (
          !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            clientId,
          )
        )
          clientId = crypto.randomUUID();
        localStorage.setItem(DEVICE_KEY, clientId);
      } catch {
        throw new Error(
          "Enable browser storage to submit feedback without counting this device twice.",
        );
      }
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || ""}/api/feedback/${encodeURIComponent(slug)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clientId, value }),
        },
      );
      const result = await response
        .json()
        .catch(() => ({
          message: "Feedback is temporarily unavailable. Try again later.",
        }));
      if (!response.ok)
        throw new Error(result.message || "Couldn’t save feedback.");
      setVote(value);
      try {
        localStorage.setItem(`commityard-feedback:${slug}`, value);
      } catch {
        /* Server acknowledgement remains visible. */
      }
      setMessage(
        "Thanks — your feedback is saved. You can change your answer.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Couldn’t save feedback. Try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="article-feedback" aria-labelledby="feedback-title">
      <div>
        <span className="eyebrow">HELP SHAPE THE NEXT FIELD NOTE</span>
        <h2 id="feedback-title">Was this helpful?</h2>
        <p>Your answer goes to the author. No account needed.</p>
      </div>
      <div className="feedback-buttons">
        {(["yes", "no"] as const).map((value) => (
          <button
            type="button"
            disabled={pending}
            aria-pressed={vote === value}
            key={value}
            onClick={() => send(value)}
          >
            {value === "yes" ? (
              <ThumbsUp size={17} />
            ) : (
              <ThumbsDown size={17} />
            )}{" "}
            {value === "yes" ? "Yes, helpful" : "Not yet"}
          </button>
        ))}
      </div>
      <p role="status" className="feedback-status">
        {pending
          ? "Saving your feedback…"
          : message ||
            (vote
              ? "Your previous answer is selected on this device."
              : "One answer per browser and article; you can update it. Feedback is retained for up to one year.")}
      </p>
    </section>
  );
}
