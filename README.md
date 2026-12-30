<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/branding/commityard-logo.png" />
  <img src="public/branding/commityard-logo-light.png" width="480" alt="CommitYard — Where ideas become builds." />
</picture>

# CommitYard

**Where ideas become builds.**

A personal DevOps journal by **Vaidik Gampawar**.<br />
Real experiments, practical notes, and lessons from the command line to the cloud.

[Live website](https://commityard.vercel.app) · [Read the journal](https://commityard.vercel.app/blog) · [Explore topics](https://commityard.vercel.app/categories)

</div>

![CommitYard Swiss-style dark theme with emerald accents, clear typography, and an interactive globe](docs/screenshots/terminal-home-desktop.jpg)

Previously **DevOps Chronicle**, now **CommitYard**. The existing website address and repository URL continue to work.

## About

CommitYard documents my journey through Linux, containers, cloud infrastructure, and automation. It brings together the things I build, the problems I work through, and the notes I wish I had when I started.

The website pairs a searchable Markdown journal with guided learning paths and a reading experience designed for technical content. Its visual identity follows minimalist Swiss styling: charcoal surfaces, emerald accents, clear sans-serif typography, aligned grids, generous spacing, and restrained hover feedback. An optional light theme keeps the same layout, and your choice is remembered on this device.

## Features

- **Branded entry screen** — A brief terminal intro appears before the site on full page visits, with an animated loading line, Skip intro control, theme support, and reduced-motion support.
- **Two coordinated themes** — A minimalist dark theme by default, optional light mode, theme-aware globe, and consistent public/admin surfaces.
- **A focused homepage** — Recent writing, a featured build, guided paths, and milestones from the real author profile. A compact “Start here” section points new readers to Linux, Docker, and CI/CD notes.
- **Continue reading** — Resume the last unfinished note at its saved relative position. Positions stay on this device, completed notes are hidden, and reminders can be dismissed.
- **Mobile browsing** — A native topic picker keeps journal filters compact; navigation highlights the current section, including topic detail pages.

- **Searchable journal** — Server-side keyword/topic filtering, debounced search, and nine summaries per page, with filters and pagination reflected in the URL.
- **Smaller images** — Local responsive WebP covers, native lazy loading, image fallbacks, and compression on the device before profile uploads.
- **Page recovery** — A focused reload/home screen handles rendering errors and stale deployment chunks.
- **Automated quality checks** — Every pull request and push to main runs lint, TypeScript, frontend/backend tests, and a production build.
- **Command library** — [24 searchable Linux, Docker, Git, and Kubernetes commands](https://commityard.vercel.app/commands), with exact-copy buttons, explanations, official documentation, related notes, and shareable filters.
- **Learning roadmap** — [Published notes organized into a suggested learning order](https://commityard.vercel.app/roadmap), using the article reader’s existing completion tracking on this device.
- **Reading preferences** — Small/default/large article text and a distraction-free reading mode, saved in the browser. Escape or the exit button restores the full page.
- **Reader feedback** — Helpful/not-yet responses saved in the existing MongoDB and summarized in the admin dashboard. One record per browser/article, with answer updates, rate limits, and one-year retention.
- **Publishing checks** — Advisory checks for missing descriptions, Markdown image alt text, broken internal page links, and current-section heading links. Code examples are excluded; external URLs are not fetched.
- **Guided learning paths** — Follow a thread through foundations, containers, or delivery, with links to relevant notes.
- **Technical reading tools** — Syntax-highlighted code with copy buttons, section navigation, reading progress, related posts, local bookmarks, and completion tracking.
- **Ordered series and project case studies** — Group real lessons into series; document architecture, deployment, failures, lessons, and outcomes.
- **Publishing workspace** — Markdown toolbar and preview, local draft recovery, private drafts, scheduled publication, conflict detection, and the latest 20 revisions.
- **Search foundations** — Readable public HTML before JavaScript, dedicated topic hubs, one consistent metadata/schema graph, permanent canonical redirects, crawlable pagination, real 404 responses, an image sitemap, and RSS. See [SEO architecture and verification](docs/seo.md).
- **Search and sharing** — Article-specific initial HTML metadata, author/date/image data, generated PNG share cards, large image previews, breadcrumbs, and a 96px search favicon.
- **Operations and security** — Protected admin APIs, database-backed sign-in limits, health checks, encrypted local backups, and a guarded restore workflow.
- **Interactive illustrations** — Explore a draggable globe and a four-stage pipeline demo.
- **Author profile and content management** — Author details, skills, journey entries, and an existing admin interface for managing content.
- **Responsive and accessible** — Mobile navigation, keyboard search with `⌘K` / `Ctrl+K`, visible focus states, and reduced-motion support.

## Screenshots

Captured locally with the existing journal database. Select an image to view it at full size.

|                                           Swiss-style dark theme                                           |                                            Optional light theme                                             |
| :--------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------: |
| ![Dark homepage with emerald accents and an interactive globe](docs/screenshots/terminal-home-desktop.jpg) | ![Light homepage with the same structure and a theme-aware globe](docs/screenshots/terminal-home-light.jpg) |

<details>
<summary>Starting points and mobile reading</summary>

![Three clear starting points for Linux, Docker, and CI/CD](docs/screenshots/start-here.jpg)

<img src="docs/screenshots/continue-reading-mobile.jpg" alt="Continue-reading reminder with saved progress above the Start here section" width="300" />
<img src="docs/screenshots/mobile-topic-filter.jpg" alt="Mobile journal with the native Docker topic filter selected" width="300" />

Reading positions are saved after meaningful scrolling, with throttled writes and a final flush when leaving the article. Continue reading is an explicit action; regular article links still open normally. Public article availability is checked before a reminder appears. Browser storage can be disabled without preventing reading.

</details>

<details>
<summary>Mobile homepage</summary>

<img src="docs/screenshots/terminal-home-mobile.jpg" alt="Mobile dark homepage with compact navigation, theme toggle, clear calls to action, and real journal statistics" width="300" />

</details>

Article cards use consistent covers, aligned metadata, and concise previews. Article pages use a comfortable reading column, sticky desktop contents, a compact sticky mobile outline that closes after selection, and terminal-style syntax-highlighted code. Project case studies put architecture diagrams, technology badges, and repository links near the top. Admin panels load on demand and share the same theme as the public website.

<details>
<summary>Journal cards and project showcase</summary>

![Aligned article covers, titles, and metadata in the light theme](docs/screenshots/journal-cards.jpg)

![CommitYard architecture diagram and website captures in the project lab](docs/screenshots/project-lab.jpg)

The project lab includes a CommitYard showcase with its actual React → Express → MongoDB architecture, stack badges, source link, and local WebP website captures. Published case studies continue to appear underneath.

</details>

<details>
<summary>Command library and learning roadmap</summary>

![Searchable command cards with copy controls and documentation links](docs/screenshots/command-library.jpg)

![Reading progress and ordered field notes in the learning roadmap](docs/screenshots/learning-roadmap.jpg)

</details>

<details>
<summary>Searchable topic hubs</summary>

![CI/CD topic archive with breadcrumbs, a description, and published field notes](docs/screenshots/topic-hub.jpg)

</details>

<details>
<summary>Loading screen</summary>

![Terminal loading screen shown before the main website](docs/screenshots/entry-loading.jpg)

</details>

## Performance

The production cleanup reduced combined JavaScript output by **55%** and the main stylesheet by **32%**. The app loads routes on demand, uses one notification system, and pauses globe rendering offscreen. See [measured bundle sizes and validation](docs/performance.md).

## Tech stack

| Layer            | Technologies                              |
| ---------------- | ----------------------------------------- |
| Frontend         | React 18, TypeScript, Vite                |
| Styling          | Tailwind CSS, Radix UI, system fonts      |
| Routing and data | React Router, TanStack Query              |
| Articles         | React Markdown, remark, unified           |
| Interactions     | COBE globe, CSS transitions, Lucide icons |
| Backend          | Node.js, Express, MongoDB / Mongoose      |
| Media uploads    | Cloudinary                                |
| Testing          | Vitest, React Testing Library             |
| Hosting          | Vercel                                    |

## Run locally

### Frontend

With Node.js and npm installed:

```sh
git clone https://github.com/Vaidik-Gampawar/devops-chronicle-ui.git
cd devops-chronicle-ui
npm ci
npm run dev
```

Open [localhost:8080](http://localhost:8080).

The development configuration points to an API at `http://localhost:5001`. To use a different backend, create `.env.development.local` in the project root:

```dotenv
VITE_API_URL=http://localhost:5001
```

<details>
<summary>Run the backend locally</summary>

Copy `backend/.env.example` to `backend/.env` and configure your own values. Never commit this file:

| Variable                | Purpose                                                       |
| ----------------------- | ------------------------------------------------------------- |
| `PORT`                  | Set to `5001` to match the frontend development configuration |
| `MONGO_URI`             | MongoDB connection string                                     |
| `ADMIN_PASSWORD`        | Admin login password                                          |
| `JWT_SECRET`            | Required strong authentication signing secret; no fallback    |
| `SITE_URL`              | Canonical public URL (defaults to the production website)     |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name for uploads                           |
| `CLOUDINARY_API_KEY`    | Cloudinary API key                                            |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret                                         |

Start the API in a separate terminal:

```sh
cd backend
npm ci
node server.js
```

The journal, categories, and author profile load from the API. A running backend and reachable MongoDB database are required to load stored content. The frontend includes loading, empty, and retry states.

</details>

### Development commands

| Command                                 | Purpose                                 |
| --------------------------------------- | --------------------------------------- |
| `npm run dev`                           | Start the frontend development server   |
| `npm run build`                         | Create the production build in `dist/`  |
| `npm run preview`                       | Preview the production frontend locally |
| `npx tsc --noEmit -p tsconfig.app.json` | Check frontend TypeScript               |
| `npm test`                              | Run the test suite                      |
| `npm run test:watch`                    | Run tests in watch mode                 |

Run `npm --prefix backend test` for API security, publication timing, SEO escaping, backup encryption, and restore guards. Frontend tests cover reader interactions, bookmarks, series ordering, code escaping, draft recovery, search, and the interactive homepage.

## Project structure

```text
api/                    Vercel API entry point
backend/                Express routes, controllers, and database models
docs/screenshots/       Website screenshots used in this README
public/                 Icons and static assets
src/
├── components/
│   ├── blog/           Article cards and topic navigation
│   ├── chronicle/      Globe, pipeline, learning paths, and reading tools
│   ├── layout/         Shared navigation and footer
│   └── ui/             Reusable UI primitives
├── lib/                Public API queries and Markdown helpers
├── pages/              Public pages and admin interface
├── test/               Component and interaction tests
└── index.css           Shared visual system and responsive styles
```

## Routes

| Route                             | Page                                                           |
| --------------------------------- | -------------------------------------------------------------- |
| `/`                               | Homepage, learning paths, and recent entries                   |
| `/blog`                           | Searchable journal with `q`, `category`, and `page` parameters |
| `/blog/:slug`                     | Article and reading tools                                      |
| `/series` and `/series/:slug`     | Ordered lesson groups and local progress                       |
| `/projects` and `/projects/:slug` | Project case studies                                           |
| `/saved`                          | Private on-device bookmarks                                    |
| `/rss.xml` and `/sitemap.xml`     | Published-content discovery                                    |
| `/categories`                     | Topic browser                                                  |
| `/about`                          | Author profile and journey                                     |
| `/documentation`                  | Project background                                             |
| `/admin`                          | Content administration                                         |

## Deployment

The Vercel configuration routes APIs, RSS, sitemap, and public page metadata through Express. Article and project URLs receive initial HTML metadata and JSON-LD before the React app loads. Configure the backend environment variables in Vercel. Production uses same-origin `/api` requests unless `VITE_API_URL` points to a separate API.

### Database readiness

`GET /api/health` returns `200` with `database: "connected"` when MongoDB is reachable. Missing configuration or a failed connection returns `503` with a safe error code. Database-backed routes wait for a shared connection rather than buffering queries before MongoDB is ready.

If content does not load, confirm that the production `MONGO_URI` references your current Atlas cluster and intended database, that the cluster is running, and that its DNS records resolve. Update the value in Vercel and redeploy after changing environment variables. Production reads the deployment environment; local development loads `backend/.env`.

## Operating without additional paid services

These upgrades add no new hosted service, paid API, email provider, or cloud scheduler. Existing Vercel, MongoDB Atlas, and optional Cloudinary usage still follows those providers’ plans and quotas; future pricing cannot be guaranteed.

Use the admin Operations panel for health checks and encrypted backup downloads. Local commands support daily backups and 15-minute health checks on your own computer. See [backup, monitoring, and restore instructions](docs/operations.md), including limitations and uninstall steps.

Scheduled posts become public when their date is reached through query-time visibility; no scheduler or paid cron service is required. Allow up to 60 seconds for discovery caches. Series and project pages show only content you classify in the editor. Existing articles are preserved.

### Secret handling

Local environment files and backup keys are ignored by Git. JWT configuration is mandatory and sign-in requests are rate-limited. A previously tracked environment file was removed from the current tree; repository history may still contain its credentials. The JWT signing secret was rotated in Vercel for this release. Rotate the remaining MongoDB, admin, and Cloudinary credentials through their owners and redeploy. Removing a file does not revoke exposed secrets.

The globe and pipeline are browser illustrations. The pipeline demo does not execute commands or deploy infrastructure.

---

<div align="center">

Made by [Vaidik Gampawar](https://github.com/Vaidik-Gampawar) · Learning in public, one commit at a time.

</div>

## Images, API pagination, and quality checks

Run `npm run images:optimize` locally after changing published cover or profile image URLs. The script reads the public website API, downloads the existing public images from the allowed hosts, and generates WebP sizes up to 1600 pixels in `public/media/`. Commit those assets with `src/generated/image-manifest.json`. It uses local Sharp processing and static hosting, with no hosted image transformation API. `IMAGE_SOURCE_ORIGIN=http://localhost:5001` selects a local source API. URLs absent from the manifest continue to display their originals until optimization is run again. Inline Markdown images are unchanged.

The journal requests `GET /api/posts?page=1&limit=9&summary=1`. Optional `search`, `category`, and `kind=article|project` filters combine on the server. Responses contain `posts`, `page`, `limit`, `total`, and `totalPages`; the maximum limit is 50 and pages beyond the end resolve to the final page. Summaries include an excerpt and metadata with an empty `content` string; full article bodies remain available at `/api/posts/:slug`. Requests without pagination retain the original array response for compatibility. Publication rules continue to hide drafts and future releases. Collections such as saved notes/series fetch lightweight summaries in batches of 50.

The error boundary handles failures after the application starts, including failed lazy route imports. It offers manual reload and homepage navigation, releases the intro overlay, and preserves existing browser drafts. It cannot recover a failure to download the initial JavaScript bundle itself.

The GitHub Actions workflow uses standard `ubuntu-latest` runners, read-only repository permissions, pinned official actions, and no secrets or artifact storage. Standard runners are currently [free for public repositories](https://docs.github.com/en/actions/concepts/billing-and-usage), as this repository is. No paid service or plan was added; existing hosting/database limits and providers' future pricing still apply.

Run all checks locally:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm --prefix backend test
npm run build
```

## Brand assets

The approved CommitYard logo is used in the public navigation, footer, admin login/dashboard, recovery screen, intro, favicon, touch icon, and sharing cards. Transparent exports use ivory and mint ink in dark mode, and charcoal and forest ink in light mode. Narrow mobile headers use the Git-node symbol; larger placements use the full wordmark and tagline.

[Original artwork](public/branding/commityard-original.png) · [Web logo](public/branding/commityard-logo.svg) · [Icon](public/branding/commityard-icon.svg)

Run `npm run brand:prepare` after replacing the approved source artwork with the same canvas/proportions, then `npm run build` to regenerate sharing cards. The local export script resizes the original and uses SVG alpha/ink filters to remove its backing and render dark/light logo and icon viewports. Update viewport coordinates if the source composition changes. All generated assets are committed and served locally. Web SVG files embed the approved raster artwork.

## Design direction

Minimalism + Swiss Style, with density **3/10**, motion **3/10**, and layout variance **4/10**. The visual layer uses system sans-serif type, consistent gutters, 2px corners, flat surfaces and dividing rules. Existing content, logo, links, routes, interactive globe/pipeline, publishing, search, pagination and reading tools are preserved.

The current specification is [the CommitYard design system](design-system/commityard/MASTER.md). `src/styles/swiss.css` owns the visual treatment over the shared component/theme styles. System typography removes the previous Google Fonts request. The intro uses matching static CSS before the application loads.

## Learning tools and feedback

Find the command library and roadmap under **Learn** in the desktop navigation, the mobile menu, search dialog, or footer. Commands are examples to inspect and copy; the site never executes them. Reference sources are the [Linux manual pages](https://man7.org/linux/man-pages/), [Docker CLI reference](https://docs.docker.com/reference/cli/docker/), [Git reference](https://git-scm.com/docs), and [kubectl quick reference](https://kubernetes.io/docs/reference/kubectl/quick-reference/).

The roadmap assigns each published note to one stage, preferring its title over broad topic labels, then sorts by publication creation time. It shows available notes, not a claim of a complete DevOps curriculum. Completion and reading preferences remain on the device and work without an account.

Article feedback uses `POST /api/feedback/:slug` with `{ clientId, value: "yes" | "no" }`. The client ID is a random browser UUID; MongoDB stores a hashed browser/article record key, post ID, answer, timestamps, and expiration. It does not store names, email addresses, or raw IP addresses in feedback records. These responses are not verified unique people: clearing storage or using another browser creates another identity. A new answer updates that record instead of incrementing a counter.

The endpoint accepts only published articles and limits submissions to 30 per IP bucket and 300 globally per hour. Rate-limit buckets use hourly IP hashes in the existing expiring `AuthLimit` collection. Feedback expires one year after the latest answer; the admin summary excludes expired records immediately and MongoDB TTL cleanup removes them asynchronously. `GET /api/feedback` requires the existing admin token and returns up to 100 recently rated articles. See **Dashboard → Article feedback**. Feedback records are included in new backups; existing backups remain compatible.

The writing desk shows publishing checks above its save controls. They are editorial suggestions, not a publishing gate. It checks known public page routes and currently publishable articles, Markdown image alt text, and the reader’s generated `section-<line>` heading anchors in the current section. It does not fetch external links, validate remote image availability, or replace a final preview review.

These features add no dependencies, paid integrations, external tracking scripts, or subscription requirements. Feedback uses the existing database and deployment; normal hosting/database quotas still apply.

## SEO checks

Run `npm run seo:audit` against production, or `npm run seo:audit -- --base http://localhost:4173` after `npm run build && npm run preview`. The audit checks raw HTML and sitemap URLs without relying on JavaScript. The production-style preview uses Express and the existing database configuration; Vite development remains unchanged. See [the SEO guide](docs/seo.md) for build details, indexing rules, validation limits, and free Search Console verification steps.
