import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Terminal, Server, Cloud, GitBranch, Container, Monitor, BookOpen, Cpu } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import CategoryCard from "@/components/blog/CategoryCard";
import heroBg from "@/assets/hero-bg.jpg";

// Will fetch dynamically now


// Will fetch dynamically now

// Categories and filter buttons will be fetched dynamically
const Index = () => {
  const [featuredPost, setFeaturedPost] = useState<any>(null);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [filterButtons, setFilterButtons] = useState<string[]>(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL || "";
        // Fetch Posts
        const postsRes = await fetch(`${apiUrl}/api/posts?status=published`);
        if (postsRes.ok) {
          const data = await postsRes.json();
          const mappedPosts = data.map((p: any) => ({
            title: p.title,
            description: p.content.substring(0, 150) + "...",
            categories: p.categories || [],
            date: new Date(p.createdAt).toLocaleDateString(),
            readTime: p.readTime || "5 min read",
            image: p.featuredImage || undefined,
            slug: "/blog/" + p.slug
          }));
          setRecentPosts(mappedPosts.slice(0, 6));
          if (mappedPosts.length > 0) {
            setFeaturedPost(mappedPosts[0]);
          }
        }

        // Fetch Categories
        const catsRes = await fetch(`${apiUrl}/api/categories`);
        if (catsRes.ok) {
          const catsData = await catsRes.json();
          setCategories(catsData.map((cat: any) => ({
            title: cat.name,
            description: cat.description,
            iconString: cat.icon,
            count: cat.count || 0
          })));
          setFilterButtons(["All", ...catsData.map((cat: any) => cat.name)]);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background relative selection:bg-frost-500/30">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-40 md:pt-48 md:pb-64 overflow-hidden z-10">
        <div className="container mx-auto px-4 text-center relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-frost-500/10 text-frost-500 text-[10px] font-mono font-bold uppercase tracking-[0.3em] mb-12 border border-frost-500/20 backdrop-blur-sm rounded-full">
              <Terminal className="h-3 w-3" />
              <span>Arctic_Kernel_v2.0 // Active</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold mb-10 leading-[0.9] tracking-tighter text-frost-100 font-heading">
              Build. Automate. <span className="text-frost-500">Deploy.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-frost-300 max-w-2xl mx-auto mb-16 leading-relaxed font-light">
              Mastering the art of cloud infrastructure. A technical documentation archive focusing on modern DevOps, automation, and distributed systems.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link
                to="/blog"
                className="group relative px-10 py-5 bg-frost-500 text-arctic-dark font-bold text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:scale-105 hover:shadow-frost rounded-xl"
              >
                Access Log Entries
              </Link>
              <Link
                to="/categories"
                className="px-10 py-5 glass-button font-bold text-sm uppercase tracking-[0.2em] rounded-xl"
              >
                View Infrastructure
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Background Decor */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-frost-500/10 rounded-full blur-[120px] animate-pulse-glow" />
          <div className="absolute bottom-[20%] right-[10%] w-[300px] h-[300px] bg-secondary/10 rounded-full blur-[100px] animate-pulse-glow" />
        </div>
      </section>

      {/* Featured Entry */}
      {featuredPost && (
        <section className="container mx-auto px-4 py-32 relative z-10">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-4">
            <div className="space-y-4">
              <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-frost-500 flex items-center gap-3">
                <span className="h-px w-8 bg-frost-500/30" />
                Priority Transmission
              </h2>
              <div className="text-4xl md:text-6xl font-bold font-heading text-frost-100 tracking-tighter">
                Featured <span className="text-frost-500">Module</span>
              </div>
            </div>
            <Link to="/blog" className="group flex items-center gap-3 text-xs font-bold text-frost-300 hover:text-frost-500 transition-all duration-300 uppercase tracking-widest">
              Access Full Logbook <ArrowRight className="h-4 w-4 group-hover:translate-x-1" />
            </Link>
          </div>
          <PostCard {...featuredPost} featured />
        </section>
      )}

      {/* Recent Logs */}
      <section className="relative z-10 py-32 bg-arctic-surface/30 backdrop-blur-sm border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="mb-20 text-center space-y-4">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-frost-500">Continuous Integration</h2>
            <div className="text-4xl md:text-6xl font-bold font-heading text-frost-100 tracking-tighter">
              Latest <span className="text-frost-500">Deployments</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-3 pt-10">
              {filterButtons.map((btn) => (
                <button
                  key={btn}
                  onClick={() => setActiveCategory(btn)}
                  className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 border ${
                    activeCategory === btn
                      ? "bg-frost-500 text-arctic-dark border-frost-500 shadow-frost"
                      : "text-frost-300 bg-white/5 hover:text-frost-100 hover:border-frost-500/40 border-white/10"
                  }`}
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {loading ? (
              <div className="col-span-full h-64 flex flex-col items-center justify-center space-y-6">
                <div className="h-12 w-12 border-2 border-frost-500 border-t-transparent rounded-full animate-spin shadow-frost"></div>
                <p className="font-mono text-[10px] font-bold text-frost-500 tracking-[0.3em] animate-pulse">SYNCHRONIZING_ARCHIVE...</p>
              </div>
            ) : recentPosts.length > 0 ? (
              recentPosts
                .filter(post => activeCategory === "All" || post.categories.includes(activeCategory))
                .map((post) => (
                  <PostCard key={post.title} {...post} />
                ))
            ) : (
              <div className="col-span-full text-center py-20 frost-card rounded-3xl">
                <div className="text-frost-400 font-mono text-sm tracking-widest uppercase">End of transmission. Archive empty.</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-32 relative z-10">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-4">
          <div className="space-y-4">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-frost-500 flex items-center gap-3">
              <span className="h-px w-8 bg-frost-500/30" />
              Node Infrastructure
            </h2>
            <div className="text-4xl md:text-6xl font-bold font-heading text-frost-100 tracking-tighter">
              Cluster <span className="text-frost-500">Registry</span>
            </div>
          </div>
          <Link to="/categories" className="group flex items-center gap-3 text-xs font-bold text-frost-300 hover:text-frost-500 transition-all duration-300 uppercase tracking-widest">
            Map All Clusters <ArrowRight className="h-4 w-4 group-hover:translate-x-1" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {loading ? (
            <div className="col-span-full h-64 flex items-center justify-center">
              <div className="h-10 w-10 border-2 border-frost-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : categories.length > 0 ? (
            categories.slice(0, 6).map((cat, i) => (
              <CategoryCard key={cat.title} {...cat} index={i} />
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-frost-400 font-mono tracking-widest">Cluster discovery failed. Registry Offline.</div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
