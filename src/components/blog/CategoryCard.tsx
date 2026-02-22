import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Terminal, Server, Cloud, GitBranch, Container, Monitor, BookOpen, Cpu, Network, FolderKanban, Folder } from "lucide-react";

interface CategoryCardProps {
  title: string;
  description: string;
  iconString: string;
  count: number;
  index?: number;
}

const iconMap: { [key: string]: any } = {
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
  Folder
};

const CategoryCard = ({ title, description, iconString, count, index = 0 }: CategoryCardProps) => {
  const Icon = iconMap[iconString] || Folder;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <Link to={`/blog?category=${encodeURIComponent(title)}`}>
        <div className="frost-card p-10 h-full transition-all duration-500 hover:-translate-y-2 group-hover:shadow-frost-lg relative">
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-frost-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="h-16 w-16 flex items-center justify-center bg-frost-500/10 rounded-2xl group-hover:bg-frost-500 transition-all duration-500 relative z-10">
              <Icon className="h-8 w-8 text-frost-500 group-hover:text-arctic-dark transition-colors" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-2xl font-bold font-heading text-frost-100 group-hover:text-frost-500 transition-colors">
              {title}
            </h3>
            <p className="text-frost-300 text-sm leading-relaxed font-light line-clamp-2">
              {description}
            </p>
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-white/5 pt-6 font-mono">
            <span className="text-[10px] font-bold tracking-[0.2em] text-frost-400">INDEX_{String(index + 1).padStart(2, '0')}</span>
            <div className="flex items-center gap-2 text-frost-500 text-xs font-bold uppercase tracking-widest">
              {count} Units <ArrowRight className="h-4 w-4 group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
