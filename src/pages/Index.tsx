import StartHere from "@/components/chronicle/StartHere";
import ContinueReading from "@/components/reader/ContinueReading";
import PageMeta from "@/components/reader/PageMeta";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Code2,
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
import {
  postCard,
  postUrl,
  topics,
  useCategories,
  usePostPage,
  useProfile,
} from "@/lib/chronicle";

export default function Index() {
  const posts = usePostPage({ limit: 4 });
  const projects = usePostPage({ limit: 1, kind: "project" });
  const categories = useCategories();
  const profile = useProfile();
  const allPosts = posts.data?.posts || [];
  const availableTopics = categories.data?.length ? categories.data : topics;
  const project = projects.data?.posts[0];
  const latest = allPosts[0];
  const milestones = profile.data?.journey?.length
    ? [...profile.data.journey]
        .sort((a, b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0))
        .slice(-3)
    : [...allPosts]
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
        .filter(
          (_, index, list) =>
            index === 0 ||
            index === Math.floor(list.length / 2) ||
            index === list.length - 1,
        )
        .map((post) => ({
          date: new Date(post.createdAt).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
          title: post.title,
          description: post.description,
          url: postUrl(post),
        }));
  return (
    <>
      <Navbar />
      <PageMeta
        pathname="/"
        items={allPosts.map((post) => ({
          name: post.title,
          url: postUrl(post),
        }))}
      />
      <main id="main-content">
        <section className="hero shell">
          <div className="hero-copy">
            <div className="hero-badge mono">
              <span className="status-dot" /> VAIDIK’S DEVOPS FIELD JOURNAL
            </div>
            <h1>
              Where ideas
              <br />
              <span>
                become <em>builds.</em>
              </span>
            </h1>
            <p className="hero-tagline">
              Build. Break. Learn. <span>Do it again.</span>
            </p>
            <p className="hero-description">
              Hey, I’m Vaidik. I turn experiments with Linux, containers, and
              the cloud into practical field notes. The commands, the debugging,
              and everything I learn along the way.
            </p>
            <div className="hero-actions">
              <Link to="/blog" className="button button-primary">
                Explore the journal <ArrowUpRight size={17} />
              </Link>
              <Link to="/projects" className="button button-outline">
                <Code2 size={16} /> The project lab
              </Link>
            </div>
            <div className="hero-proof mono">
              <span>
                <strong>
                  {posts.data ? String(posts.data.total).padStart(2, "0") : "—"}
                </strong>{" "}
                FIELD NOTES
              </span>
              <span>
                <strong>
                  {categories.data
                    ? String(categories.data.length).padStart(2, "0")
                    : "—"}
                </strong>{" "}
                TOPICS EXPLORED
              </span>
              <a href="#journal">
                SCROLL TO EXPLORE <ArrowDown size={13} />
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <LearningGlobe />
            <div className="hero-terminal-line mono">
              <span>❯</span> curiosity --build --document{" "}
              <span className="terminal-cursor" aria-hidden="true">
                ▌
              </span>
            </div>
          </div>
        </section>
        <div className="stack-bar">
          <div className="shell stack-inner">
            <span className="mono stack-label">THE TOOLBOX</span>
            <div className="stack-items">
              {[
                "Linux",
                "Docker",
                "Kubernetes",
                "AWS",
                "Terraform",
                "CI/CD",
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
              ALWAYS EXPLORING <ArrowUpRight size={13} />
            </span>
          </div>
        </div>
        <ContinueReading />
        <StartHere />
        <section className="journal-section shell" id="journal">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="section-index">01</span> THE JOURNAL
              </div>
              <h2>
                Fresh from the terminal<span className="lime">.</span>
              </h2>
              <p>Real experiments. Honest takeaways. Notes worth keeping.</p>
            </div>
            <Link to="/blog" className="text-link">
              All field notes <ArrowUpRight size={16} />
            </Link>
          </div>
          {posts.isPending || posts.isError || !allPosts.length ? (
            <ContentState
              loading={posts.isPending}
              error={posts.isError}
              retry={() => posts.refetch()}
            />
          ) : (
            <>
              {latest && <PostCard {...postCard(latest)} featured />}
              <div className="post-grid">
                {allPosts.slice(1, 4).map((post) => (
                  <PostCard key={post.slug} {...postCard(post)} />
                ))}
              </div>
            </>
          )}
        </section>
        <section className="lab-section shell" aria-labelledby="lab-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="section-index">02</span> THE PROJECT LAB
              </div>
              <h2 id="lab-title">
                From idea to infrastructure<span className="lime">.</span>
              </h2>
              <p>
                The decisions behind the diagrams. The lessons behind the
                builds.
              </p>
            </div>
            <Link to="/projects" className="text-link">
              Explore projects <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="lab-grid">
            <Pipeline />
            {project ? (
              <PostCard {...postCard(project)} />
            ) : (
              <article className="lab-project">
                <div className="eyebrow">
                  <GitBranch size={14} /> OPEN SOURCE / BUILT IN PUBLIC
                </div>
                <div className="lab-project-icon">
                  <Terminal size={30} />
                  <span className="mono">commityard / main</span>
                </div>
                <h3>The journal is a project, too.</h3>
                <p>
                  A home for the things I’m learning, built with React, Express,
                  and MongoDB. Explore the source and see how the pieces fit
                  together.
                </p>
                <div className="project-tech">
                  {["React", "TypeScript", "MongoDB", "Vercel"].map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <a
                  href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Explore the source <ArrowUpRight size={16} />
                </a>
              </article>
            )}
          </div>
        </section>
        <LearningPaths />
        {!!milestones.length && (
          <section
            className="journey-section shell"
            aria-labelledby="journey-title"
          >
            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  <span className="section-index">03</span> THE JOURNEY
                </div>
                <h2 id="journey-title">
                  One commit at a time<span className="lime">.</span>
                </h2>
                <p>A few milestones from an ongoing learning process.</p>
              </div>
              <Link to="/about" className="text-link">
                Meet the engineer <ArrowUpRight size={16} />
              </Link>
            </div>
            <ol className="home-timeline">
              {milestones.map((step, index) => (
                <li key={`${step.date}-${index}`}>
                  <span className="milestone-dot" />
                  <span className="mono">{step.date}</span>
                  <h3>{step.title}</h3>
                  {step.description && <p>{step.description}</p>}
                  {"url" in step && (
                    <Link className="text-link" to={String(step.url)}>
                      Read the field note <ArrowUpRight size={14} />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="topics-section">
          <div className="shell">
            <div className="section-heading">
              <div>
                <div className="eyebrow">PICK A THREAD</div>
                <h2>
                  Follow your curiosity<span className="lime">.</span>
                </h2>
              </div>
              <Link to="/categories" className="text-link">
                All topics <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="topic-grid">
              {availableTopics.slice(0, 6).map((topic, index) => (
                <CategoryCard
                  key={topic.name}
                  title={topic.name}
                  slug={topic.slug}
                  description={topic.description}
                  iconString={topic.icon}
                  count={topic.count}
                  index={index}
                />
              ))}
            </div>
          </div>
        </section>
        <section className="closing-section shell">
          <div className="closing-icon">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="eyebrow">STAY CURIOUS. KEEP BUILDING.</div>
            <h2>The next commit starts here.</h2>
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
