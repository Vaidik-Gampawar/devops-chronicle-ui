import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Tags,
  Settings,
  LogOut,
  Plus,
  Eye,
  Edit,
  Trash2,
  Image,
  ChevronDown,
  Bold,
  Italic,
  Code,
  List,
  Link as LinkIcon,
  TrendingUp,
  Users,
  BookOpen,
  Clock,
  UserCircle,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import AdminLogin from "@/components/admin/AdminLogin";
import AboutAdminForm from "@/components/admin/AboutAdminForm";
import SettingsAdminForm from "@/components/admin/SettingsAdminForm";
import PostsAdminForm from "@/components/admin/PostsAdminForm";
import CategoriesAdminForm from "@/components/admin/CategoriesAdminForm";
import TagsAdminForm from "@/components/admin/TagsAdminForm";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: FileText, label: "Posts" },
  { icon: FolderOpen, label: "Categories" },
  { icon: Tags, label: "Tags" },
  { icon: UserCircle, label: "About Profile" },
  { icon: Settings, label: "Settings" },
];

// stats and recentPosts will be fetched dynamically

const recentPosts = [
  {
    title: "CI/CD Pipeline with GitHub Actions",
    status: "published",
    date: "Feb 20",
    views: "1.2K",
  },
  {
    title: "Getting Started with Kubernetes",
    status: "published",
    date: "Feb 18",
    views: "890",
  },
  {
    title: "Docker Networking Deep Dive",
    status: "draft",
    date: "Feb 15",
    views: "—",
  },
  {
    title: "Linux File Permissions",
    status: "published",
    date: "Feb 12",
    views: "654",
  },
  {
    title: "Monitoring with Prometheus",
    status: "draft",
    date: "Feb 10",
    views: "—",
  },
];

const Admin = () => {
  console.log("Admin component rendering");
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    console.log("Stats effect RUNNING. Token:", token ? "Exists" : "MISSING");
    if (!token) return;

    const fetchStats = async () => {
      console.log("Starting fetchStats...");
      setStatsLoading(true);
      setStatsError(null);
      try {
        const apiUrlBase = import.meta.env.VITE_API_URL || "";
        const apiUrl = `${apiUrlBase}/api/posts/stats`;
        console.log("Fetching from:", apiUrl);
        const res = await fetch(apiUrl, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        console.log("Fetch response status:", res.status);
        if (res.ok) {
          const data = await res.json();
          console.log("Stats data received:", data);
          setDashboardStats(data);
        } else {
          setStatsError(`Failed to load (Status: ${res.status})`);
        }
      } catch (err: any) {
        console.error("Fetch error caught:", err);
        setStatsError(`Connection Error: ${err.message}`);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  // If no token, show login screen
  if (!token) {
    return (
      <div className="min-h-screen bg-background">
        <AdminLogin onLogin={setToken} />
      </div>
    );
  }

  const handleLogout = () => {
    setToken(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-white/5 bg-arctic-surface sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tighter text-frost-100 uppercase font-heading">
              DevOps<span className="text-frost-500">Admin</span>
            </span>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <button className="p-2 rounded-lg bg-white/5 text-frost-100">
                <Menu className="h-6 w-6" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-64 p-0 bg-arctic-surface border-r border-white/5"
            >
              <div className="flex flex-col h-full p-4">
                <div className="mb-8 px-2">
                  <span className="text-xl font-bold tracking-tighter text-frost-100 uppercase font-heading">
                    DevOps<span className="text-frost-500">Admin</span>
                  </span>
                  <p className="text-[10px] font-mono text-frost-400 tracking-widest mt-1">
                    OPERATOR_v2.0
                  </p>
                </div>

                <div className="space-y-1 flex-1">
                  {sidebarItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setActiveTab(item.label)}
                      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === item.label
                          ? "bg-frost-500/20 text-frost-100"
                          : "text-frost-300 hover:text-frost-100 hover:bg-white/5"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="pt-4 mt-4 border-t border-white/5 space-y-1">
                  <Link
                    to="/"
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-frost-400 hover:text-frost-100 hover:bg-white/5 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 text-frost-500" />
                    View Website
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 bg-arctic-surface sticky top-0 h-screen p-4 overflow-y-auto">
          <div className="mb-8 px-2">
            <span className="text-2xl font-bold tracking-tighter text-frost-100 uppercase font-heading">
              DevOps<span className="text-frost-500">Admin</span>
            </span>
            <p className="text-[10px] font-mono text-frost-400 tracking-widest mt-1">
              OPERATOR_v2.0
            </p>
          </div>

          <div className="space-y-1 flex-1">
            {sidebarItems.map((item) => (
              <button
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.label
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </div>
          <Link
            to="/"
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-frost-400 hover:text-frost-100 hover:bg-white/5 transition-colors mb-2"
          >
            <ExternalLink className="h-4 w-4 text-frost-500" />
            View Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 p-6 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "About Profile" && <AboutAdminForm token={token} />}

            {activeTab === "Settings" && <SettingsAdminForm token={token} />}

            {(activeTab === "Dashboard" || activeTab === "Posts") && (
              <>
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-2xl font-bold">{activeTab}</h1>
                    <p className="text-sm text-muted-foreground">
                      Manage your blog content
                    </p>
                  </div>
                  {activeTab === "Posts" && (
                    <button
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      <Plus className="h-4 w-4" /> New Post
                    </button>
                  )}
                </div>

                {/* Stats */}
                {activeTab === "Dashboard" && (
                  <div className="mb-8">
                    {statsLoading ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-pulse">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="h-28 rounded-xl border border-border bg-muted/20"
                          />
                        ))}
                      </div>
                    ) : statsError ? (
                      <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/5 text-destructive text-sm flex items-center justify-between">
                        <span>
                          {statsError} Dashboard data might be unavailable.
                        </span>
                        <button
                          onClick={() => window.location.reload()}
                          className="px-3 py-1 rounded-md bg-destructive/10 hover:bg-destructive/20 transition-colors"
                        >
                          Retry
                        </button>
                      </div>
                    ) : dashboardStats ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="rounded-xl border border-border bg-card p-5">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-muted-foreground">
                              Total Posts
                            </span>
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">
                            {dashboardStats.totalPosts}
                          </p>
                          <p className="text-xs text-primary mt-1">
                            Live from database
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-muted-foreground">
                              Total Views
                            </span>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">
                            {dashboardStats.totalViews}
                          </p>
                          <p className="text-xs text-primary mt-1">
                            Cumulative reach
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-muted-foreground">
                              Subscribers
                            </span>
                            <Users className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">
                            {dashboardStats.subscribers}
                          </p>
                          <p className="text-xs text-primary mt-1">
                            Coming soon
                          </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-muted-foreground">
                              Avg Read Time
                            </span>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">
                            {dashboardStats.avgReadTime}
                          </p>
                          <p className="text-xs text-primary mt-1">
                            Based on content
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
                        <p className="text-muted-foreground mb-4">
                          No dashboard data available.
                        </p>
                        <button
                          onClick={() => window.location.reload()}
                          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                        >
                          Reload Dashboard
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <PostsAdminForm
                  token={token}
                  hideForm={activeTab === "Dashboard"}
                />
              </>
            )}

            {activeTab === "Categories" && (
              <CategoriesAdminForm token={token} />
            )}

            {activeTab === "Tags" && <TagsAdminForm token={token} />}

            {/* Placeholder for other tabs */}
            {![
              "Dashboard",
              "Posts",
              "Categories",
              "Tags",
              "About Profile",
              "Settings",
            ].includes(activeTab) && (
              <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-border bg-card">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">
                  {activeTab} section
                </h2>
                <p className="text-muted-foreground">
                  This section is under construction.
                </p>
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Admin;
