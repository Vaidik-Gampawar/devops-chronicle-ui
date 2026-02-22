import { Link } from "react-router-dom";
import { Clock, Calendar, ArrowRight, Terminal } from "lucide-react";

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

const PostCard = ({ title, description, categories = [], date, readTime, image, slug, featured = false }: PostCardProps) => {
  return (
    <div className={`group relative transition-all duration-500 hover:-translate-y-2 ${featured ? "md:col-span-2 lg:col-span-3" : ""}`}>
      <Link to={slug || "/blog/post-slug"}>
        <div className={`frost-card h-full flex flex-col ${featured ? "md:flex-row min-h-[450px]" : "min-h-[400px]"}`}>
          {/* Image */}
          <div className={`${featured ? "md:w-1/2" : "h-48"} relative overflow-hidden`}>
            {image ? (
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-arctic-dark to-card flex items-center justify-center">
                <Terminal className="h-12 w-12 text-frost-500/20" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-arctic-dark/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Content */}
          <div className={`p-8 flex flex-col flex-grow ${featured ? "md:w-1/2 justify-center" : ""}`}>
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="px-3 py-1 rounded-full bg-frost-500/10 text-frost-500 text-[10px] font-bold uppercase tracking-widest border border-frost-500/20"
                >
                  {cat}
                </span>
              ))}
            </div>

            <h3 className={`font-bold text-frost-100 group-hover:text-frost-500 transition-colors leading-tight mb-4 font-heading ${featured ? "text-3xl md:text-5xl" : "text-xl"}`}>
              {title}
            </h3>

            <p className="text-frost-300 text-sm mb-8 line-clamp-3 font-light leading-relaxed">
              {description}
            </p>

            <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between text-[10px] font-mono font-bold tracking-widest text-frost-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {date}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> {readTime}</span>
              </div>
              <div className="flex items-center gap-1 text-frost-500 group-hover:translate-x-1 transition-transform">
                OPEN_LOG <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PostCard;
