import { Link } from "react-router-dom";
import { Clock, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface PostCardProps {
  title: string;
  description: string;
  category: string;
  date: string;
  readTime: string;
  image?: string;
  featured?: boolean;
  slug?: string;
}

const PostCard = ({ title, description, category, date, readTime, image, featured, slug = "/blog/post" }: PostCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <Link to={slug} className="group block">
        <div className={`rounded-xl border border-border bg-card overflow-hidden card-shadow hover:card-shadow-hover transition-all duration-300 ${featured ? "md:flex" : ""}`}>
          {image && (
            <div className={`overflow-hidden ${featured ? "md:w-1/2" : "aspect-video"}`}>
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}
          <div className={`p-5 ${featured ? "md:w-1/2 md:p-8 flex flex-col justify-center" : ""}`}>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary mb-3">
              {category}
            </span>
            <h3 className={`font-bold mb-2 group-hover:text-primary transition-colors ${featured ? "text-2xl" : "text-lg"}`}>
              {title}
            </h3>
            <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{description}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {readTime}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PostCard;
