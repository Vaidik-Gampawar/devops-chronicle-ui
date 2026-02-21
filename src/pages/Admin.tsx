import { motion } from "framer-motion";
import {
  LayoutDashboard, FileText, FolderOpen, Tags, Settings, LogOut, Plus,
  Eye, Edit, Trash2, Image, ChevronDown, Bold, Italic, Code, List, Link as LinkIcon,
  TrendingUp, Users, BookOpen, Clock
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: FileText, label: "Posts" },
  { icon: FolderOpen, label: "Categories" },
  { icon: Tags, label: "Tags" },
  { icon: Image, label: "Media" },
  { icon: Settings, label: "Settings" },
];

const stats = [
  { label: "Total Posts", value: "42", icon: BookOpen, change: "+3 this week" },
  { label: "Total Views", value: "12.4K", icon: TrendingUp, change: "+18%" },
  { label: "Subscribers", value: "256", icon: Users, change: "+12 new" },
  { label: "Avg Read Time", value: "6.2m", icon: Clock, change: "—" },
];

const recentPosts = [
  { title: "CI/CD Pipeline with GitHub Actions", status: "published", date: "Feb 20", views: "1.2K" },
  { title: "Getting Started with Kubernetes", status: "published", date: "Feb 18", views: "890" },
  { title: "Docker Networking Deep Dive", status: "draft", date: "Feb 15", views: "—" },
  { title: "Linux File Permissions", status: "published", date: "Feb 12", views: "654" },
  { title: "Monitoring with Prometheus", status: "draft", date: "Feb 10", views: "—" },
];

const Admin = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-border bg-card min-h-[calc(100vh-4rem)] p-4">
          <div className="space-y-1 flex-1">
            {sidebarItems.map((item) => (
              <button
                key={item.label}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 p-6 md:p-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back, DevOps Learner</p>
              </div>
              <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                <Plus className="h-4 w-4" /> New Post
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-primary mt-1">{stat.change}</p>
                </div>
              ))}
            </div>

            {/* Create Post Form */}
            <div className="rounded-xl border border-border bg-card p-6 mb-8">
              <h2 className="text-lg font-semibold mb-5">Create New Post</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Title</label>
                  <input
                    type="text"
                    placeholder="Enter post title..."
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Category</label>
                    <div className="relative">
                      <select className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <option>Select category</option>
                        <option>Linux</option>
                        <option>Docker</option>
                        <option>Kubernetes</option>
                        <option>AWS / Cloud</option>
                        <option>CI/CD</option>
                        <option>Monitoring</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Tags</label>
                    <input
                      type="text"
                      placeholder="docker, ci-cd, devops..."
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                {/* Rich text editor toolbar */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Content</label>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <div className="flex items-center gap-1 px-3 py-2 border-b border-border bg-muted">
                      {[Bold, Italic, Code, List, LinkIcon, Image].map((Icon, i) => (
                        <button key={i} className="p-1.5 rounded hover:bg-background transition-colors text-muted-foreground hover:text-foreground">
                          <Icon className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={8}
                      placeholder="Write your post content here..."
                      className="w-full px-4 py-3 bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Image upload */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Featured Image</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                    <Image className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF up to 5MB</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                    Publish Post
                  </button>
                  <button className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                    Save Draft
                  </button>
                </div>
              </div>
            </div>

            {/* Posts Table */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-5 border-b border-border">
                <h2 className="text-lg font-semibold">Recent Posts</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Title</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Date</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Views</th>
                      <th className="text-right text-xs font-medium text-muted-foreground px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPosts.map((post) => (
                      <tr key={post.title} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-medium">{post.title}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            post.status === "published"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}>
                            {post.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-muted-foreground">{post.date}</td>
                        <td className="px-5 py-3.5 text-sm text-muted-foreground">{post.views}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Admin;
