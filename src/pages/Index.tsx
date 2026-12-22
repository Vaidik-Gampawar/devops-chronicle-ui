import { Link } from "react-router-dom";
import { useState } from "react";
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
import Pipeline from "@/components/chronicle/Pipeline";
import ContentState from "@/components/chronicle/ContentState";
import PostCard from "@/components/blog/PostCard";
import CategoryCard from "@/components/blog/CategoryCard";
import { postCard, topics, useCategories, usePosts } from "@/lib/chronicle";
export default function Index() {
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
      <main id="main-content">
        <section className="hero shell">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" /> A PERSONAL DEVOPS FIELD JOURNAL
            </div>
            <h1>
              Learning in public.
              <br />
              Building for{" "}
              <span className="hero-real">
                real
                <svg viewBox="0 0 180 13" aria-hidden="true">
                  <path d="M3 9 Q80 -2 175 5 M11 12 Q90 4 165 10" />
                </svg>
              </span>
              <span className="lime">.</span>
            </h1>
            <p className="hero-description">
              The commands that worked. The deployments that didn’t.
              <br className="desktop-break" /> And everything I’m learning along
              the way.
            </p>
            <div className="hero-actions">
              <Link to="/blog" className="button button-primary">
                Explore the journal <ArrowUpRight size={17} />
              </Link>
              <Link to="/about" className="button button-quiet">
                Meet the human <ArrowRight size={16} />
              </Link>
            </div>
            <div className="hero-author">
              <div className="author-avatar">
                VG
                <span />
              </div>
              <div>
                <span>
                  Hey, I’m <strong>Vaidik.</strong>
                </span>
                <p>Figuring out DevOps, one commit at a time.</p>
              </div>
            </div>
          </div>
          <Pipeline />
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
        <section className="journal-section shell" id="journal">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="section-index">01 /</span> THE JOURNAL
              </div>
              <h2>
                Fresh from the terminal<span className="lime">.</span>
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
                  <span className="section-index">02 /</span> FOLLOW YOUR
                  CURIOSITY
                </div>
                <h2>
                  A few things I’m digging into<span className="lime">.</span>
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
          <div className="about-terminal">
            <div className="mono">
              <Terminal size={15} /> ~/about-me
            </div>
            <code>
              <span>const</span> journey = &#123;
              <br />
              &nbsp; curiosity: <em>"infinite"</em>,<br />
              &nbsp; comfortZone: <em>false</em>,<br />
              &nbsp; nextStep: <em>"keep building"</em>
              <br />
              &#125;;
              <span className="terminal-cursor" />
            </code>
            <div className="mono">
              <GitBranch size={13} /> learning/never-stops
            </div>
          </div>
          <div className="about-banner-copy">
            <div className="eyebrow">
              <span className="section-index">03 /</span> THE HUMAN BEHIND THE
              COMMITS
            </div>
            <h2>
              No shortcuts.
              <br />
              Just showing up.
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
            <h2>Good things take a few iterations.</h2>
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
