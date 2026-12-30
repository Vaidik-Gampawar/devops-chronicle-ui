# CommitYard search foundations

The site keeps its current domain, article text, database, and existing URLs. This work improves technical discovery and presentation; it does not guarantee a ranking, rich result, or indexing deadline.

## Public rendering

Express returns a readable public HTML document for the homepage, journal pages, topic hubs, articles, series, projects, author profile, command library, and roadmap. Article Markdown is rendered through the same React Markdown/remark-breaks stack used by the reader; raw HTML is not executed. This response is identical for people and crawlers, with no user-agent targeting.

React mounts the interactive interface after the entry screen starts. Public query results embedded as safely escaped JSON seed the existing TanStack Query cache. Private settings, drafts, feedback totals, and authentication data are never embedded. The static reading document is replaced by the interactive view; this is not React hydration of the full app component tree.

`shared/seo.js` owns public page titles, descriptions, canonical/query normalization, topic URL helpers, identity data, and structured-data generation. Both server HTML and client navigation use it. The command library data lives in `shared/commands.json` so its server and client content stay consistent.

## Indexing rules

- Each article has one canonical `/blog/:slug` or `/projects/:slug` address. Requests using the wrong section receive a permanent `308` redirect.
- Existing category filters still work. Dedicated `/topics/:slug` pages use the category’s existing database slug, title, description, and published entries. Derived aliases redirect to the actual slug.
- Journal and topic pagination has real anchor links and self-canonical page URLs. Tracking parameters are excluded from canonicals and pagination destinations.
- Search/filter variants, admin, saved notes, empty topics, empty series collections, preview deployments, and unavailable pages receive appropriate `noindex` signals. A preview’s noindex policy is preserved during client navigation.
- Missing articles, topics, series, unknown routes, and out-of-range pagination return real `404` responses. Database failures return `503` with retry guidance, not an empty successful page.
- `robots.txt` leaves private UI pages crawlable so search engines can see their `noindex` directives. Their APIs remain authenticated. JSON APIs are not intended for indexing; public share images remain crawlable.

## Structured data and discovery

Each document has one JSON-LD graph containing its applicable WebSite, Organization, Person, WebPage/CollectionPage/ProfilePage, BlogPosting, and BreadcrumbList entities. Article author and dates come from the actual publisher and document. Article images use the existing cover when present; no invented ratings, credentials, FAQ answers, or activity counters are added.

The sitemap includes published articles, nonempty topic hubs and their pagination, populated learning series, journal pagination, and useful public pages. Article `lastmod` values come from stored modification timestamps, not deployment time. Cover-image URLs use the image sitemap extension. RSS provides canonical item URLs, real publication dates, XML escaping, and a self link.

The existing adaptive SVG favicon remains available, with a transparent 96px PNG fallback for search surfaces. The brand artwork remains unchanged.

## Build and preview

Vercel checks static files before rewrites. The postbuild step moves `dist/index.html` to `dist/app-shell.html`, which Express uses as its runtime template. This allows the homepage and unknown paths to reach the server instead of the static SPA fallback. Static assets keep their normal URLs and CDN delivery; the raw shell receives `noindex` headers.

```sh
npm run build
npm run preview
# Production-style preview: http://localhost:4173
# Uses the existing backend/.env database configuration locally.
```

Normal frontend development remains `npm run dev` with the existing backend server. New deployments must preserve the postbuild step, runtime shell includeFiles entry, shared files, and server fallback rewrite.

## Verification

```sh
npm run seo:audit -- --base http://localhost:4173 --out /tmp/commityard-seo-local.json
npm run seo:audit -- --out /tmp/commityard-seo-live.json
```

The audit reads every sitemap URL in batches of four, with no JavaScript execution. It checks HTTP status, nonempty initial content, one h1/title/canonical/JSON-LD graph, canonical agreement, article metadata, exclusion rules, missing-page responses, robots, and duplicate sitemap entries. An appended brand suffix is omitted when it would make a search title exceed 80 characters; the original headline’s words are retained. Remaining long editorial titles are reported as warnings rather than truncated. Automated tests also cover client schema cleanup, public cache seeding, script escaping, aliases, and pagination.

These checks validate the implementation; they do not measure search rankings, field Core Web Vitals, or Google’s rich-result eligibility decisions. Use Google’s URL Inspection and Rich Results tools after ownership is verified.

## Search Console ownership

No Google Search Console account is connected to this workspace. The code cannot verify ownership or inspect real search performance without that access.

1. In the free [Google Search Console](https://search.google.com/search-console), add the URL-prefix property `https://commityard.vercel.app/`.
2. Choose HTML-tag verification. Set the token value as `GOOGLE_SITE_VERIFICATION` in the existing Vercel environment and redeploy. No placeholder token is emitted by default. `BING_SITE_VERIFICATION` supports the equivalent Bing meta tag if supplied.
3. Verify ownership and submit `https://commityard.vercel.app/sitemap.xml`.
4. Inspect the homepage, an article, and an active topic hub. Monitor indexing, query impressions, clicks, and field performance before choosing further changes.

A domain purchase, SEO subscription, advertising account, or new analytics dependency is not required for these improvements. Existing hosting and database quotas still apply.

## Editorial work that matters next

Keep publishing original explanations of the commands, failures, and decisions behind your builds. Turn brief logs into useful case studies when you have the evidence to support them. Use descriptive titles, honest summaries, relevant screenshots with alt text, and internal links to related field notes. The pre-publish checks help catch basic omissions; they do not manufacture expertise or replace useful writing.

## References

- [Google: JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: pagination](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)
- [Google: noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google: Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google: Breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- [Google: favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search)
- [Vercel: rewrites and filesystem precedence](https://vercel.com/docs/migrate/incremental)

## CommitYard URL migration

The primary site is `https://commityard.vercel.app`. The previous `devops-chronicle.vercel.app` address remains connected and permanently redirects each path (including query parameters) to the new host. Vercel `SITE_URL` must use the new origin so server metadata, RSS, and the sitemap agree with client metadata. Add the new URL-prefix property in Search Console; verification of the old property does not automatically verify the new one.
