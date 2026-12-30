import BrandLogo from "@/components/layout/BrandLogo";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Command, Github, Menu, Search, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const links = [
  { name: "JOURNAL", path: "/blog" },
  { name: "TOPICS", path: "/categories" },
  { name: "SERIES", path: "/series" },
  { name: "PROJECTS", path: "/projects" },
  { name: "SAVED", path: "/saved" },
  { name: "ABOUT", path: "/about" },
];
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);
  const learnMenu = useRef<HTMLDetailsElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isCurrent = (path: string) =>
    location.pathname === path ||
    location.pathname.startsWith(`${path}/`) ||
    (path === "/categories" && location.pathname.startsWith("/topics/"));
  useEffect(() => {
    setMenuOpen(false);
    if (learnMenu.current) learnMenu.current.open = false;
  }, [location.pathname, location.search, location.hash]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Escape" && learnMenu.current?.open) {
        learnMenu.current.open = false;
        learnMenu.current.querySelector("summary")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [menuOpen]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="shell nav-inner" aria-label="Main navigation">
          <Link to="/" className="brand" aria-label="CommitYard home">
            <BrandLogo responsive priority />
          </Link>
          <div className="desktop-links">
            {links.map((link, index) => (
              <NavLink
                end={link.path === "/"}
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  isActive ||
                  (link.path === "/categories" &&
                    location.pathname.startsWith("/topics/"))
                    ? "nav-link active"
                    : "nav-link"
                }
              >
                <span className="nav-number">0{index + 1}</span> {link.name}
              </NavLink>
            ))}
            <details className="nav-learn" ref={learnMenu}>
              <summary
                className={
                  ["/commands", "/roadmap"].includes(location.pathname)
                    ? "nav-link active"
                    : "nav-link"
                }
              >
                LEARN <span aria-hidden="true">⌄</span>
              </summary>
              <div>
                <Link to="/commands">
                  Command library <ArrowUpRight size={14} />
                </Link>
                <Link to="/roadmap">
                  Learning roadmap <ArrowUpRight size={14} />
                </Link>
              </div>
            </details>
          </div>
          <div className="nav-tools">
            <button
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="Search the journal"
            >
              <Search size={16} />
              <span>Search</span>
              <kbd>
                <Command size={10} /> K
              </kbd>
            </button>
            <a
              className="github-link"
              href="https://github.com/Vaidik-Gampawar"
              target="_blank"
              rel="noreferrer"
              aria-label="Vaidik on GitHub"
            >
              <Github size={16} />
              <span>GitHub</span>
              <ArrowUpRight size={13} />
            </a>
            <ThemeToggle />
            <button
              ref={menuButton}
              className="menu-trigger icon-button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <nav className="mobile-links shell" id="mobile-navigation" aria-label="Mobile navigation">
            <div className="mobile-menu-label mono">
              EXPLORE COMMITYARD <span>01 — 06</span>
            </div>
            {links.map((link, index) => (
              <Link
                key={link.path}
                to={link.path}
                className={isCurrent(link.path) ? "active" : undefined}
                aria-current={isCurrent(link.path) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-nav-title">
                  <span className="mono">0{index + 1}</span>
                  {link.name}
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
            <div className="mobile-menu-label mono">LEARN & PRACTICE</div>
            {[
              { name: "COMMAND LIBRARY", path: "/commands" },
              { name: "LEARNING ROADMAP", path: "/roadmap" },
            ].map((link, index) => (
              <Link
                key={link.path}
                to={link.path}
                className={isCurrent(link.path) ? "active" : undefined}
                aria-current={isCurrent(link.path) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-nav-title">
                  <span className="mono">0{index + 7}</span>
                  {link.name}
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
            <p className="mobile-menu-note mono">ONE COMMIT AT A TIME.</p>
          </nav>
        )}
      </header>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="search-dialog">
          <DialogTitle>Find your next rabbit hole.</DialogTitle>
          <DialogDescription>
            Search notes, walkthroughs, and experiments in the journal.
          </DialogDescription>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              navigate(
                `/blog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`,
              );
              setSearchOpen(false);
            }}
          >
            <label className="sr-only" htmlFor="global-search">
              Search journal
            </label>
            <div className="search-field">
              <Search size={20} />
              <input
                id="global-search"
                autoFocus
                placeholder="Try Docker, Linux, pipelines…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="button button-primary" type="submit">
                <ArrowUpRight size={18} />
                <span className="sr-only">Search</span>
              </button>
            </div>
          </form>
          <div className="search-topics">
            <Link to="/commands" onClick={() => setSearchOpen(false)}>
              Command library <ArrowUpRight size={12} />
            </Link>
            <Link to="/roadmap" onClick={() => setSearchOpen(false)}>
              Learning roadmap <ArrowUpRight size={12} />
            </Link>
            {["Linux", "Docker", "Kubernetes", "CI/CD"].map((topic) => (
              <Link
                key={topic}
                to={`/blog?category=${encodeURIComponent(topic)}`}
                onClick={() => setSearchOpen(false)}
              >
                {topic}
                <ArrowUpRight size={12} />
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
export default Navbar;
