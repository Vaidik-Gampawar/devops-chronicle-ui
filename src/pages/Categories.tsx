import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Terminal, Container, Cpu, Cloud, GitBranch, Monitor, FolderKanban, BookOpen } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CategoryCard from "@/components/blog/CategoryCard";

// Dynamically fetched from the database API

const Categories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || "";
        const res = await fetch(`${apiUrl}/api/categories`);
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await res.json();
        setCategories(data.map((cat: any) => ({
          title: cat.name,
          description: cat.description,
          iconString: cat.icon,
          count: cat.count || 0
        })));
      } catch (err) {
        console.error("Failed to load categories", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <div className="flex items-center gap-2 text-primary font-mono text-xs mb-3">
            <span className="h-1 w-8 bg-primary/30 rounded-full" />
            <span>CLUSTER_TOPOLOGY_01</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black font-heading mb-4 tracking-tighter">
            Core <span className="text-gradient">Stacks</span>
          </h1>
          <p className="text-muted-foreground/70 max-w-xl font-light">
            Navigating the interconnected nodes of modern DevOps. Selective filters for architecture, infrastructure, and automation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {loading ? (
            <div className="col-span-full py-24 text-center">
              <div className="h-10 w-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="font-mono text-sm text-primary animate-pulse">Mapping infrastructure...</p>
            </div>
          ) : categories.length > 0 ? (
            categories.map((cat, i) => (
              <CategoryCard key={cat.title} {...cat} index={i} />
            ))
          ) : (
            <div className="col-span-full py-24 text-center glass rounded-3xl border border-white/5 font-mono text-muted-foreground">
              Zero clusters detected. Check backend sync.
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Categories;
