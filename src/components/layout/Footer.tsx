import { ArrowUpRight, Github, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
const Footer = () => (
  <footer className="site-footer">
    <div className="shell">
      <div className="footer-top">
        <div>
          <Link to="/" className="brand">
            <Terminal size={21} />
            <span>
              devops<span className="brand-light">chronicle</span>
              <span className="brand-period">.</span>
            </span>
          </Link>
          <p>A work in progress. Just like the engineer behind it.</p>
        </div>
        <div className="footer-links">
          <Link to="/blog">Journal</Link>
          <Link to="/categories">Topics</Link>
          <Link to="/about">About</Link>
          <a
            href="https://github.com/Vaidik-Gampawar"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} /> GitHub <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} DevOps Chronicle · Built by Vaidik.
        </span>
        <span className="mono">
          <span className="status-dot" /> Always learning. Always building.
        </span>
        <Link to="/admin">
          Admin <ArrowUpRight size={11} />
        </Link>
      </div>
    </div>
  </footer>
);
export default Footer;
