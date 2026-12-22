import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Copy, Linkedin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContentState from "@/components/chronicle/ContentState";
import { fetchResource, Post } from "@/lib/chronicle";
import { toast } from "sonner";
export default function SinglePost() {
  const { slug } = useParams();
  const {
    data: post,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["post", slug],
    queryFn: ({ signal }) =>
      fetchResource<Post>(`posts/${encodeURIComponent(slug || "")}`, signal),
    retry: false,
  });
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
    <>
      <Navbar />
      <main className="shell article-shell" id="main-content">
        <Link to="/blog" className="text-link article-back">
          <ArrowLeft size={15} /> Back to the journal
        </Link>
        {isPending || isError || !post ? (
          <ContentState
            loading={isPending}
            error={isError}
            retry={() => refetch()}
          />
        ) : (
          <>
            <header className="article-header">
              <div className="article-categories">
                {post.categories?.map((category) => (
                  <Link
                    to={`/blog?category=${encodeURIComponent(category)}`}
                    key={category}
                  >
                    {category}
                  </Link>
                ))}
              </div>
              <h1>{post.title}</h1>
              <div className="article-meta">
                <span>
                  {new Date(post.createdAt).toLocaleDateString("en-US", {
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
              <img className="article-cover" src={post.featuredImage} alt="" />
            )}
            <article className="article-body">
              <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                {post.content}
              </ReactMarkdown>
            </article>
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
    </>
  );
}
