import PageMeta from "@/components/reader/PageMeta";
import ResponsiveImage from "@/components/chronicle/ResponsiveImage";
import { ArrowUpRight, Github, Linkedin, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { safeUrl, useProfile } from "@/lib/chronicle";
export default function About() {
  const { data: profile } = useProfile();
  const name = profile?.name || "Vaidik Gampawar";
  return (
    <>
      <Navbar />
      <PageMeta pathname="/about" />
      <main className="shell" id="main-content">
        <header className="page-intro">
          <div className="eyebrow">
            <span className="status-dot" /> THE HUMAN BEHIND THE COMMITS
          </div>
          <h1>
            Engineer in progress<span className="lime">.</span>
          </h1>
          <p>
            {profile?.bio ||
              "Curiosity brought me here. Building things keeps me going. This is my DevOps journey, documented one lesson at a time."}
          </p>
        </header>
        <div className="about-layout">
          <aside className="profile-card">
            <div className="profile-image">
              {profile?.profileImage ? (
                <ResponsiveImage
                  src={profile.profileImage}
                  alt={name}
                  loading="eager"
                  sizes="(min-width: 900px) 400px, 90vw"
                />
              ) : (
                "VG"
              )}
            </div>
            <h2>{name}</h2>
            <p>{profile?.role || "DevOps enthusiast · Lifelong learner"}</p>
            <div className="profile-socials">
              <a
                href={
                  safeUrl(profile?.socials?.github) ||
                  "https://github.com/Vaidik-Gampawar"
                }
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github size={19} />
              </a>
              {safeUrl(profile?.socials?.linkedin) && (
                <a
                  href={safeUrl(profile?.socials?.linkedin)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={19} />
                </a>
              )}
              {safeUrl(profile?.socials?.twitter) && (
                <a
                  href={safeUrl(profile?.socials?.twitter)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                >
                  <Twitter size={19} />
                </a>
              )}
            </div>
            <div className="profile-caption mono">
              ❯ Always learning. Always building.
            </div>
          </aside>
          <section className="about-story">
            <h2>Learning by doing. Sharing as I go.</h2>
            <p>
              CommitYard is my personal field journal: a place to make sense of
              the tools, workflows, and ideas I encounter as I learn DevOps.
            </p>
            <p>
              I document the experiments, the things that break, and the small
              moments when it all clicks. Writing it down helps me understand it
              better. If it helps someone else along the way, even better.
            </p>
            <h2>In my toolbox</h2>
            <div className="skills-list">
              {(profile?.skills?.length
                ? profile.skills.map((skill) => skill.name)
                : ["Linux", "Docker", "Kubernetes", "CI/CD", "AWS", "Terraform"]
              ).map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
            {!!profile?.journey?.length && (
              <>
                <h2>The journey so far</h2>
                {profile.journey.map((step, index) => (
                  <div className="journey-step" key={`${step.date}-${index}`}>
                    <span className="mono">{step.date}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                ))}
              </>
            )}
            <Link to="/blog" className="text-link">
              See what I’ve been working on <ArrowUpRight size={16} />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
