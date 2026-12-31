# Kinra

A women's activewear concept store with a custom Next.js storefront.

**Live:** https://kinra.ecomelevatehq.com

> **Concept store by [Ecom Elevate](https://ecomelevatehq.com). No real orders.** Nothing is for sale: the products, prices and policies are illustrative, the reviews are samples and are labelled so, and the checkout takes no payment and sends nothing. All photography was generated with AI. The people shown are not real, and the garments are design concepts.

![The home page on a desktop screen](docs/readme/home-desktop.webp)

| Collection with filters | Product page |
| --- | --- |
| ![A collection page filtered by activity and colour](docs/readme/collection-filters.webp) | ![A product page with its photo gallery](docs/readme/product.webp) |
| **Bag drawer** | **Demo checkout** |
| ![The bag drawer over a product page](docs/readme/bag-drawer.webp) | ![The demo checkout with its concept notice](docs/readme/checkout.webp) |

<img src="docs/readme/home-phone.webp" alt="The home page on a phone" width="260">

## Features

- **Collections** with filters for activity, colour and size. The filters are kept in the address, so a filtered page can be shared.
- **Product pages** for 12 pieces in two colours each, with a gallery that works by thumbnail, swipe and arrow keys, a size guide and sold-out sizes.
- **A working bag**: a drawer and a page, quick-add from the cards, quantities and shipping sums, kept in the browser.
- **Favourites**, kept in the browser.
- **Search** with suggestions while typing and a page of results.
- **A demo checkout** with validation and no payment fields. Nothing is sent or saved.
- **Content pages**: about, size guide, care, shipping and returns, FAQ, contact, privacy and terms.

## Stack

- Next.js 16 (App Router with Cache Components) and React 19
- TypeScript, strict
- CSS Modules and design tokens
- GSAP with ScrollTrigger for the scroll scenes, Lenis for wheel scrolling
- Playwright and axe for the tests

## Architecture

- **Tokens.** `src/styles/tokens.css` is the only style sheet with raw colours, and components use the semantic names. `npm run check:tokens` fails on a raw colour elsewhere, on the display font below 44 px, and on a listed text and background pair under WCAG AA.
- **Motion tokens.** Durations and the one easing have the same names in CSS and in `src/lib/motion.ts`, and the check fails when they differ. With reduced motion switched on in the system, entrances, parallax and the moving band are off. See [MOTION.md](MOTION.md).
- **Images.** `npm run images:prepare` crops the source photos and writes AVIF and WebP in several widths, with a manifest of sizes and average colours. The hero is WebP only and preloaded. Every photo has its space reserved before it loads.
- **No layout shift.** Fonts have fallbacks matched in size, and anything known only to the browser (bag, favourites, order) gets its room in advance. `npm run measure:cls` measures it on a slow connection and names what moved.
- **Pinned stories with `position: sticky`.** The browser holds the panel in place and script only changes what it shows, so nothing is pinned by script.
- **Real 404s.** Cache Components pages have answered 200 before they can know better, so `src/proxy.ts` turns unknown products and collections away first.

More in [DESIGN.md](DESIGN.md), and the decisions along the way in [BUILD-PLAN.md](BUILD-PLAN.md).

## Quality

Measured on 31 December 2026 on the production build, in Chrome on one Windows laptop.

| Check | Result |
| --- | --- |
| Playwright tests | 177 in 10 files |
| `npm run sweep` | 48 page states at 320, 390, 768 and 1440 px: no horizontal overflow, no failed requests, no broken photos, no missing alt texts, no console errors |
| axe | 0 violations on those pages at 390 and 1440 px |
| Layout shift, home page, simulated slow 4G | 0 at 320 and 390 px, under 0.001 at 1440 px |
| JavaScript in the first load, gzipped | 195 KB on the home page, 148 to 155 KB on the others |
| Cold load at 390 px, not scrolled, local server | 434 KB for the home page, 462 KB for a product page |

The sweep runs with reduced motion; the layout shift runs and the motion tests have motion on. It leaves out one kind of console warning: Next.js preloads the style sheets of linked pages, and Chrome notes that they are not used yet.

Not tested: Safari, Firefox, real phones and screen readers.

## Run it

Needs Node 22.18 or newer. The tests also need Google Chrome.

```
npm install
npm run dev
```

```
npm run build
npm start
```

| Command | What it does |
| --- | --- |
| `npm run lint`, `npm run typecheck`, `npm run check:tokens` | Static checks |
| `npm run test:smoke` | The short test run, on an existing build |
| `npm run test:full` | Every test |
| `npm run sweep` | Every route at four widths |
| `npm run measure:cls` | Layout shift on a slow connection |

The prepared photos in `public/` and `src/generated/images.json` are in the repository. The source photos (`image-source/`) are not, and are not needed to build.

## Licences and credits

- Fonts: Bodoni Moda, Jost and DM Sans, under the SIL Open Font License 1.1
- GSAP and ScrollTrigger, under [GreenSock's standard licence](https://gsap.com/standard-license)
- Lenis, Next.js and React, under the MIT License

The full notices are in [public/third-party-licenses.txt](public/third-party-licenses.txt).

Concept store by [Ecom Elevate](https://ecomelevatehq.com).
