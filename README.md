# DevOps Chronicle

A personal DevOps field journal built with React, TypeScript, Vite, and Tailwind CSS. The public site uses a light neo-brutalist aesthetic inspired by the portfolio reference with a draggable globe, an interactive pipeline, searchable journal, topic navigation, and Markdown article pages.

## Local development

```sh
npm ci
npm run dev
```

Vite serves the site at `http://localhost:8080`. The checked-in development configuration points to `http://localhost:5001` for the existing Express API. Run the backend separately with its existing configuration, or override `VITE_API_URL` in `.env.development.local` to use another backend. Production uses same-origin `/api` requests unless `VITE_API_URL` is configured.

The UI preserves the existing `/api/posts`, `/api/categories`, and `/api/about` contracts. Actual entries and author details come from the backend; the journal displays a retry state if that service is unavailable. No example posts are substituted for your writing. The pipeline is a browser-only illustration and does not execute infrastructure commands.

## Checks

```sh
npm run build
npx tsc --noEmit -p tsconfig.app.json
npm test
```

Interaction tests cover pipeline execution, stage selection, combined journal filters, pagination, learning-path filters, Markdown outline anchors, code copying, and clipboard failure recovery. Public routes load independently, keeping the admin interface out of the homepage bundle.

## Routes

- `/` — Home, featured entry, latest journal entries, and topics
- `/blog` — Searchable journal, with `q`, `category`, and `page` URL parameters
- `/blog/:slug` — Markdown article and sharing controls
- `/categories` — Browse topics
- `/about` — Author profile, skills, and journey
- `/documentation` — Project background
- `/admin` — Existing administration interface

## Design

The visual system uses Syne and Space Mono, a dotted background, thick borders, forest green, lime, and muted purple accents, and hard offset shadows. Shared styles and responsive breakpoints live in `src/index.css`. Brand colors and compatibility tokens are in `tailwind.config.ts`. Data types and cached public queries live in `src/lib/chronicle.ts`. Articles include an automatic section index, reading progress, and code-copy controls. The homepage offers three guided topic paths. The interface includes keyboard search (`⌘K` / `Ctrl+K`), visible focus indicators, reduced-motion support, mobile navigation, and loading, empty, and error states.
