import { ArrowUpRight, BookOpen, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchResource, postUrl, type Post } from "@/lib/chronicle";
import { useReaderState } from "@/lib/reader-state";
import { saveReadingPosition, useReadingPosition } from "@/lib/reading-position";

export default function ContinueReading() {
  const position = useReadingPosition();
  const { completed } = useReaderState();
  const eligible = position && position.fraction < 0.98 && !completed.includes(position.slug);
  const post = useQuery({
    queryKey: ["post", position?.slug],
    queryFn: ({ signal }) => fetchResource<Post>(`posts/${encodeURIComponent(position!.slug)}`, signal),
    enabled: !!eligible,
    staleTime: 60000,
    retry: false,
  });
  if (!eligible || !post.data || post.isError) return null;
  const progress = Math.round(position.fraction * 100);
  return (
    <aside className="continue-reading shell" aria-labelledby="continue-reading-title">
      <BookOpen size={22} className="continue-reading-icon" aria-hidden="true" />
      <div className="continue-reading-copy">
        <span className="eyebrow">PICK UP WHERE YOU LEFT OFF / THIS DEVICE</span>
        <h2 id="continue-reading-title">{post.data.title}</h2>
        <div className="resume-progress"><span style={{ width: `${progress}%` }} /></div>
        <p>About {progress}% through this note.</p>
      </div>
      <Link className="button button-outline" to={`${postUrl(post.data)}?resume=1`}>Continue reading <ArrowUpRight size={16} /></Link>
      <button className="resume-dismiss" aria-label="Dismiss reading reminder" onClick={() => saveReadingPosition(null)}><X size={18} /></button>
    </aside>
  );
}
