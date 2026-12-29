import { FolderGit2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageMeta from "@/components/reader/PageMeta";
import ContentState from "@/components/chronicle/ContentState";
import PostCard from "@/components/blog/PostCard";
import ProjectShowcase from "@/components/chronicle/ProjectShowcase";
import { postCard, usePosts } from "@/lib/chronicle";
export default function Projects() {
  const posts = usePosts();
  const projects = (posts.data || []).filter((post) => post.kind === "project");
  return (
    <>
      <Navbar />
      <PageMeta
        title="Projects & Case Studies — CommitYard"
        description="Architecture diagrams, deployment walkthroughs, failures, and lessons from hands-on DevOps projects."
        pathname="/projects"
      />
      <main id="main-content" className="shell projects-page">
        <header className="page-intro">
          <div className="eyebrow">
            <FolderGit2 size={16} /> THE PROJECT LAB / BUILT & DOCUMENTED
          </div>
          <h1>
            Infrastructure, in practice<span className="lime">.</span>
          </h1>
          <p>
            The architecture, the commands, the things that broke, and the
            lessons that survived. Each case study follows a real build from
            idea to deployment.
          </p>
        </header>
        <ProjectShowcase />
        <div className="section-heading project-studies-heading">
          <div>
            <div className="eyebrow">FROM THE WORKSHOP</div>
            <h2>Project field notes.</h2>
          </div>
        </div>
        {posts.isPending || posts.isError || !projects.length ? (
          <ContentState
            loading={posts.isPending}
            error={posts.isError}
            retry={() => posts.refetch()}
            empty="The next build is still in the workshop."
            description="More case studies will appear here as the experiments become documented builds. Explore the journal in the meantime."
            action={{ label: "Explore field notes", to: "/blog" }}
          />
        ) : (
          <div className="post-grid">
            {projects.map((post) => (
              <PostCard key={post.slug} {...postCard(post)} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
