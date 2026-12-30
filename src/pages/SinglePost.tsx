import Breadcrumbs from "@/components/reader/Breadcrumbs";
import { breadcrumbs, topicPath } from "../../shared/seo.js";
import ResponsiveImage from "@/components/chronicle/ResponsiveImage";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Copy, Linkedin } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { type CSSProperties, useState } from "react";
import { useReadingPreferences } from "@/lib/reading-preferences";
import ReadingPreferences from "@/components/reader/ReadingPreferences";
import ArticleFeedback from "@/components/reader/ArticleFeedback";
import PageMeta from "@/components/reader/PageMeta";
import {
  ReaderActions,
  SeriesNavigation,
  RelatedPosts,
  ProjectDetails,
  ProjectOverview,
} from "@/components/reader/ArticleExtras";
import ArticleReader from "@/components/chronicle/ArticleReader";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContentState from "@/components/chronicle/ContentState";
import {
  fetchResource,
  Post,
  excerpt,
  postUrl,
  ResourceError,
  useCategories,
} from "@/lib/chronicle";
import { toast } from "sonner";
export default function SinglePost() {
  const { preferences, update } = useReadingPreferences();
  const { slug } = useParams();
  const location = useLocation();
  const categories = useCategories();
  const {
    data: post,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["post", slug],
    queryFn: ({ signal }) =>
      fetchResource<Post>(`posts/${encodeURIComponent(slug || "")}`, signal),
    staleTime: 60000,
    retry: false,
  });
  const notFound = error instanceof ResourceError && error.status === 404;
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied.");
    } catch {
      toast.error(
        "Couldn’t copy the link. You can copy it from your address bar.",
      );
    }
  }
  return (
    <div
      className={
        preferences.focus ? "article-page reading-focused" : "article-page"
      }
    >
      <Navbar />
      <main
        className="shell article-shell"
        id="main-content"
        style={
          { "--reader-font-size": `${preferences.size}px` } as CSSProperties
        }
      >
        <Link to="/blog" className="text-link article-back">
          <ArrowLeft size={15} /> Back to the journal
        </Link>
        <ReadingPreferences value={preferences} onChange={update} />
        {isPending || isError || !post ? (
          <>
            {error instanceof ResourceError && error.status === 404 && (
              <PageMeta
                title="Article not found — CommitYard"
                description="This article is not available. Explore published CommitYard field notes."
                pathname={`/${window.location.pathname.startsWith("/projects/") ? "projects" : "blog"}/${slug}`}
                noIndex
              />
            )}
            <ContentState
              loading={isPending}
              error={isError && !notFound}
              empty={notFound ? "This field note isn’t available." : undefined}
              description={
                notFound
                  ? "The link may be outdated. Explore the published journal to find your next field note."
                  : undefined
              }
              action={
                notFound
                  ? { label: "Explore the journal", to: "/blog" }
                  : undefined
              }
              retry={() => refetch()}
            />
          </>
        ) : (
          <>
            <PageMeta
              title={post.title}
              post={post}
              description={post.description || excerpt(post.content)}
              pathname={postUrl(post)}
              image={`https://commityard.vercel.app/api/og/${post.slug}?brand=transparent-v1`}
            />
            <Breadcrumbs
              items={breadcrumbs({ pathname: postUrl(post), post })}
            />
            <header className="article-header">
              {post.kind === "project" && (
                <div className="eyebrow project-kind">
                  <span className="status-dot" /> PROJECT CASE STUDY / BUILT &
                  DOCUMENTED
                </div>
              )}
              <div className="article-categories">
                {post.categories?.map((category) => (
                  <Link
                    to={topicPath(
                      categories.data?.find(
                        (item) => item.name === category,
                      ) || { name: category },
                    )}
                    key={category}
                  >
                    {category}
                  </Link>
                ))}
              </div>
              <h1>{post.title}</h1>
              {post.kind === "project" && post.description && (
                <p className="project-description">{post.description}</p>
              )}
              <div className="article-meta">
                <span>
                  {new Date(
                    post.publishAt || post.createdAt,
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span>{post.readTime || "5 min read"}</span>
                <Link to="/about">By Vaidik</Link>
              </div>
            </header>
            {post.featuredImage && (
              <ResponsiveImage
                className="article-cover"
                loading="eager"
                sizes="(min-width: 900px) 880px, 100vw"
                src={post.featuredImage}
                alt=""
              />
            )}
            <ProjectOverview post={post} />
            <ReaderActions key={`actions-${slug}`} post={post} />
            <SeriesNavigation post={post} />
            <ArticleReader
              key={slug}
              content={post.content}
              post={post}
              resume={
                new URLSearchParams(location.search).get("resume") === "1" &&
                !location.hash
              }
            />
            <ProjectDetails post={post} />
            <ArticleFeedback key={`feedback-${slug}`} slug={post.slug} />
            <div className="article-share">
              <span>Found this useful? Pass it on.</span>
              <button onClick={copy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on LinkedIn"
              >
                <Linkedin size={17} />
              </a>
            </div>
            <RelatedPosts post={post} />
            <div className="article-tags">
              {post.tags?.map((tag) => (
                <Link to={`/blog?q=${encodeURIComponent(tag)}`} key={tag}>
                  #{tag}
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
