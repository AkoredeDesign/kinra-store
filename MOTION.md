# Kinra: motion

Steady and smooth. Every movement is long enough to be seen, and starts gently.

## Tokens

The same names and values in `src/styles/tokens.css` (CSS) and `src/lib/motion.ts` (script). `npm run check:tokens` fails if they differ. No other timing numbers in components.

| Token | Value | Use |
| --- | --- | --- |
| `--motion-duration-ui` | 450 ms | Buttons, chips, the hovers of controls |
| `--motion-duration-panel` | 600 ms | Drawer, sheets, dialogs, menu, accordions |
| `--motion-duration-step` | 800 ms | The cards of The Edit changing size |
| `--motion-duration-slide` | 900 ms | One card along in The Edit, the gallery's crossfade, the second photo of a card |
| `--motion-duration-story` | 900 ms | The detail story's crossfade |
| `--motion-duration-reveal` | 1000 ms | Reveals |
| `--motion-duration-zoom` | 1000 ms | A photo growing under the pointer |
| `--motion-duration-heading` | 1100 ms | Each line of a heading |
| `--motion-duration-image` | 1300 ms | Photos settling as they enter |
| `--motion-duration-hero` | 1600 ms | The hero photo and the collection banner settling |
| `--motion-duration-band` | 40000 ms | The band on the home page, one copy of its words along, at an even speed |
| `--motion-stagger` | 100 ms | Between siblings and lines |
| `--motion-entrance-failsafe` | 3000 ms | Not a movement: whatever still waits to enter by then is shown |
| `--motion-ease` | cubic-bezier(0.33, 0, 0.2, 1) | Everything |

In `motionLimits` (script only): parallax 8% of the frame's height, scroll band scrub 1 s, Lenis lerp 0.14, 60 ms before the first screen enters, 3 px per ms as the speed from which entrances are skipped, "Added" for 1.5 s.

## Rules

1. Decoration takes 1000 to 1600 ms, panels 600 ms, controls 450 ms. One easing for all.
2. Animate transform, scale and opacity only, never a mask, a filter, a shadow or a blur. Exceptions: accordion height (also a line leaving the bag), the width of the glass panel in The Edit (its text never moves) and SVG stroke draw.
3. Every reveal plays once: on the first screen 60 ms after the fonts are ready, further down when the top of the element passes 88% of the screen. What is reached while the page flies past (over 3 px per ms) is shown at once, without an entrance.
4. The LCP photo is never faded: the hero, the collection banner, the first photo of the product gallery. It may settle from a slightly larger scale.
5. Nothing loops, with one exception by the owner's decision (Phase 3d): the band on the home page slides by itself, slowly, in CSS. It has no pause button; it stops under the pointer and does not move under reduced motion. No other endless animation, no autoplay.
6. A timed failsafe may only undo hidden states (opacity, transform), never change layout. After 3 s here. On Halden, one that switched layout on a slow network caused a 0.8 layout shift.
7. Reduced motion: everything is shown, with no movement.
8. No JavaScript: all content is visible. CSS hides starting states only under `(scripting: enabled)`.
9. Parallax and smooth scrolling only with a mouse or trackpad; parallax only on the hero, and only from 1024 px.
10. GSAP ScrollTrigger for scroll scenes. Pinned stories use CSS sticky, not GSAP pin.
11. Headings are split into lines only after the fonts have loaded, and only while they move, so no line break moves.
12. Reserve space for everything that moves, so layout shift stays at 0.

## Helpers

In `src/components/motion`, shown on `/dev/motion` (development only).

| Helper | What it does | Made with |
| --- | --- | --- |
| `Reveal` | Fades its content in and lifts it 48 px, once. `index` staggers siblings; `group` lets the children enter in turn. The photo inside anything marked `data-reveal-image` also settles from 1.12. | CSS |
| `SplitHeading` | Raises a heading line by line from behind a mask, once, then goes back to plain text. | CSS |
| `EarlyEntrance` | A few inline lines at the end of the hero's text: they start its entrance when the fonts are ready, without waiting for the page's scripts. The headline (`src/components/home/hero-heading.tsx`) is therefore split into words in the server's HTML. | CSS |
| `ScrollBand` | A black band with a row of large words that slides from right to left while the page scrolls. The words wrap instead under reduced motion or without JavaScript. No page uses it since Phase 3d. | GSAP |
| `Parallax` | For the hero only: the photo starts uncropped where it is and falls behind. | GSAP |
| `SmoothScroll` | Smooths the wheel. | Lenis |

- **States**: `data-reveal` is `wait` in the server's HTML, so nothing flashes; `hidden` once the script has taken over; `shown` while it plays; `done` after, with no styles left. In `wait` the failsafe is a CSS animation, so it works even if no script arrives. In `hidden` it is a timer for a browser that never reports on the element (`src/lib/in-view.ts`).
- **The band** (`src/components/home/band.tsx`): two copies of the words, each at least as wide as the screen, both sliding one copy to the left. Decoration, so all of it is `aria-hidden`: the hero's chips say the same words. Under reduced motion the words stand once, centred.
- **The Edit**: every place in the row is as large as the active card, so its height and scroll positions never change. The cards step down inside their places with transforms (100%, 86%, 72%). The buttons move the row with a script tween (`src/lib/tween.ts`) and switch snapping off while it runs.
- **Product gallery**: a native row that snaps. A thumbnail jumps along it, and the old photo is held on top and fades away, so the stage is never empty.
- **Detail story**: `scrollProgress` in `src/lib/scroll-scene.ts` says which photo is active; CSS sticky holds the stage and CSS transitions fade each photo in over the last. On phones the same stage sits below the header: 240svh for three steps, the photo cut to 4:5 around its own `focus`, one caption at a time (up 16 px), no entrance, so the frame is never empty. Upright tablets, very low screens and reduced motion get the stacked photos.
- **Heart**: grows to 1.3 and back once, over 450 ms, only when it is filled by a press.
- **A line leaving the bag** closes up and fades over 450 ms. It is out of the bag at once; only its picture stays (`src/components/bag/use-bag-lines.ts`).
- **Lenis** (`src/lib/smooth-scroll.ts`): fetched only where it runs. It moves the real scroll position, and its frame loop stops when nothing scrolls. An open overlay holds it. A key, a press or the back button ends a glide, so the keyboard, anchors and focus are never fought. Sideways swipes are left to the browser.
- GSAP only for scroll-linked movement, which CSS cannot yet do in every browser. Import it only through `src/lib/scroll-scene.ts`.
- Overlays open and close with CSS (`@starting-style`). Older browsers show them without the movement; so do accordions without `interpolate-size`.

## Scrolling on slow machines

`npm run measure:scroll` measures the frames with the CPU slowed 4 times. What it taught in Phase 3e:

- A mask that opens (`clip-path`) is painted on every frame. Photos only settle now.
- A blur (`backdrop-filter`) is worth its cost only where it shows: the glass header, the hero chips and the panels of The Edit. Not over a strong scrim, on a small button on every card, or under the solid header.
- Photos are WebP: AVIF takes about twice as long to decode at these sizes, for 1 to 2 KB less.
- On the home page no single section is slow. The entrances are: many at once, on the first way down, cost as much as all the rest. So fast scrolling skips them (`src/lib/in-view.ts`).
- Parallax on the collection tiles and detail photos cost about 7 ms a frame. Only the hero has it now.
- Tried without a gain: the parallax as a CSS scroll timeline instead of GSAP, hidden content at 0.1% opacity so that it is painted early, and heading lines as an animation instead of a transition.
- Read sizes and animations for all elements together, a frame after writing. One ScrollTrigger refresh for all scenes.

Known from Halden: GSAP ScrollTrigger 3.15.1 keeps an empty animation-frame loop and a 250 ms scroll check while it is enabled. They move nothing, so they do not break rule 5, but a "nothing loops" test must allow for them.

Tests run with motion off, except `tests/e2e/motion.spec.ts` and the few in `home.spec.ts` that say "with motion".
