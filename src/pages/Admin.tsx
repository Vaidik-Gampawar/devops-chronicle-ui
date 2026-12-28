import { useState } from "react";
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
import AboutAdminForm from "@/components/admin/AboutAdminForm";
import SettingsAdminForm from "@/components/admin/SettingsAdminForm";
import PostsAdminForm from "@/components/admin/PostsAdminForm";
import CategoriesAdminForm from "@/components/admin/CategoriesAdminForm";
import TagsAdminForm from "@/components/admin/TagsAdminForm";
import OperationsAdmin from "@/components/admin/OperationsAdmin";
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
        <Link to="/" className="brand">
          <span className="brand-icon">D.</span>
          <span className="brand-wordmark">
            <strong>CHRONICLE / ADMIN</strong>
            <small>THE WORKSHOP</small>
          </span>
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
          <span className="mono">PRIVATE WORKSPACE</span>
        </header>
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
          </>
        )}
        {active === "Posts" && <PostsAdminForm token={token} />}{" "}
        {active === "Categories" && <CategoriesAdminForm token={token} />}{" "}
        {active === "Tags" && <TagsAdminForm token={token} />}{" "}
        {active === "About Profile" && <AboutAdminForm token={token} />}{" "}
        {active === "Settings" && <SettingsAdminForm token={token} />}{" "}
        {active === "Operations" && <OperationsAdmin token={token} />}
      </main>
    </div>
  );
}
