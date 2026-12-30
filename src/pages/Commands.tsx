import { collectionMeta } from "../../shared/seo.js";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageMeta from "@/components/reader/PageMeta";
import ContentState from "@/components/chronicle/ContentState";
import CopyButton from "@/components/chronicle/CopyButton";
import { commandTopics, filterCommands } from "@/lib/commands";
export default function Commands() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const topic = params.get("topic") || "";
  const entries = filterCommands(query, topic);
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }
  return (
    <>
      <Navbar />
      <PageMeta
        {...collectionMeta(
          "/commands",
          new URLSearchParams({
            ...(query ? { q: query } : {}),
            ...(topic ? { topic } : {}),
          }),
        )}
        items={entries.map((c) => ({
          name: c.title,
          url: `/commands#${c.id}`,
        }))}
      />
      <main id="main-content" className="shell toolkit-page">
        <header className="page-intro">
          <div className="eyebrow">
            <Terminal size={16} /> THE COMMAND LIBRARY / A PRACTICAL REFERENCE
          </div>
          <h1>
            Less searching.
            <br />
            More understanding<span className="lime">.</span>
          </h1>
          <p>
            Useful commands, the reason to use them, and a little context before
            you copy. Start with a question or pick a tool.
          </p>
        </header>
        <section aria-label="Command library">
          <div className="listing-toolbar">
            <div className="search-field listing-search">
              <Search size={17} />
              <label className="sr-only" htmlFor="command-search">
                Search commands
              </label>
              <input
                id="command-search"
                type="search"
                placeholder="Try logs, disk space, staged…"
                value={query}
                onChange={(e) => update("q", e.target.value)}
              />
            </div>
            <span className="mono" role="status">
              {String(entries.length).padStart(2, "0")} COMMANDS
            </span>
          </div>
          <div className="journal-filter">
            <div className="filter-tabs" aria-label="Filter commands by tool">
              {["", ...commandTopics].map((t) => (
                <button
                  key={t}
                  aria-pressed={topic === t}
                  className={topic === t ? "selected" : ""}
                  onClick={() => update("topic", t)}
                >
                  {t || "All tools"}
                </button>
              ))}
            </div>
            {(query || topic) && (
              <Link to="/commands" className="text-link">
                Clear filters
              </Link>
            )}
          </div>
          <p className="toolkit-context">
            Linux examples target GNU/Linux; Docker and kubectl need access to
            their daemon or cluster. Replace uppercase placeholders before
            running a command. Nothing runs from this page.
          </p>
          {!entries.length ? (
            <ContentState
              empty="No commands match yet."
              description="Try a tool name, a shorter phrase, or clear the filters to explore the collection."
              action={{ label: "View all commands", to: "/commands" }}
            />
          ) : (
            <div className="command-grid">
              {entries.map((c) => (
                <article className="command-card" key={c.id} id={c.id}>
                  <div className="command-card-heading">
                    <span className="eyebrow">{c.topic} / REFERENCE</span>
                    <CopyButton text={c.command} label={c.title} />
                  </div>
                  <h2>{c.title}</h2>
                  <pre tabIndex={0} aria-label={`${c.title} command`}>
                    <code>{c.command}</code>
                  </pre>
                  <p>{c.description}</p>
                  {c.note && <p className="command-note">{c.note}</p>}
                  <div className="command-links">
                    <a href={c.docs} target="_blank" rel="noreferrer">
                      Official documentation <ArrowUpRight size={13} />
                    </a>
                    <Link to={`/blog?q=${encodeURIComponent(c.topic)}`}>
                      Related notes <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
