import { lazy, Suspense, useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
const Index = lazy(() => import("./pages/Index"));
import EntryScreen from "./components/chronicle/EntryScreen";
import PageMeta from "./components/reader/PageMeta";
import { PAGES } from "../shared/seo.js";
import { createQueryClient } from "./lib/query-client";
const Topic = lazy(() => import("./pages/Topic"));
const BlogListing = lazy(() => import("./pages/BlogListing"));
const SinglePost = lazy(() => import("./pages/SinglePost"));
const Categories = lazy(() => import("./pages/Categories"));
const About = lazy(() => import("./pages/About"));
const Documentation = lazy(() => import("./pages/Documentation"));
const Admin = lazy(() => import("./pages/Admin"));
const Series = lazy(() => import("./pages/Series"));
const Projects = lazy(() => import("./pages/Projects"));
const Saved = lazy(() => import("./pages/Saved"));
const Commands = lazy(() => import("./pages/Commands"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const NotFound = lazy(() => import("./pages/NotFound"));
const queryClient = createQueryClient();
function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  if (["/documentation", "/admin"].includes(pathname))
    return <PageMeta pathname={pathname} />;
  if (
    !PAGES[pathname] &&
    !/^\/(blog|projects|series|topics)\/[^/]+$/.test(pathname)
  )
    return (
      <PageMeta
        title="Page not found — CommitYard"
        description="This page does not exist. Explore the CommitYard journal."
        pathname={pathname}
        noIndex
      />
    );
  return null;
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
      <Toaster />
      <BrowserRouter>
        <RouteEffects />
        <Suspense
          fallback={
            <div className="shell page-intro" role="status">
              <p className="mono">Loading the next chapter…</p>
            </div>
          }
        >
          <EntryScreen />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/blog" element={<BlogListing />} />
            <Route path="/blog/:slug" element={<SinglePost />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/topics/:slug" element={<Topic />} />
            <Route path="/about" element={<About />} />
            <Route path="/documentation" element={<Documentation />} />
            <Route path="/series" element={<Series />} />
            <Route path="/series/:slug" element={<Series />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<SinglePost />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/commands" element={<Commands />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  </ThemeProvider>
);
export default App;
