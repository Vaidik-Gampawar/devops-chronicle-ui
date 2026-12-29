import ResponsiveImage from "@/components/chronicle/ResponsiveImage";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  Cloud,
  GitBranch,
  Layers,
  Network,
  Terminal,
} from "lucide-react";
interface PostCardProps {
  title: string;
  description: string;
  categories: string[];
  date: string;
  readTime: string;
  image?: string;
  featured?: boolean;
  slug?: string;
}
export function PostArtwork({ category = "DevOps" }: { category?: string }) {
  const lower = category.toLowerCase();
  const Icon = lower.includes("docker")
    ? Box
    : lower.includes("kubernetes")
      ? Network
      : lower.includes("cloud") || lower.includes("aws")
        ? Cloud
        : lower.includes("ci") || lower.includes("git")
          ? GitBranch
          : lower.includes("terra")
            ? Layers
            : Terminal;
  return (
    <div
      className={`post-art art-${Icon === Box ? "blue" : Icon === Network ? "purple" : "green"}`}
      aria-hidden="true"
    >
      <div className="art-grid" />
      <div className="art-orbit" />
      <div className="art-symbol">
        <Icon size={53} strokeWidth={1.1} />
      </div>
      <span className="art-caption">
        {category.toUpperCase()} / FIELD NOTES
      </span>
      <span className="art-corner">↗</span>
    </div>
  );
}
export default function PostCard({
  title,
  description,
  categories = [],
  date,
  readTime,
  image,
  slug,
  featured,
}: PostCardProps) {
  return (
    <article className={`post-card ${featured ? "featured-card" : ""}`}>
      <Link to={slug || "/blog"} className="post-card-link">
        <div className="post-image">
          {image ? (
            <ResponsiveImage
              src={image}
              alt=""
              sizes={
                featured
                  ? "(min-width: 900px) 60vw, 100vw"
                  : "(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
              }
              fallback={<PostArtwork category={categories[0]} />}
            />
          ) : (
            <PostArtwork category={categories[0]} />
          )}
          <span className="post-image-arrow">
            <ArrowUpRight size={20} />
          </span>
        </div>
        <div className="post-body">
          <div className="post-categories">
            {featured && <span className="featured-label">FEATURED ENTRY</span>}
            {categories.slice(0, 2).map((category) => (
              <span key={category}>{category}</span>
            ))}
          </div>
          <h3>{title}</h3>
          <p>{description}</p>
          <div className="post-meta">
            <span>{date}</span>
            <span className="meta-divider">/</span>
            <span>{readTime}</span>
            {featured && (
              <span className="featured-read">
                Read the story <ArrowUpRight size={15} />
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
