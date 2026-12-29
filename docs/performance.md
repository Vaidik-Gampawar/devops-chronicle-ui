# Cleanup and production bundle measurements

The cleanup removes unused template components, packages, styles, assets, and a stale Bun lockfile. npm remains the package manager, with separate lockfiles for the root application and standalone backend.

Uncompressed production assets measured locally with `npm run build`:

| Metric                         | Before cleanup | After cleanup |  Reduction |
| ------------------------------ | -------------: | ------------: | ---------: |
| All JavaScript chunks combined |     1,442.6 KB |      649.0 KB |        55% |
| Application entry chunk        |       411.5 KB |      237.1 KB |        42% |
| Main stylesheet                |       147.6 KB |      100.9 KB |        32% |
| Category editor chunk          |       759.3 KB |        8.2 KB |        99% |
| Direct runtime dependencies    |             66 |            29 | 37 removed |

The entry chunk compresses to approximately 75.6 KB with gzip, down from 133.8 KB. Route and shared chunks load separately, so the entry size alone does not represent every byte needed to display a page. The category editor also uses a shared 4.1 KB icon registry and shared application modules. Figures describe generated assets; actual transfer sizes depend on compression and cache state.

## What changed

- Import tracing removed unused source files and their dependencies, including the unused chart, carousel, form, animation, sidebar, and secondary toast systems.
- Public pages load on demand, including the homepage. Article and admin visits no longer load homepage-only globe and learning-path code upfront.
- Topic cards and the category editor share an explicit icon registry in `src/lib/category-icons.ts`. All currently stored category icons and the editor's suggested icons are included. Unknown names use the same Folder fallback as public cards.
- Unused custom selectors and obsolete Tailwind theme extensions were removed. Modals use the shared theme tokens.
- Globe rendering pauses through the renderer's public API while offscreen or in a hidden tab. Canvas resolution follows the device pixel ratio, capped at 2.
- Admin form types, hook dependencies, and unused imports were cleaned up. TypeScript checks now reject unused local variables and parameters.

## Validation

Run:

```sh
npm ci
npm test
npm --prefix backend test
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npm run build
```

The suite contains 30 frontend tests and 22 backend tests. The unused placeholder test was replaced with a functional check of globe pause/resume behavior. Browser checks cover the loader, themes, homepage appearance, journal filtering, search dialog, article navigation, and mobile overflow.

## Responsive covers and paged API

The next pass generated 16 existing public images as static WebP variants. Their originals total approximately 17.8 MB; the smallest variants total 528 KB and the largest variants total 1.89 MB. This is a library comparison, not a claim that every page downloads the entire library. The browser selects an appropriate source using `srcset` and `sizes`; offscreen covers are lazy-loaded. Content-addressed media gets a one-year immutable cache header. No Cloudinary transformations are requested.

Journal navigation now requests nine summaries at a time; the homepage requests four recent summaries and one project. The detail route still fetches the full article. Search waits 250 ms after typing, and obsolete query fetches are canceled through their abort signal. The legacy unpaged API remains compatible.

The added recovery UI and image manifest increase the entry chunk to about 241.5 KB (76.9 KB gzip). This intentionally adds failure recovery while keeping the previous route splitting. Automated PR checks validate lint, both TypeScript projects, all tests, and the production build. Compatible dependency patches were applied; `npm audit` still reports advisories requiring separate major-version migrations, so these checks do not imply an advisory-free dependency tree.

## Swiss visual refinement

The Minimalism + Swiss Style pass adds an explicit visual layer in `src/styles/swiss.css`, using the requested density 3, motion 3 and variance 4. Existing route/component logic and the approved logo are preserved. System sans-serif and monospace stacks replace the previous Google Fonts import and preconnects.

The combined production CSS is approximately 123.2 KB (23.6 KB gzip); application JavaScript and its dependencies are unchanged. This adds around 3.7 KB gzip of visual rules over the previous theme, while eliminating the external typography stylesheet/font requests. No animation library or hosted service was added.

Browser validation compared all 26 homepage headings and 29 main-content link labels/destinations against production before the change; they matched. Additional checks covered both themes, 320/390/768/1024px bounds, mobile navigation, journal search, pagination, save-for-later with state restored, learning tabs, pipeline execution, search dialog, intro and admin login. Key normal-text color pairs exceed 4.5:1 contrast. Existing tests remain 30 frontend and 22 backend.
