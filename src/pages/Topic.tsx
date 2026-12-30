import { useEffect } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/blog/PostCard";
import ContentState from "@/components/chronicle/ContentState";
import PageMeta from "@/components/reader/PageMeta";
import Breadcrumbs from "@/components/reader/Breadcrumbs";
import { postCard, postUrl, useCategories, usePostPage } from "@/lib/chronicle";
import {
  breadcrumbs,
  topicMeta,
  topicPath,
  topicSlug,
} from "../../shared/seo.js";
export default function Topic() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const categories = useCategories();
  const category = categories.data?.find(
    (c) => c.slug === slug || topicSlug(c.name) === slug,
  );
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
  const posts = usePostPage({
    page,
    limit: 9,
    category: category?.name || "",
    enabled: !!category,
  });
  useEffect(() => {
    if (category && category.slug !== slug)
      navigate(topicPath(category) + (page > 1 ? `?page=${page}` : ""), {
        replace: true,
      });
  }, [category, slug, page, navigate]);
  const meta = category
    ? topicMeta(category, page)
    : {
        title: "Topic not found — CommitYard",
        description: "Explore published DevOps field notes by topic.",
        pathname: `/topics/${slug}`,
        noIndex: true,
      };
  const invalid = !!posts.data && page > posts.data.totalPages;
  return (
    <>
      <Navbar />
      {(!categories.isPending || category) && (
        <PageMeta
          {...meta}
          noIndex={meta.noIndex || invalid}
          items={posts.data?.posts.map((p) => ({
            name: p.title,
            url: postUrl(p),
          }))}
        />
      )}
      <main className="shell topic-page" id="main-content">
        {category && <Breadcrumbs items={breadcrumbs(meta)} />}
        <header className="page-intro">
          <div className="eyebrow">EXPLORE A THREAD / THE FIELD NOTES</div>
          <h1>
            {category
              ? `${category.name} field notes.`
              : "Explore a DevOps topic."}
          </h1>
          <p>
            {category?.description ||
              "Published notes and practical lessons from the CommitYard journal."}
          </p>
        </header>
        {categories.isPending ||
        categories.isError ||
        !category ||
        posts.isPending ||
        posts.isError ||
        invalid ||
        !posts.data?.posts.length ? (
          <ContentState
            loading={categories.isPending || (!!category && posts.isPending)}
            error={categories.isError || posts.isError}
            retry={() => {
              categories.refetch();
              posts.refetch();
            }}
            empty={
              !category
                ? "This topic isn’t available."
                : invalid
                  ? "This page isn’t available."
                  : "The next field note is on its way."
            }
            description="Explore the available topics or return to the full journal."
            action={{ label: "Explore topics", to: "/categories" }}
          />
        ) : (
          <>
            <p className="mono topic-entry-count">
              {posts.data.total}{" "}
              {posts.data.total === 1 ? "FIELD NOTE" : "FIELD NOTES"} /{" "}
              {category.name.toUpperCase()}
            </p>
            <div className="post-grid">
              {posts.data.posts.map((p) => (
                <PostCard key={p.slug} {...postCard(p)} />
              ))}
            </div>
            {posts.data.totalPages > 1 && (
              <nav className="pagination" aria-label="Topic pages">
                {page > 1 ? (
                  <Link
                    to={
                      topicPath(category) +
                      (page > 2 ? `?page=${page - 1}` : "")
                    }
                  >
                    <ArrowLeft size={14} /> Previous
                  </Link>
                ) : (
                  <button disabled>Previous</button>
                )}
                <span>
                  {page} / {posts.data.totalPages}
                </span>
                {page < posts.data.totalPages ? (
                  <Link to={`${topicPath(category)}?page=${page + 1}`}>
                    Next <ArrowRight size={14} />
                  </Link>
                ) : (
                  <button disabled>Next</button>
                )}
              </nav>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
