import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import SearchBar from "@/components/blog/SearchBar";
import BlogPagination from "@/components/blog/BlogPagination";

const posts = [
  { title: "Setting Up a Complete CI/CD Pipeline with GitHub Actions", description: "A step-by-step guide to automating your deployment workflow.", category: "CI/CD", date: "Feb 20, 2026", readTime: "12 min" },
  { title: "Getting Started with Kubernetes", description: "Understanding pods, services, and deployments in K8s.", category: "Kubernetes", date: "Feb 18, 2026", readTime: "8 min" },
  { title: "Docker Networking Deep Dive", description: "Explore bridge, host, and overlay networks in Docker.", category: "Docker", date: "Feb 15, 2026", readTime: "6 min" },
  { title: "Linux File Permissions Explained", description: "Master chmod, chown, and ACLs for Linux security.", category: "Linux", date: "Feb 12, 2026", readTime: "5 min" },
  { title: "Monitoring with Prometheus and Grafana", description: "Set up a complete monitoring stack for your infrastructure.", category: "Monitoring", date: "Feb 10, 2026", readTime: "10 min" },
  { title: "Terraform: Infrastructure as Code", description: "Provision cloud infrastructure declaratively using Terraform.", category: "AWS / Cloud", date: "Feb 8, 2026", readTime: "7 min" },
  { title: "Ansible Playbooks for Beginners", description: "Automate server configuration with Ansible playbooks.", category: "DevOps Projects", date: "Feb 6, 2026", readTime: "9 min" },
  { title: "My First Week Learning DevOps", description: "Reflections and key takeaways from my first week.", category: "Daily Log", date: "Feb 5, 2026", readTime: "4 min" },
  { title: "AWS EC2 Instance Setup Guide", description: "Launch and configure your first EC2 instance on AWS.", category: "AWS / Cloud", date: "Feb 3, 2026", readTime: "6 min" },
];

const sidebarCategories = [
  { name: "Linux", count: 12 },
  { name: "Docker", count: 8 },
  { name: "Kubernetes", count: 6 },
  { name: "AWS / Cloud", count: 10 },
  { name: "CI/CD", count: 5 },
  { name: "Monitoring & Logging", count: 4 },
  { name: "DevOps Projects", count: 3 },
  { name: "Daily Learning Logs", count: 15 },
];

const tags = ["docker", "linux", "kubernetes", "aws", "ci-cd", "terraform", "ansible", "nginx", "bash", "yaml", "prometheus", "grafana"];

const BlogListing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Blog</h1>
          <p className="text-muted-foreground mb-8">All posts about my DevOps learning journey</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Posts */}
          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => (
                <PostCard key={post.title} {...post} />
              ))}
            </div>
            <BlogPagination />
          </div>

          {/* Sidebar */}
          <aside className="lg:w-80 space-y-6">
            <SearchBar />

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold mb-4">Categories</h3>
              <div className="space-y-2">
                {sidebarCategories.map((cat) => (
                  <button key={cat.name} className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors">
                    <span>{cat.name}</span>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer transition-colors"
                  >
                    #{tag}
                  </span>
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
