import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Terminal, ArrowRight, Settings, Search } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import SearchBar from "@/components/blog/SearchBar";
import BlogPagination from "@/components/blog/BlogPagination";

const tags = ["docker", "linux", "kubernetes", "aws", "ci-cd", "terraform", "ansible", "nginx", "bash", "yaml", "prometheus", "grafana"];

const BlogListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchQuery = searchParams.get("q") || "";
  
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL || "";
        // Fetch Posts
        let url = `${apiUrl}/api/posts?status=published`;
        if (categoryParam) url += `&category=${categoryParam}`;
        if (searchQuery) url += `&search=${searchQuery}`;
        
        const postsRes = await fetch(url);
        if (postsRes.ok) {
          const data = await postsRes.json();
          setPosts(data.map((p: any) => ({
            title: p.title,
            description: p.content.substring(0, 150) + "...",
            categories: p.categories || [],
            date: new Date(p.createdAt).toLocaleDateString(),
            readTime: p.readTime || "5 min read",
            image: p.featuredImage || undefined,
            slug: "/blog/" + p.slug
          })));
        }

        // Fetch Categories
        const catsRes = await fetch(`${apiUrl}/api/categories`);
        if (catsRes.ok) {
          const catsData = await catsRes.json();
          setCategories(catsData.map((cat: any) => ({
            name: cat.name,
            count: cat.count || 0
          })));
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [categoryParam, searchQuery]);

  return (
    <div className="min-h-screen bg-background relative selection:bg-frost-500/30">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32 pb-24">
        <div className="flex flex-col md:flex-row gap-12">
          {/* Main Content */}
          <div className="flex-grow space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4 mb-16"
            >
              <h1 className="text-4xl md:text-6xl font-bold font-heading text-frost-100 tracking-tighter">
                Archive <span className="text-frost-500">Index</span>
              </h1>
              <p className="text-frost-300 font-light flex items-center gap-2">
                <Terminal className="h-4 w-4 text-frost-500" />
                {categoryParam 
                  ? `Filtering modules by cluster: ${categoryParam}` 
                  : searchQuery 
                    ? `Searching archive for: "${searchQuery}"` 
                    : "Browsing all deployed technical modules"}
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {loading ? (
                <div className="col-span-full py-24 text-center">
                  <div className="h-10 w-10 border-2 border-frost-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="font-mono text-xs text-frost-500">Syncing log entries...</p>
                </div>
              ) : posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard key={post.title} {...post} />
                ))
              ) : (
                <div className="col-span-full py-24 text-center frost-card rounded-3xl">
                  <div className="text-frost-300 font-mono italic">Logbook Empty. No documentation matches the current filter.</div>
                </div>
              )}
            </div>

            <BlogPagination />
          </div>

          {/* Sidebar */}
          <aside className="w-full md:w-80 space-y-10">
            <div className="frost-card p-8 rounded-2xl">
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-frost-500 mb-8 flex items-center gap-2">
                <span className="h-2 w-2 bg-frost-500 rounded-full animate-pulse" />
                Query_Search
              </h3>
              <SearchBar />
            </div>

            <div className="frost-card p-8 rounded-2xl">
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-frost-500 mb-8 flex items-center gap-2">
                <Terminal className="h-4 w-4" />
                Cluster_Filter
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSearchParams({})}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition-all duration-300 flex items-center justify-between group ${
                    !categoryParam
                      ? "bg-frost-500 text-arctic-dark shadow-frost"
                      : "text-frost-300 hover:bg-white/5 hover:text-frost-100 border border-transparent hover:border-white/10"
                  }`}
                >
                  All Entries
                  <ArrowRight className={`h-3 w-3 transition-transform ${!categoryParam ? "translate-x-0" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} />
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => setSearchParams({ category: cat.name })}
                    className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition-all duration-300 flex items-center justify-between group ${
                      categoryParam === cat.name
                        ? "bg-frost-500 text-arctic-dark shadow-frost"
                        : "text-frost-300 hover:bg-white/5 hover:text-frost-100 border border-transparent hover:border-white/10"
                    }`}
                  >
                    {cat.name}
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${categoryParam === cat.name ? "bg-arctic-dark/20" : "bg-white/5"}`}>{cat.count}</span>
                    <ArrowRight className={`h-3 w-3 transition-transform ${categoryParam === cat.name ? "translate-x-0" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="frost-card p-8 rounded-2xl overflow-hidden">
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-frost-500 mb-8 flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Tag_Registry
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blog?q=${tag}`}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-frost-300 hover:text-frost-500 hover:border-frost-500/40 transition-all uppercase tracking-widest"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BlogListing;
