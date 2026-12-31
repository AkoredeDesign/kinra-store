# Kinra: working agreement

Kinra is a concept store for women's activewear by Ecom Elevate: a custom Next.js front end, no real orders, noindex. The source of truth is `docs/kinra-brief.md`; image slots and ratios are in `docs/image-spec.md`. See also `DESIGN.md`, `MOTION.md`, `BUILD-PLAN.md`, `PLACEHOLDERS.md`.

## Working rules

- One branch per phase (phase-N/name). Never merge until the owner says "merge". Fast-forward merges only, no force-push, record the ROLLBACK commit (the main head before the merge), run verify:prod afterwards.
- Lean checks: always lint, typecheck, check:tokens, build. Then test:smoke and test:area -- <area> for the area touched. test:full only once, right before a merge, with one worker. shots: at most 6 per phase.
- Quality gates on every page you touch: axe 0 violations; no horizontal overflow at 320, 390, 768, 1440; layout shift 0 at 320 and 390 and under 0.001 at 1440; the LCP element is the hero image where there is one.
- Report format: short, decisions first, then results, then honest notes about anything that looks off or was not verified. Say what you did not run.
- No new dependencies without a reason. No secrets in the repo. Stop every server, browser and test process you start and confirm none is left. Keep the machine awake during long runs.
- Brand voice: calm, confident, factual; no superlatives, no hype, no invented claims (no sales numbers, rankings, awards, partner logos, performance, medical or sustainability claims); product copy describes only what the photos show. Sample reviews are labelled "Sample reviews, concept store". Product imagery and models are AI-generated concept imagery and the site says so (About and FAQ).
- A timed failsafe may only undo hidden states, never change layout (a rule learned on Halden: a failsafe that switched layout caused a 0.8 layout shift).

## Stack

- Next.js 16 (App Router, `src/`, alias `@/`, Cache Components), React 19, TypeScript strict. Check Next's own documentation for this version before using an API from memory.
- CSS Modules only. Components use semantic tokens from `src/styles/tokens.css`, never `--palette-*` or raw colours.
- Fonts are chosen in one place: `src/app/fonts.ts`, used only through `--font-display`, `--font-wordmark` and `--font-body`. The display font is reached only through `display-1` to `display-3` in `src/styles/typography.css` (44px and above; `check:tokens` enforces it). Fonts must be size-matched to their fallback, and `font-display` must not cause layout shift.
- Pages sit in `src/app/(hero)` (dark first panel marked `data-hero-panel`, glass header) or `src/app/(plain)` (white, solid header). Overlays use `src/components/ui/overlay.tsx`. GSAP is imported only through `src/lib/scroll-scene.ts`.
- Headings are left-aligned by default. Centred text only where `measure:cls` shows 0 at 320, 390 and 1440, because centred text shifts when the web font arrives.
- The site address lives only in `src/lib/site-url.ts`; the concept notice only in `src/lib/site.ts`.
- Noindex two ways: root metadata and the `X-Robots-Tag` header (`next.config.ts`). `src/app/robots.ts` allows crawling on purpose: a crawler that obeys Disallow never sees the noindex.
- `src/proxy.ts` gives unknown `/collections/<slug>` addresses a real 404, which Cache Components pages cannot. It must never rewrite real files under `/products`, `/collections`, `/materials` or `/activities` to a 404 (a bug on Halden).

## Commands

Tests, shots and measurements use the existing production build and the installed Google Chrome: run `npm run build` first. Each starts and stops its own server.

| Command | What it does |
| --- | --- |
| `npm run dev`, `build`, `lint`, `typecheck` | As named. |
| `npm run check:tokens` | Raw colours outside `tokens.css`, the display font outside `typography.css`, motion token drift, contrast pairs at AA. |
| `npm run images:prepare` | `image-source/` to AVIF and WebP in `public/` and `src/generated/images.json`; lists missing and misnamed photos. |
| `npm run test:smoke` | Tests tagged `@smoke`. |
| `npm run test:area -- <name>` | `tests/e2e/<name>.spec.ts`. |
| `npm run test:full` | Every test, one worker. |
| `npm run shots -- <name> [--step=<suffix>]` | The set `<name>` in `scripts/shots.config.mjs` (max 6) into `docs/screenshots/<name>/`; the step is added to the file names. |
| `npm run sweep [-- --only=<text>]` | Every route at 320, 390, 768 and 1440: status, overflow, console, requests, photos, alt, layout shift, axe, metadata; then JavaScript per route and cold transfer. |
| `npm run brand:icons`, `brand:card` | The favicon, app icons and manifest from the tokens; the default share card from `/dev/share-card`. |
| `npm run shots:portfolio` | The pictures in `docs/readme/` and `docs/portfolio/`. |
| `npm run measure:cls -- [path ...] [--runs=N] [--sizes=320x640,...] [--dev] [--filled]` | Layout shift on Slow 4G; prints what shifted. `--filled` starts with sample pieces in the bag and the favourites. `--dev` for development-only pages. |
| `npm run verify:prod -- [path ...]` | Checks the deployed site; `BASE_URL` overrides the address. |
