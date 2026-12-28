import { lazy, Suspense, useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import EntryScreen from "./components/chronicle/EntryScreen";
import PageMeta from "./components/reader/PageMeta";
const BlogListing = lazy(() => import("./pages/BlogListing"));
const SinglePost = lazy(() => import("./pages/SinglePost"));
const Categories = lazy(() => import("./pages/Categories"));
const About = lazy(() => import("./pages/About"));
const Documentation = lazy(() => import("./pages/Documentation"));
const Admin = lazy(() => import("./pages/Admin"));
const Series = lazy(() => import("./pages/Series"));
const Projects = lazy(() => import("./pages/Projects"));
const Saved = lazy(() => import("./pages/Saved"));
const NotFound = lazy(() => import("./pages/NotFound"));
const queryClient = new QueryClient();
function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  const names: Record<string, string> = {
    "/": "DevOps Chronicle — Learning in Public. Building for Real.",
    "/blog": "The Journal",
    "/categories": "Explore DevOps Topics",
    "/about": "About Vaidik",
    "/projects": "Projects & Case Studies",
    "/series": "Learning Series",
    "/saved": "Your Reading List",
    "/admin": "Admin",
    "/documentation": "Behind the Project",
  };
  return (
    <PageMeta
      title={names[pathname] || "DevOps Chronicle"}
      description="Practical DevOps field notes, projects, and learning series by Vaidik Gampawar."
      pathname={pathname}
      noIndex={pathname === "/admin" || pathname === "/saved"}
    />
  );
}
const App = () => (
  <ThemeProvider
    attribute="class"
    defaultTheme="dark"
    enableSystem={false}
    storageKey="chronicle-theme"
    disableTransitionOnChange
  >
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <EntryScreen />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteEffects />
          <Suspense
            fallback={
              <div className="shell page-intro" role="status">
                <p className="mono">Loading the next chapter…</p>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/blog" element={<BlogListing />} />
              <Route path="/blog/:slug" element={<SinglePost />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/about" element={<About />} />
              <Route path="/documentation" element={<Documentation />} />
              <Route path="/series" element={<Series />} />
              <Route path="/series/:slug" element={<Series />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<SinglePost />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);
export default App;
