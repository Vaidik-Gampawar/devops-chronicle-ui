<div align="center">

# DevOps Chronicle

**Build. Break. Learn. Do it again.**

A personal DevOps journal by **Vaidik Gampawar**.<br />
Real experiments, practical notes, and lessons from the command line to the cloud.

[Live website](https://devops-chronicle.vercel.app) · [Read the journal](https://devops-chronicle.vercel.app/blog) · [Explore topics](https://devops-chronicle.vercel.app/categories)

</div>

![DevOps Chronicle homepage with forest-green typography, a dotted paper background, and an interactive globe](docs/screenshots/homepage-desktop.jpg)

## About

DevOps Chronicle documents my journey through Linux, containers, cloud infrastructure, and automation. It brings together the things I build, the problems I work through, and the notes I wish I had when I started.

The website pairs a searchable Markdown journal with guided learning paths and a reading experience designed for technical content. Its visual identity combines warm paper, forest green, lime highlights, and muted purple accents with bold typography and hard offset shadows.

## Features

- **Searchable journal** — Find entries by keyword or topic, with filters and pagination reflected in the URL.
- **Guided learning paths** — Follow a thread through foundations, containers, or delivery, with links to relevant notes.
- **Technical reading tools** — Jump between article sections, follow reading progress, and copy code snippets.
- **Interactive illustrations** — Explore a draggable globe and a four-stage pipeline demo.
- **Author profile and content management** — Author details, skills, journey entries, and an existing admin interface for managing content.
- **Responsive and accessible** — Mobile navigation, keyboard search with `⌘K` / `Ctrl+K`, visible focus states, and reduced-motion support.

## Screenshots

Captured from the live website. Select an image to view it at full size.

|                                     Guided learning paths                                      |                                                Topic discovery                                                 |
| :--------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------: |
| ![Guided paths for foundations, containers, and delivery](docs/screenshots/learning-paths.jpg) | ![Topic cards for Linux, Docker, Kubernetes, CI/CD, Cloud, and Terraform](docs/screenshots/topics-desktop.jpg) |

<details>
<summary>View the mobile homepage</summary>

<p align="center">
  <img src="docs/screenshots/homepage-mobile.jpg" alt="DevOps Chronicle mobile homepage with compact navigation and responsive typography" width="300" />
</p>

</details>

## Tech stack

| Layer            | Technologies                             |
| ---------------- | ---------------------------------------- |
| Frontend         | React 18, TypeScript, Vite               |
| Styling          | Tailwind CSS, Radix UI, Syne, Space Mono |
| Routing and data | React Router, TanStack Query             |
| Articles         | React Markdown, remark, unified          |
| Interactions     | COBE globe, Framer Motion, Lucide icons  |
| Backend          | Node.js, Express, MongoDB / Mongoose     |
| Media uploads    | Cloudinary                               |
| Testing          | Vitest, React Testing Library            |
| Hosting          | Vercel                                   |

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

Configure your own values in `backend/.env`:

| Variable                | Purpose                                                       |
| ----------------------- | ------------------------------------------------------------- |
| `PORT`                  | Set to `5001` to match the frontend development configuration |
| `MONGO_URI`             | MongoDB connection string                                     |
| `ADMIN_PASSWORD`        | Admin login password                                          |
| `JWT_SECRET`            | Authentication signing secret                                 |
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

Tests cover pipeline interactions, search and category filters, pagination, learning paths, Markdown section anchors, code copying, and clipboard failure recovery.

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

| Route            | Page                                                           |
| ---------------- | -------------------------------------------------------------- |
| `/`              | Homepage, learning paths, and recent entries                   |
| `/blog`          | Searchable journal with `q`, `category`, and `page` parameters |
| `/blog/:slug`    | Article and reading tools                                      |
| `/categories`    | Topic browser                                                  |
| `/about`         | Author profile and journey                                     |
| `/documentation` | Project background                                             |
| `/admin`         | Content administration                                         |

## Deployment

The Vercel configuration routes `/api/*` requests to the Express entry point and other routes to the frontend. Configure the backend environment variables in Vercel. Production uses same-origin `/api` requests unless `VITE_API_URL` points to a separate API.

### Database readiness

`GET /api/health` returns `200` with `database: "connected"` when MongoDB is reachable. Missing configuration or a failed connection returns `503` with a safe error code. Database-backed routes wait for a shared connection rather than buffering queries before MongoDB is ready.

If content does not load, confirm that the production `MONGO_URI` references your current Atlas cluster and intended database, that the cluster is running, and that its DNS records resolve. Update the value in Vercel and redeploy after changing environment variables. Production reads the deployment environment; local development loads `backend/.env`.

The globe and pipeline are browser illustrations. The pipeline demo does not execute commands or deploy infrastructure.

---

<div align="center">

Made by [Vaidik Gampawar](https://github.com/Vaidik-Gampawar) · Learning in public, one commit at a time.

</div>
