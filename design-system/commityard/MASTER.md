# CommitYard visual system

## User brief

Minimalism + Swiss Style. Density 3/10 (spacious), motion 3/10 (subtle), variance 4/10 (moderate layout variety). Preserve existing content, links, routes, logo, features, database and reader/editor state. The user's brief takes precedence over generic skill recommendations.

## Visual direction

- Helvetica Neue / Helvetica / Arial for interface and editorial typography. System monospace for code, metadata and small section labels. No external font download.
- Left-aligned hierarchy, consistent gutters, a 12-column-inspired 7:5 hero, shared section spacing, and simple dividing rules.
- Keep the existing approved logo and mint identity. Dark remains the default, with the existing optional light theme and saved preference.
- Charcoal #0C1112, ivory #F2F4F2, mint #86E5B0. Light theme uses paper #F8F9F6, dark ink #17201B and forest #17603F. Secondary text must meet 4.5:1 on its surface.
- Remove the decorative background grid, floating shadows and rounded card stacks. Use 2px corners and border rules. Keep the functional globe, pipeline, tabs, search, filters, pagination and reader tools.
- Shared 16/24/32/48/64/96px rhythm. Section space 64–112px, responsive gutters 20–64px. Reading measure at most 70ch.
- Headline 46–88px; section title 32–48px; body 16–18px; metadata generally 10–12px. Strong hierarchy through size and space rather than heavy display type.
- Hover/focus feedback around 160ms; no card lift or image zoom. Respect reduced-motion. Keep user-triggered feedback and existing functional interactions.
- Touch controls at least 44px where practical, visible focus rings, preserved accessible names, no page-level horizontal overflow.

## Implementation

`src/styles/swiss.css` owns the current visual treatment and token aliases, loaded after shared component/theme compatibility styles. `public/entry-screen.css` matches it before React loads. Existing routes, article content and data logic are preserved. Shared component markup can evolve to improve hierarchy and navigation.

The initial skill search was used to explore the 3/3/4 dials. Its generic FAQ pattern, third-party font pairing, glow, and shadow suggestions were replaced by this project-specific specification to follow the user brief and existing brand.

## Validation

Check both themes, desktop/tablet/mobile widths, navigation/search, journal filters and pagination, article reader controls, learning tabs, pipeline demo, intro and admin login. Compare homepage content and link destinations with the pre-change baseline. Run existing lint, TypeScript, frontend/backend tests and build checks.

## Editorial refinements

- Journal covers share a 16:10 ratio. Grid cards fill their row; metadata aligns along the bottom. Title and summary previews are clamped visually; complete titles remain in their link text and article pages.
- The reader keeps long code inside horizontal scrollers. Contents are height-limited on desktop and compact/sticky on mobile, closing after a section is selected.
- Mobile navigation uses numbered rows, an active-page rail, and Escape-to-close behavior.
- Empty search and project states include useful next destinations; saved notes explain how to add a bookmark. Error retry remains available.
- The project lab showcases the actual CommitYard stack and local website captures without adding database records or external services.
- Entry feedback is a short 200ms opacity transition, enabled only when reduced motion is not requested.

## Learning toolkit

`src/styles/toolkit.css` extends the same semantic tokens for command cards, roadmap stages, reading preferences, article feedback, and advisory publishing checks. New pages stay lazy-loaded. Command snippets scroll within their cards; controls remain at least 44px. The Learn disclosure keeps the primary navigation compact and exposes both resources in the mobile menu and keyboard search. Reading mode keeps an always-available exit control and Escape shortcut.

## Search navigation

Topic archives reuse the journal grid, spacing, and theme tokens. Visible Home → Topics/Journal → current-page breadcrumbs match the structured data. Pagination uses anchor links for both keyboard users and crawlers. `src/styles/seo.css` styles progressive public documents and topic/breadcrumb additions; the normal interactive design is preserved.
