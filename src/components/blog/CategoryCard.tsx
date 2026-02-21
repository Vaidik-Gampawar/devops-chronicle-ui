import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface CategoryCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  count: number;
  index?: number;
}

const CategoryCard = ({ title, description, icon: Icon, count, index = 0 }: CategoryCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to="/categories" className="group block">
        <div className="rounded-xl border border-border bg-card p-6 card-shadow hover:card-shadow-hover hover:border-primary/30 transition-all duration-300">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            <Icon className="h-6 w-6" />
          </div>
          <h3 className="font-semibold text-lg mb-1">{title}</h3>
          <p className="text-muted-foreground text-sm mb-3">{description}</p>
          <span className="text-xs font-medium text-primary">{count} posts</span>
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
