import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Terminal, Server, Cloud, GitBranch, Container, Monitor, BookOpen, Cpu } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import CategoryCard from "@/components/blog/CategoryCard";
import heroBg from "@/assets/hero-bg.jpg";

const featuredPost = {
  title: "Setting Up a Complete CI/CD Pipeline with GitHub Actions and Docker",
  description: "A step-by-step guide to automating your deployment workflow using GitHub Actions, Docker containers, and AWS ECS. Learn how to build, test, and deploy with confidence.",
  category: "CI/CD",
  date: "Feb 20, 2026",
  readTime: "12 min read",
  image: heroBg,
};

const recentPosts = [
  { title: "Getting Started with Kubernetes: Pods, Services, and Deployments", description: "Understanding the fundamental building blocks of Kubernetes and how they work together.", category: "Kubernetes", date: "Feb 18, 2026", readTime: "8 min read" },
  { title: "Docker Networking Deep Dive", description: "Explore bridge, host, and overlay networks in Docker and when to use each.", category: "Docker", date: "Feb 15, 2026", readTime: "6 min read" },
  { title: "Linux File Permissions Explained", description: "Master chmod, chown, and ACLs to secure your Linux systems effectively.", category: "Linux", date: "Feb 12, 2026", readTime: "5 min read" },
  { title: "Monitoring with Prometheus and Grafana", description: "Set up a complete monitoring stack for your infrastructure and applications.", category: "Monitoring", date: "Feb 10, 2026", readTime: "10 min read" },
  { title: "Terraform: Infrastructure as Code Basics", description: "Learn to provision cloud infrastructure declaratively using Terraform.", category: "AWS / Cloud", date: "Feb 8, 2026", readTime: "7 min read" },
  { title: "My First Week Learning DevOps", description: "Reflections and key takeaways from my first week diving into the DevOps world.", category: "Daily Log", date: "Feb 5, 2026", readTime: "4 min read" },
];

const categories = [
  { title: "Linux", description: "System administration & scripting", icon: Terminal, count: 12 },
  { title: "Docker", description: "Containerization & images", icon: Container, count: 8 },
  { title: "Kubernetes", description: "Orchestration at scale", icon: Cpu, count: 6 },
  { title: "AWS / Cloud", description: "Cloud services & architecture", icon: Cloud, count: 10 },
  { title: "CI/CD", description: "Pipelines & automation", icon: GitBranch, count: 5 },
  { title: "Monitoring", description: "Observability & logging", icon: Monitor, count: 4 },
];

const filterButtons = ["All", "Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Monitoring"];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-background" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Terminal className="h-3.5 w-3.5" />
              DevOps Learning Blog
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-[1.1]">
              My DevOps{" "}
              <span className="text-gradient">Journey</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
              Learning DevOps one day at a time. Exploring Linux, Docker, Kubernetes, cloud platforms, CI/CD, and everything in between.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                Read Blog <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border hover:bg-muted font-medium transition-colors"
              >
                About Me
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Featured Post</h2>
          <Link to="/blog" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <PostCard {...featuredPost} featured />
      </section>

      {/* Category filters + Recent Posts */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-6">Recent Posts</h2>
        <div className="flex flex-wrap gap-2 mb-8">
          {filterButtons.map((btn, i) => (
            <button
              key={btn}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                i === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
              }`}
            >
              {btn}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentPosts.map((post) => (
            <PostCard key={post.title} {...post} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Explore Categories</h2>
          <Link to="/categories" className="text-sm text-primary hover:underline flex items-center gap-1">
            See all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.title} {...cat} index={i} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
