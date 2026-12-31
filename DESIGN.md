# Kinra: design

Monochrome luxury: black, white, soft white and one accent, champagne. Colour comes from the photography and the garments. Big type, plenty of air, fine lines.

All values live in `src/styles/tokens.css`. Components use semantic tokens only; `npm run check:tokens` enforces it.

## Palette

| Token | Value | Semantic use |
| --- | --- | --- |
| black | #0A0A0A | `text`, `bg-inverse`, `on-accent`, `focus` |
| ink-800 | #1A1A1A | `surface-inverse` |
| ink-600 | #4A4A4A | no semantic use yet |
| ink-500 | #6B6B6B | `text-muted` |
| white | #FFFFFF | `bg`, `text-inverse` |
| soft-white | #F6F4F0 | `bg-alt` |
| line | #E5E2DD | `border` |
| line-dark | #2A2A2A | `border-inverse` |
| champagne | #D9C3A5 | `accent`, `focus-inverse` |
| muted-inverse | #A8A29A | `text-muted-inverse` |

Garment dots use `--color-swatch-*` and missing photos `--color-placeholder`; neither is for anything else.

Semantic tokens are written `--color-<name>`.

## Colour rules

- Champagne is never text on white or soft white. Use it for fills, lines, icons, and large text on black only.
- Text on a champagne fill is black (`--color-on-accent`).
- Light sections, with a bright hero, one black section (the detail story) and a black footer. No dark mode and no toggle.
- On dark sections the focus ring uses `--color-focus-inverse`.
- `border` and `border-inverse` are decorative hairlines. They are too faint to be the only sign of a control's edge: inputs use `control` and `control-inverse`.
- `scrim` goes behind the bag drawer and the search overlay.
- Black sections carry `data-surface="dark"`, which turns the focus ring champagne.
- Every pair listed in `scripts/check-tokens.mjs` meets WCAG AA (4.5:1). Add a pair there before using a new combination.

## Glass

- Only over photographs. Everywhere else, buttons are `light`, `dark` or `solid`.
- Dark glass: the scrim `--color-glass-scrim` behind the text, with `--glass-blur` and `--color-glass-border`. The scrim alone keeps white text at AA over a pure white photo, so text stays readable without blur support.
- Light glass, only over the bright hero: `--color-glass-light-scrim` and `--color-glass-light-border`, with `--color-text`. The scrim alone keeps black text at AA over a pure black photo.
- Glass buttons: a 12% white fill (`--color-glass-fill`) with a 40% white border, only over `--color-glass-scrim-strong`: the fill lightens the scrim, and the stronger one keeps white text at AA over a pure white photo.
- Text on dark glass is `--color-text-inverse`. Muted or champagne text on glass is not covered by the check.

## Shape and space

- Radius: `--radius-panel` 20 to 32 px for large panels, `--radius-card` 20 px, `--radius-pill` for buttons and chips.
- Spacing on a 4 px base (`--space-1` to `--space-11`), `--page-gutter` at the page edges, content up to `--container-width`.
- Tap targets at least `--tap-target` (44 px).

## Type

| Role | Font | Classes |
| --- | --- | --- |
| Display | Bodoni Moda 400, optical size 96 | `display-1` 48 to 104 px, `display-2` 44 to 80 px, `display-3` 44 to 56 px |
| Wordmark | Jost 300 | `wordmark-nav` (0.3em tracking), `wordmark-giant` (0.12em, fills its container) |
| Body | DM Sans 400, 500 | `title-1`, `title-2`, `body-lg`, `body`, `body-sm`, `label` |

- Fonts are defined in `src/app/fonts.ts`, the classes in `src/styles/typography.css`.
- Bodoni Moda only at 44 px and above: its hairlines vanish below that. Card titles, product names, prices, labels and all controls are DM Sans. `check:tokens` fails if `var(--font-display)` appears outside `typography.css`.
- "beautifully." in `display-1` fits the left 45% of the hero panel at 1440 and the whole panel at 320 (tested).
- Headings are left-aligned by default. Centred text only where `measure:cls` shows 0 at 320, 390 and 1440, because centred text shifts when the web font arrives.
- Every font is `font-display: swap` over a size-matched fallback. Bodoni Moda's is Georgia, set by hand: `size-adjust` 101.85%, ascent 110.46%, descent 39.27%, line gap 0. It makes "Move beautifully." equally wide in both. Jost and DM Sans use `adjustFontFallback`. Phones without Georgia (Android) show their own serif until Bodoni arrives.

## Shell

- **Header**: a fixed pill, at most 1100 px wide, inside the hero panel. `SiteShell tone="glass-light"` (home) and `tone="dark"` start as glass and turn solid soft white once the element marked `data-hero-panel` has scrolled past; `tone="light"` is always solid. Below 900 px the links move into a full-screen black menu.
- **Overlays** (menu, search, bag): a modal `<dialog>` (`src/components/ui/overlay.tsx`). Esc, the close button or the scrim closes it, focus returns to the button that opened it, and scrolling is locked while the scrollbar keeps its room.
- **Bag drawer**: from the right, 440 px, full width on phones. The title and the summary stay, the lines scroll between them.
- **Bag line** (`src/components/bag/bag-line.tsx`): photo 4:5, name and line price, "Colour / Size", stepper and "Remove". The same in the drawer (photo 88 px) and on /cart (96 px, 136 from 640 px).
- **Bag page**: the lines at the left and the summary at the right from 1024 px, on `bg-alt` with a 20 px radius, sticky; below the lines on smaller screens. Then "You may also like", four pieces that were not in the bag when the page opened.
- **Heart** (`src/components/favourites/favourite-button.tsx`): on a photo, the same 44 px glass circle as quick-add, 12 px from the top right corner, no shadow, no blur, nothing behind it. Beside "Add to bag", a round outline as high as the button (52 px). Filled when saved. It is a sibling of the card's link, never inside it.
- **Count badges** on the header's heart and bag: champagne, laid over the icon, so they take no room.
- **Search overlay**: from the top edge. Without a search, chips for the four activities and collections; while typing, up to five results (56 px photo, name, collection, price) and "See all N results".
- **Search page**: "Results for" and the searched words on a line of their own, cut with an ellipsis when too long, so the heading always has two lines.
- **Checkout**: the concept notice in a bordered box first. Form at the left, summary at the right from 1024 px; below that the summary comes first, folded, with the total on its bar. Fields 52 px high, 12 px radius, `control` border. An invalid field has a 2 px black border and its error below it: no red, and never by the border alone.
- **Waiting for the browser**: the bag, favourites and checkout are known only in the browser. Until they are read the page keeps empty room (70svh), never "empty", so nothing false is shown and the footer does not move.
- **Sheets**: from the bottom edge, `.sheet` in `src/components/ui/overlay.module.css` (filters, quick-add, the size guide on phones).
- **Product page**: the gallery on the left and the info column on the right from 768 px, both sticky; stacked below. Below 768 px a bar with "Add to bag" shows while the main button and the footer are off screen and the photos have left the lower two thirds of the screen, so it never covers the thumbnails.
- **Product gallery** (`src/components/product/gallery-stage.tsx`): one stage, 28 px radius, with the whole 2:3 photo. From 768 px it is as tall as the screen less 120 px, and its width follows. The views are thumbnails (64 px, 2:3, 14 px radius) on a soft scrim at the bottom; the chosen one has a 2 px white border and is 10% larger. One thin segment per view across the top, the active one filled. Swipe, thumbnails and the arrow keys all move it. A new colour starts at its first view.
- **Quick-add**: a sibling of the card's link, never inside it. A round 44 px glass button with a bag, 12 px from the bottom right of the photo, no shadow. Its own fill is `--color-glass-scrim`, which keeps the icon readable over any photo, so there is no scrim behind it, and no blur: one on every card slows scrolling. With a mouse the sizes open above it; on touch, in a sheet.
- **The Edit** (home, after the hero; never "best sellers", which is a sales claim): "The Edit" in `display-2` and a "Shop all" button, one line of text with the round previous (grey) and next (champagne) buttons, then six cards. The card at the left edge is at full size, the next at 86%, the rest at 72%, bottoms aligned: four fill the row from 1200 px, three from 1024 px, two from 600 px; on phones one and part of the next, by swipe. Each is a 4:5 photo, 28 px radius, with a dark glass panel, 80 px high: name (up to two lines, never cut) and price on the left, the bag button on the right.
- **Band**: black, the full width of the page, between "Shop by collection" and "Shop by activity", with the normal section space above and below: the activities in white capitals, `display-3`, with "/" between them.
- **Collection banner**: `--banner-inset` (28 px, 16 on phones) from the page edges, with `--color-glass-scrim` at full strength behind the text.
- **Hero panel**: `--panel-inset` from the page edges, `--radius-hero` (28 px), one screen high and at least 560 px. Wide: the desktop photo from its top right, text in the left 45%. Phones and upright tablets: the phone photo from its top, text on the floor below her feet, chips under the panel.
- **Photo tile** (`src/components/home/photo-tile.tsx`): a photo that is a link, name in `display-3` over a dark scrim that is at full strength behind all of the text.
- **Detail story**: from 1024 px a sticky stage in a track of three screens; below that, and under reduced motion, photos with captions.
- **Content pages** (`src/components/content/ContentPage.tsx`): on white, left-aligned. A small muted label, the h1 in `display-2`, the intro in `body-lg`, then one column of at most 68 characters' width (`--measure`, in rem: `ch` changes when the web font arrives, which moved the photos). Section headings (h2) are DM Sans, `title-1`. At the end a hairline and "Related", a row of light buttons to the other help or legal pages. Only About has two columns, from 1024 px: text at the left, two photos (28 px radius) at the right; on smaller screens photo, text, photo. Copy: `src/data/content.ts`.
- **Note box** (`Note`, same file): what a visitor must know about the concept store, on `bg-alt` with a 28 px radius and no border.
- **Accordion** (`src/components/ui/accordion.tsx`): native `details`, rows at least 56 px high between hairlines. The product page and the FAQ.
- **Contact form**: the fields, errors and summary of the checkout. The answer appears below the button.
- **Footer**: the end of the page, with nothing below it. Black with rounded top corners: newsletter (nothing sent or stored), three link columns, concept notice, Ecom Elevate links, giant wordmark.

## Button

`src/components/ui/Button.tsx`, for every link or button that looks like a button: a pill with a thin border, a small label in capitals, and a round icon at the right.

| Variant | Where | Look |
| --- | --- | --- |
| `light` (default) | White and cream | Ink border and label, ink circle, soft-white arrow |
| `dark` | Black | White border, label and circle, ink arrow |
| `glass` | Only over a photo with `--color-glass-scrim-strong` | 12% white fill, no blur (it would not show over that scrim), 40% white border, white label and circle, ink arrow |
| `solid` | The main action | Ink pill, white label and circle, ink icon |

- Label: DM Sans 500, 13 px, 0.08em tracking. 52 px high, 8 px around the circle, 24 px before the label; the circle is 36 px. Below 380 px: 48 px high with a 30 px circle, so that two fit side by side.
- `icon="bag"` for Add to bag. `href` makes it a link. `disabled` uses `aria-disabled`, at 40% opacity.
- Hover, over 450 ms: the arrow leaves to the top right as another enters from the bottom left, the circle grows to 1.06, the border darkens. No slide under reduced motion.
- `ButtonFace` is the look alone, for inside a tile that is itself a link.
- Not buttons: size and colour chips, filter chips with the popover and "Filters" triggers, activity chips, quantity steppers, search chips, hearts, header and close icons, carousel arrows, and text links ("Size guide", "Remove", "Clear all").

## Icons and share card

- The icon is a geometric K in champagne on a black square with a soft corner, drawn on whole pixels at 16 px (`scripts/brand-icons.mjs`). It is not the wordmark: Jost 300 vanishes at that size.
- The icon files, the manifest and `src/generated/brand.json` cannot use CSS variables, so they hold hex values. `check:tokens` accepts only token colours in them.
- The default share card (`src/app/dev/share-card`, 1200 x 630) is the desktop hero with the wordmark, the tagline and the concept notice on the bare wall. Collections, products, About, Care, Size guide, Privacy and Terms have a photo of their own instead.
