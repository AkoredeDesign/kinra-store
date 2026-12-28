# Placeholders

What is not final yet.

| What | Where | Replaced in |
| --- | --- | --- |
| Activity photos (`activities/run`, `studio`, `train`) and detail photos (`details/waistband`, `seam`, `rib-knit`): plain panels on the home page | `image-source/` | when the photos arrive |
| Links to pages that do not exist yet, not prefetched | `src/lib/navigation.ts` | Phase 5 |
| Sample reviews, availability and size guide measurements | `src/data/` | stay sample data |
| Checkout button in the bag drawer, disabled | `src/components/bag/bag-drawer.tsx` | Phase 4 |
| `/cart` always says the bag is empty; nothing links to it | `src/app/(plain)/cart/page.tsx` | Phase 4 |
| Empty favourites page | `src/app/(plain)/favourites/page.tsx` | Phase 4 |
| Search overlay that does not search | `src/components/shell/search-overlay.tsx` | Phase 4 |
| Default Next.js 404 page | none yet | Phase 5 |
| Favicon and share card (none) | `src/app/` | Phase 7 |

A missing photo shows a plain panel at the exact ratio in `docs/image-spec.md`. `npm run images:prepare` lists what is missing.
