import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Cloud,
  Container,
  Cpu,
  Folder,
  FolderKanban,
  GitBranch,
  Layers,
  Monitor,
  Network,
  Server,
  Terminal,
} from "lucide-react";
const icons = {
  Terminal,
  Server,
  Cloud,
  GitBranch,
  Container,
  Monitor,
  BookOpen,
  Cpu,
  Network,
  FolderKanban,
  Folder,
  Layers,
  Box,
};
interface Props {
  title: string;
  description: string;
  iconString: string;
  count?: number;
  index?: number;
}
export default function CategoryCard({
  title,
  description,
  iconString,
  count,
  index = 0,
}: Props) {
  const Icon = icons[iconString as keyof typeof icons] || Folder;
  return (
    <Link
      to={`/blog?category=${encodeURIComponent(title)}`}
      className="topic-card"
    >
      <div className="topic-top">
        <span className={`topic-icon topic-color-${index % 4}`}>
          <Icon size={22} strokeWidth={1.5} />
        </span>
        <ArrowUpRight size={17} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="topic-bottom">
        <span className="mono">
          {count === undefined
            ? "EXPLORE TOPIC"
            : `${String(count).padStart(2, "0")} ${count === 1 ? "ENTRY" : "ENTRIES"}`}
        </span>
        <span className="mono">{String(index + 1).padStart(2, "0")}</span>
      </div>
    </Link>
  );
}
