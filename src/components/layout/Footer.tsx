import BrandLogo from "./BrandLogo";
import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-transmission">
          <span>/// END OF TRANSMISSION</span>
          <span>
            <span className="status-dot" /> STATUS: ALWAYS LEARNING
          </span>
        </div>
        <div className="footer-columns">
          <div>
            <h2>01 / [ FIELD NOTES ]</h2>
            <ul>
              {["Linux", "Docker", "Kubernetes", "CI/CD"].map((name) => (
                <li key={name}>
                  <Link to={`/blog?category=${encodeURIComponent(name)}`}>
                    <ArrowRight size={13} />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>02 / [ EXPLORE ]</h2>
            <ul>
              <li>
                <Link to="/blog">The journal</Link>
              </li>
              <li>
                <Link to="/categories">The toolbox</Link>
              </li>
              <li>
                <Link to="/commands">Command library</Link>
              </li>
              <li>
                <Link to="/roadmap">Learning roadmap</Link>
              </li>
              <li>
                <Link to="/series">Learning series</Link>
              </li>
              <li>
                <Link to="/projects">Project case studies</Link>
              </li>
              <li>
                <Link to="/saved">Saved notes</Link>
              </li>
              <li>
                <a href="/rss.xml">RSS feed ↗</a>
              </li>
              <li>
                <Link to="/about">About Vaidik</Link>
              </li>
              <li>
                <Link to="/documentation">Behind the project</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>03 / [ CONNECT ]</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/Vaidik-Gampawar"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui"
                  target="_blank"
                  rel="noreferrer"
                >
                  View the source <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <Link to="/admin">
                  Admin access <ArrowUpRight size={13} />
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>04 / [ COMMITYARD ]</h2>
            <Link
              to="/"
              className="brand footer-brand"
              aria-label="CommitYard home"
            >
              <BrandLogo />
            </Link>
            <div className="footer-status">
              WHERE IDEAS BECOME BUILDS.
              <p>
                A personal DevOps journal.
                <br />
                By Vaidik Gampawar.
              </p>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} CommitYard — one commit at a time.
          </span>
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            BACK TO TOP <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
