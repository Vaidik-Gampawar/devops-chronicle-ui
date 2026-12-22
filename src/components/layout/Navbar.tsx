import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Command,
  Github,
  Menu,
  Search,
  Terminal,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const links = [
  { name: "Home", path: "/" },
  { name: "The journal", path: "/blog" },
  { name: "Topics", path: "/categories" },
  { name: "About me", path: "/about" },
];
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="shell nav-inner" aria-label="Main navigation">
          <Link to="/" className="brand" aria-label="DevOps Chronicle home">
            <span className="brand-icon">
              <Terminal size={21} strokeWidth={2.5} />
            </span>
            <span>
              devops<span className="brand-light">chronicle</span>
              <span className="brand-period">.</span>
            </span>
          </Link>
          <div className="desktop-links">
            {links.map((link) => (
              <NavLink
                end={link.path === "/"}
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                {link.name}
              </NavLink>
            ))}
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
              <Github size={18} />
              <ArrowUpRight size={13} />
            </a>
            <button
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
          <div className="mobile-links shell" id="mobile-navigation">
            {links.map((link) => (
              <NavLink end={link.path === "/"} key={link.path} to={link.path}>
                {link.name}
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
          </div>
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
