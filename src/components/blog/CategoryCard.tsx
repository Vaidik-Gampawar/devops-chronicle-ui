import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { topicPath } from "../../../shared/seo.js";
import { categoryIcon } from "@/lib/category-icons";
interface Props {
  title: string;
  slug?: string;
  description: string;
  iconString: string;
  count?: number;
  index?: number;
}
export default function CategoryCard({
  title,
  slug,
  description,
  iconString,
  count,
  index = 0,
}: Props) {
  const Icon = categoryIcon(iconString);
  return (
    <Link to={topicPath({ name: title, slug })} className="topic-card">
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
