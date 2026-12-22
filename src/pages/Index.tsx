import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GitBranch,
  Github,
  Terminal,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LearningPaths from "@/components/chronicle/LearningPaths";
import Pipeline from "@/components/chronicle/Pipeline";
import LearningGlobe from "@/components/chronicle/LearningGlobe";
import ContentState from "@/components/chronicle/ContentState";
import PostCard from "@/components/blog/PostCard";
import CategoryCard from "@/components/blog/CategoryCard";
import { postCard, topics, useCategories, usePosts } from "@/lib/chronicle";
export default function Index() {
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (
      !main.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("section-in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    main.current
      .querySelectorAll(
        ".learning-section, .paths-section, .journal-section, .topics-section, .about-banner, .closing-section",
      )
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  const posts = usePosts();
  const categories = useCategories();
  const [filter, setFilter] = useState("All entries");
  const allPosts = posts.data || [];
  const availableTopics = categories.data?.length ? categories.data : topics;
  const filters = [
    "All entries",
    ...availableTopics.slice(0, 5).map((category) => category.name),
  ];
  const recent = allPosts
    .filter(
      (post) => filter === "All entries" || post.categories?.includes(filter),
    )
    .slice(0, 3);
  return (
    <>
      <Navbar />
      <main id="main-content" ref={main}>
        <section className="hero shell">
          <div className="hero-copy">
            <div className="hero-badge mono">
              <span className="status-dot" /> LEARNING IN PUBLIC. SHIPPING ALONG
              THE WAY.
            </div>
            <h1>
              DEVOPS
              <br />
              <span>
                CHRONICLE<span className="hero-dot">.</span>
              </span>
            </h1>
            <p className="hero-tagline">
              Build. Break. Learn. <mark>Do it again.</mark>
            </p>
            <p className="hero-description">
              Hey, I’m Vaidik. This is my DevOps journey, out in the open. Real
              experiments with cloud infrastructure, containers, and automation.
              The wins, the debugging, and everything in between.
            </p>
            <div className="hero-tags">
              {[
                "Linux",
                "Docker",
                "Kubernetes",
                "AWS",
                "Terraform",
                "CI/CD",
              ].map((tag) => (
                <Link to={`/blog?q=${encodeURIComponent(tag)}`} key={tag}>
                  {tag}
                </Link>
              ))}
            </div>
            <div className="hero-actions">
              <Link to="/blog" className="button button-primary">
                READ THE JOURNAL <ArrowUpRight size={17} />
              </Link>
              <Link to="/about" className="button button-outline">
                <Terminal size={16} /> ABOUT ME
              </Link>
              <a
                href="https://github.com/Vaidik-Gampawar"
                className="button button-outline"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={16} />
                <span className="sr-only">GitHub</span>
              </a>
            </div>
            <div className="hero-caption mono">
              <GitBranch size={13} /> DOCUMENTING THE PROCESS, NOT JUST THE
              RESULTS.
            </div>
          </div>
          <div className="hero-visual">
            <LearningGlobe />
            <div className="hero-mini-cards">
              <Link to="/categories">
                <BookOpen size={19} />
                <span>
                  <strong>THE KNOWLEDGE BASE</strong>
                  <small>Notes from the learning curve</small>
                </span>
                <ArrowUpRight size={14} />
              </Link>
              <Link to="/blog?q=CI%2FCD">
                <GitBranch size={19} />
                <span>
                  <strong>BUILD & AUTOMATE</strong>
                  <small>One pipeline at a time</small>
                </span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <span className="hero-side-label mono">
            PERSONAL FIELD NOTES / V01 — ALWAYS IN PROGRESS
          </span>
        </section>
        <section className="learning-section shell">
          <div className="ruled-heading">
            <span className="section-number">01</span>
            <span>THE MINDSET / HOW I LEARN</span>
            <i />
          </div>
          <div className="learning-board">
            <div className="learning-cards">
              {[
                {
                  icon: Terminal,
                  title: "LEARN THE FUNDAMENTALS",
                  value: "Understand it.",
                  detail:
                    "Start with the command line. Ask why before reaching for another tool.",
                },
                {
                  icon: GitBranch,
                  title: "BUILD SOMETHING REAL",
                  value: "Try. Break. Repeat.",
                  detail:
                    "Put the theory to work. Follow the errors. Figure out what actually happens.",
                },
                {
                  icon: BookOpen,
                  title: "LEAVE A TRAIL",
                  value: "Write it down.",
                  detail:
                    "Turn experiments into field notes. Make the next person’s first step easier.",
                },
              ].map((item, index) => (
                <div
                  className={`learning-card learning-color-${index}`}
                  key={item.title}
                >
                  <div className="mono">
                    <item.icon size={17} />
                    {item.title}
                  </div>
                  <h2>{item.value}</h2>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
            <div className="learning-board-bottom mono">
              <span>
                <span className="status-dot" /> CURIOSITY IS THE ONLY
                PREREQUISITE
              </span>
              <a href="#journal">
                FOLLOW THE JOURNEY <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
        <div className="stack-bar">
          <div className="shell stack-inner">
            <span className="mono stack-label">IN THE TOOLBOX</span>
            <div className="stack-items">
              {[
                "Linux",
                "Docker",
                "Kubernetes",
                "AWS",
                "Terraform",
                "GitHub Actions",
              ].map((name, index) => (
                <Link key={name} to={`/blog?q=${encodeURIComponent(name)}`}>
                  <span className="stack-mark">
                    {["⌘", "▧", "⎈", "aws", "◈", "⌥"][index]}
                  </span>
                  {name}
                </Link>
              ))}
            </div>
            <span className="mono stack-end">
              + always exploring <ArrowDown size={12} />
            </span>
          </div>
        </div>
        <LearningPaths />
        <section className="journal-section shell" id="journal">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="section-index">02</span> THE JOURNAL / FIELD
                NOTES
              </div>
              <h2>
                FRESH FROM THE TERMINAL<span className="lime">.</span>
              </h2>
              <p>Real experiments. Honest takeaways. Notes worth keeping.</p>
            </div>
            <Link to="/blog" className="text-link">
              All entries <ArrowUpRight size={16} />
            </Link>
          </div>
          {allPosts[0] && <PostCard {...postCard(allPosts[0])} featured />}
          <div className="journal-filter">
            <div
              className="filter-tabs"
              role="group"
              aria-label="Filter journal entries"
            >
              {filters.map((name) => (
                <button
                  key={name}
                  onClick={() => setFilter(name)}
                  aria-pressed={filter === name}
                  className={filter === name ? "selected" : ""}
                >
                  {name}
                  {name === "All entries" && (
                    <span>
                      {posts.data
                        ? String(allPosts.length).padStart(2, "0")
                        : "—"}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <span className="mono latest-label">
              LATEST ENTRIES <ArrowDown size={12} />
            </span>
          </div>
          {posts.isPending || posts.isError || !recent.length ? (
            <ContentState
              loading={posts.isPending}
              error={posts.isError}
              retry={() => posts.refetch()}
              empty={
                filter === "All entries"
                  ? undefined
                  : `No ${filter} entries just yet.`
              }
            />
          ) : (
            <div className="post-grid">
              {recent.map((post) => (
                <PostCard key={post.slug} {...postCard(post)} />
              ))}
            </div>
          )}
        </section>
        <section className="topics-section">
          <div className="shell">
            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  <span className="section-index">03</span> FOLLOW YOUR
                  CURIOSITY
                </div>
                <h2>
                  EXPLORE THE TOOLBOX<span className="lime">.</span>
                </h2>
              </div>
              <Link to="/categories" className="text-link">
                Explore all topics <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="topic-grid">
              {availableTopics.slice(0, 6).map((topic, index) => (
                <CategoryCard
                  key={topic.name}
                  title={topic.name}
                  description={topic.description}
                  iconString={topic.icon}
                  count={topic.count}
                  index={index}
                />
              ))}
            </div>
          </div>
        </section>
        <section className="about-banner shell">
          <Pipeline />
          <div className="about-banner-copy">
            <div className="eyebrow">
              <span className="section-index">04</span> THE HUMAN BEHIND THE
              COMMITS
            </div>
            <h2>
              NO SHORTCUTS.
              <br />
              JUST SHOWING UP.
            </h2>
            <p>
              This is my corner of the internet to document the process. Not
              just the polished results, but the late-night debugging, the small
              wins, and the lessons that stick.
            </p>
            <Link to="/about" className="text-link">
              A little more about me <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
        <section className="closing-section shell">
          <div className="closing-icon">
            <BookOpen size={24} />
          </div>
          <div>
            <h2>THE NEXT COMMIT STARTS HERE.</h2>
            <p>
              Follow the code, explore the notes, and build something of your
              own.
            </p>
          </div>
          <a
            href="https://github.com/Vaidik-Gampawar"
            target="_blank"
            rel="noreferrer"
            className="button button-outline"
          >
            <Github size={16} /> Follow on GitHub <ArrowUpRight size={15} />
          </a>
        </section>
      </main>
      <Footer />
    </>
  );
}
