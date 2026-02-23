import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, User, ArrowLeft, Share2, Twitter, Linkedin, Link as LinkIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { toast } from "sonner";

const SinglePost = () => {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL || "";
        const res = await fetch(`${apiUrl}/api/posts/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
        } else {
          throw new Error('Post not found');
        }
      } catch (error) {
        console.error("Failed to fetch post", error);
        setPost(null); // Ensure post is null if fetch fails
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const title = post?.title || "DevOps Chronicle";

    switch (platform) {
      case 'Twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'LinkedIn':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'Copy':
        navigator.clipboard.writeText(url).then(() => {
          toast.success("Link copied to clipboard!");
        }).catch(() => {
          toast.error("Failed to copy link.");
        });
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-10 w-10 border-2 border-frost-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!post) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-32 text-center text-frost-100">
        <h1 className="text-2xl font-bold mb-4">Post not found.</h1>
        <Link to="/blog" className="text-frost-500 hover:underline font-mono">Return to Archive</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background relative selection:bg-frost-500/30">
      <Navbar />

      {/* Article Header */}
      <header className="relative pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link 
              to="/blog" 
              className="inline-flex items-center gap-2 text-xs font-bold text-frost-300 hover:text-frost-500 transition-colors uppercase tracking-[0.2em] mb-12 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back_to_Archive
            </Link>

            <div className="max-w-4xl">
              <div className="flex flex-wrap gap-2 mb-8">
                {post.categories?.map((cat: string) => (
                  <span key={cat} className="px-3 py-1 rounded-full bg-frost-500/10 text-frost-500 text-[10px] font-bold uppercase tracking-widest border border-frost-500/20">
                    {cat}
                  </span>
                ))}
              </div>

              <h1 className="text-4xl md:text-7xl font-bold font-heading text-frost-100 mb-8 leading-[1.1] tracking-tighter">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center gap-8 py-8 border-y border-white/5 font-mono text-[10px] font-bold tracking-widest text-frost-400">
                <div className="flex items-center gap-2 uppercase">
                  <Calendar className="h-3.5 w-3.5 text-frost-500" />
                  {new Date(post.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </div>
                <div className="flex items-center gap-2 uppercase">
                  <Clock className="h-3.5 w-3.5 text-frost-500" />
                  {post.readTime || "5 MIN READ"}
                </div>
                <div className="flex items-center gap-2 uppercase">
                  <User className="h-3.5 w-3.5 text-frost-500" />
                  BY_OPERATOR_01
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Glow Decor */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-frost-500/5 to-transparent pointer-events-none" />
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 pb-32">
        <div className="flex flex-col lg:flex-row gap-16">
          <div className="lg:w-2/3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="frost-card p-8 md:p-12 rounded-3xl mb-12"
            >
              {post.featuredImage && (
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-12 border border-white/5">
                  <img 
                    src={post.featuredImage} 
                    alt={post.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" />
                </div>
              )}

              <article className="prose prose-invert prose-lg max-w-none prose-headings:font-heading prose-headings:tracking-tighter prose-headings:text-frost-100 prose-p:text-frost-300 prose-p:leading-relaxed prose-strong:text-frost-500 prose-code:text-frost-500 prose-code:bg-frost-500/10 prose-code:px-1 prose-code:rounded prose-pre:bg-arctic-dark prose-pre:border prose-pre:border-white/5">
                <ReactMarkdown remarkPlugins={[remarkBreaks]}>{post.content}</ReactMarkdown>
              </article>
            </motion.div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 py-8 border-t border-white/5 font-mono">
              {post.tags?.map((tag: string) => (
                <span key={tag} className="text-xs text-frost-300 hover:text-frost-500 transition-colors cursor-pointer">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Sidebar Area */}
          <aside className="lg:w-1/3">
            <div className="frost-card p-8 rounded-2xl sticky top-32 space-y-8">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-frost-500 mb-8 flex items-center gap-2">
                  <Share2 className="h-4 w-4" />
                  Share_Entry
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: Twitter, name: 'Twitter' },
                    { icon: Linkedin, name: 'LinkedIn' },
                    { icon: LinkIcon, name: 'Copy' }
                  ].map((platform) => (
                    <button 
                      key={platform.name} 
                      onClick={() => handleShare(platform.name)}
                      className="flex flex-col items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-frost-300 hover:bg-frost-500/10 hover:text-frost-100 hover:border-frost-500/20 transition-all uppercase tracking-widest"
                    >
                      <platform.icon className="h-5 w-5 text-frost-500" />
                      {platform.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <p className="text-[10px] font-mono text-frost-400 leading-relaxed uppercase tracking-widest">
                  Log Integrity: Verified_v2.0<br/>
                  Dispatching Protocol: SECURE_WAVE
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SinglePost;
