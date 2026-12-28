# Placeholders

What is not final yet.

| What | Where | Replaced in |
| --- | --- | --- |
| Home page (dark panel and headline only) | `src/app/(hero)/page.tsx` | Phase 3 |
| Links to pages that do not exist yet, not prefetched | `src/lib/navigation.ts` | Phase 5 |
| Product cards link to `/products/<slug>`, a 404, not prefetched | `src/components/product/product-card.tsx` | Phase 2b |
| Sample reviews and availability (reviews not shown yet) | `src/data/` | stay sample data |
| Bag count, always 0; empty bag drawer and `/cart` | `src/components/bag/` | Phase 4 |
| Empty favourites page | `src/app/(plain)/favourites/page.tsx` | Phase 4 |
| Search overlay that does not search | `src/components/shell/search-overlay.tsx` | Phase 4 |
| Default Next.js 404 page | none yet | Phase 5 |
| Favicon and share card (none) | `src/app/` | Phase 7 |

A missing photo shows a plain panel at the exact ratio in `docs/image-spec.md`. `npm run images:prepare` lists what is missing.
