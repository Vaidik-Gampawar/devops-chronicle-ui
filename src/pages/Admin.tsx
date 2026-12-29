import BrandLogo from "@/components/layout/BrandLogo";
import { lazy, Suspense, useState } from "react";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  Tags,
  UserCircle,
} from "lucide-react";
import AdminLogin from "@/components/admin/AdminLogin";
const AboutAdminForm = lazy(() => import("@/components/admin/AboutAdminForm"));
const SettingsAdminForm = lazy(
  () => import("@/components/admin/SettingsAdminForm"),
);
const PostsAdminForm = lazy(() => import("@/components/admin/PostsAdminForm"));
const CategoriesAdminForm = lazy(
  () => import("@/components/admin/CategoriesAdminForm"),
);
const TagsAdminForm = lazy(() => import("@/components/admin/TagsAdminForm"));
const OperationsAdmin = lazy(
  () => import("@/components/admin/OperationsAdmin"),
);
const FeedbackSummary = lazy(
  () => import("@/components/admin/FeedbackSummary"),
);
import { adminRequest } from "@/lib/admin-api";
const items = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Posts", icon: FileText },
  { label: "Categories", icon: FolderOpen },
  { label: "Tags", icon: Tags },
  { label: "About Profile", icon: UserCircle },
  { label: "Operations", icon: Activity },
  { label: "Settings", icon: Settings },
];
export default function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [active, setActive] = useState("Dashboard");
  const queryClient = useQueryClient();
  const stats = useQuery({
    queryKey: ["admin", "stats", token],
    queryFn: () =>
      adminRequest<{
        totalPosts: number;
        publishedPosts: number;
        drafts: number;
        scheduled: number;
      }>(token || "", "/posts/stats"),
    enabled: !!token && active === "Dashboard",
    retry: false,
  });
  if (!token) return <AdminLogin onLogin={setToken} />;
  function logout() {
    queryClient.removeQueries({ queryKey: ["admin"] });
    setToken(null);
  }
  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Link to="/" className="brand" aria-label="CommitYard home">
          <BrandLogo priority />
        </Link>
        <nav aria-label="Admin navigation">
          {items.map((item) => (
            <button
              key={item.label}
              aria-current={active === item.label ? "page" : undefined}
              onClick={() => setActive(item.label)}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>
        <Link to="/">
          <ExternalLink size={16} /> View website
        </Link>
        <button onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main className="admin-main" id="main-content">
        <header className="admin-page-heading">
          <div>
            <div className="eyebrow">BUILD. DOCUMENT. REPEAT.</div>
            <h1>{active}</h1>
          </div>
          <div className="admin-heading-tools">
            <span className="mono">
              <span className="status-dot" /> PRIVATE WORKSPACE
            </span>
            <ThemeToggle />
          </div>
        </header>
        <Suspense
          fallback={
            <div className="admin-editor mono" role="status">
              Opening your workspace…
            </div>
          }
        >
          {active === "Dashboard" && (
            <>
              {stats.isError ? (
                <div className="health-banner unhealthy">
                  {stats.error.message}
                  <button onClick={() => stats.refetch()}>Retry</button>
                </div>
              ) : (
                <div className="admin-stats">
                  {[
                    {
                      label: "TOTAL ENTRIES",
                      value: stats.data?.totalPosts,
                      icon: BookOpen,
                    },
                    {
                      label: "PUBLIC ENTRIES",
                      value: stats.data?.publishedPosts,
                      icon: FileText,
                    },
                    {
                      label: "PRIVATE DRAFTS",
                      value: stats.data?.drafts,
                      icon: FileText,
                    },
                    {
                      label: "SCHEDULED",
                      value: stats.data?.scheduled,
                      icon: Clock,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <item.icon size={19} />
                      <span className="mono">{item.label}</span>
                      <strong>
                        {stats.isPending ? "…" : (item.value ?? "—")}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
              <PostsAdminForm token={token} hideForm />
              <FeedbackSummary token={token} />
            </>
          )}
          {active === "Posts" && <PostsAdminForm token={token} />}{" "}
          {active === "Categories" && <CategoriesAdminForm token={token} />}{" "}
          {active === "Tags" && <TagsAdminForm token={token} />}{" "}
          {active === "About Profile" && <AboutAdminForm token={token} />}{" "}
          {active === "Settings" && <SettingsAdminForm token={token} />}{" "}
          {active === "Operations" && <OperationsAdmin token={token} />}
        </Suspense>
      </main>
    </div>
  );
}
