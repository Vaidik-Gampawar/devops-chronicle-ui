import { Terminal, Github, Twitter, Linkedin, Rss } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Terminal className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">My DevOps Journey</span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm">
              Learning DevOps one day at a time. Documenting my journey through Linux, Docker, Kubernetes, AWS, CI/CD, and more.
            </p>
            <div className="flex gap-3 mt-4">
              {[Github, Twitter, Linkedin, Rss].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2">
              {["Home", "Blog", "Categories", "About"].map((l) => (
                <Link
                  key={l}
                  to={l === "Home" ? "/" : `/${l.toLowerCase()}`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {l}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Categories</h4>
            <div className="flex flex-col gap-2">
              {["Linux", "Docker", "Kubernetes", "AWS / Cloud", "CI/CD"].map((c) => (
                <Link
                  key={c}
                  to="/categories"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-xs text-muted-foreground">
            © 2026 My DevOps Journey. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
