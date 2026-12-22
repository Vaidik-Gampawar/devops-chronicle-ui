import { BookOpen, Code2, GitBranch, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
export default function Documentation() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="shell">
        <header className="page-intro">
          <div className="eyebrow">
            <span className="status-dot" /> BEHIND THE PROJECT / THE WHY & THE
            HOW
          </div>
          <h1>
            A journal built to grow<span className="lime">.</span>
          </h1>
          <p>
            DevOps Chronicle is a living notebook for the things I learn while
            building, debugging, and exploring modern infrastructure.
          </p>
        </header>
        <div className="docs-grid">
          <section className="docs-card">
            <BookOpen size={27} />
            <h2>Leave a useful trail.</h2>
            <p>
              The goal is simple: make the process visible. Document the
              commands, explain the decisions, and keep the lessons that only
              show up when you actually try something.
            </p>
            <Link to="/blog" className="text-link">
              EXPLORE THE JOURNAL <GitBranch size={15} />
            </Link>
          </section>
          <section className="docs-card">
            <Code2 size={27} />
            <h2>The building blocks.</h2>
            <p>
              A React and TypeScript frontend, powered by Vite and Tailwind CSS.
              The existing Express API provides the journal entries, topics, and
              author profile.
            </p>
            <div className="mono">
              FRONTEND / React + TypeScript
              <br />
              STYLING / Tailwind CSS
              <br />
              BACKEND / Node.js + Express
              <br />
              CONTENT / Markdown
            </div>
          </section>
          <section className="docs-card">
            <Terminal size={27} />
            <h2>Build. Break. Learn.</h2>
            <p>
              From Linux fundamentals to containers, automation, and the cloud.
              Each topic is a thread through the experiments and notes in the
              journal.
            </p>
            <Link to="/categories" className="text-link">
              EXPLORE THE TOOLBOX <GitBranch size={15} />
            </Link>
          </section>
          <section className="docs-card">
            <GitBranch size={27} />
            <h2>Always in progress.</h2>
            <p>
              This project grows alongside the engineer building it. The
              interface, the writing, and the understanding behind them improve
              with each iteration.
            </p>
            <a
              href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui"
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              VIEW THE SOURCE <Code2 size={15} />
            </a>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
