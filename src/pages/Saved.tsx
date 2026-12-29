import { Link } from "react-router-dom";
import { ArrowUpRight, Bookmark, CheckCircle2, Trash2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageMeta from "@/components/reader/PageMeta";
import ContentState from "@/components/chronicle/ContentState";
import { postUrl } from "@/lib/chronicle";
import { useReaderState } from "@/lib/reader-state";
import { toast } from "sonner";
export default function Saved() {
  const state = useReaderState();
  return (
    <>
      <Navbar />
      <PageMeta
        title="Your Reading List — CommitYard"
        description="Bookmarks and completed lessons stored on this device."
        pathname="/saved"
        noIndex
      />
      <main id="main-content" className="shell saved-page">
        <header className="page-intro">
          <div className="eyebrow">
            <Bookmark size={16} /> YOUR CORNER / SAVED ON THIS DEVICE
          </div>
          <h1>
            For the next rabbit hole<span className="lime">.</span>
          </h1>
          <p>
            Your bookmarks live in this browser. They are not uploaded, and they
            won’t sync between devices or survive clearing browser storage.
          </p>
        </header>
        {!state.bookmarks.length ? (
          <ContentState
            empty="A little room for your next discovery."
            description="Open a field note and choose ‘Save for later’. Your next read will be waiting right here, on this device."
          />
        ) : (
          <ul className="saved-list">
            {state.bookmarks.map((post) => (
              <li key={post.slug}>
                <Link to={postUrl(post)}>
                  <Bookmark size={18} />
                  <span>
                    <strong>{post.title}</strong>
                    <small>
                      {post.categories.join(" / ")}
                      {state.completed.includes(post.slug)
                        ? " · Completed"
                        : ""}
                    </small>
                  </span>
                  {state.completed.includes(post.slug) ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <ArrowUpRight size={18} />
                  )}
                </Link>
                <button
                  aria-label={`Remove ${post.title} from bookmarks`}
                  onClick={() => {
                    if (!state.toggleBookmark(post))
                      toast.error(
                        "This browser could not update your reading list.",
                      );
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <Link to="/blog" className="button button-outline">
          Explore the journal <ArrowUpRight size={15} />
        </Link>
      </main>
      <Footer />
    </>
  );
}
