# Kinra: motion

Slow, steady and smooth. Every movement is long enough to be seen, and starts gently.

## Tokens

The same names and values in `src/styles/tokens.css` (CSS) and `src/lib/motion.ts` (script). `npm run check:tokens` fails if they differ. No other timing numbers in components.

| Token | Value | Use |
| --- | --- | --- |
| `--motion-duration-ui` | 450 ms | Buttons, chips, the hovers of controls |
| `--motion-duration-panel` | 600 ms | Drawer, sheets, dialogs, menu, accordions |
| `--motion-duration-step` | 800 ms | The cards of The Edit changing size |
| `--motion-duration-slide` | 900 ms | One card along in The Edit, the gallery's crossfade, the second photo of a card |
| `--motion-duration-story` | 1200 ms | The detail story's crossfade |
| `--motion-duration-reveal` | 1400 ms | Reveals |
| `--motion-duration-zoom` | 1400 ms | A photo growing under the pointer |
| `--motion-duration-heading` | 1600 ms | Each line of a heading |
| `--motion-duration-image` | 1800 ms | Photos opening from their mask |
| `--motion-duration-hero` | 2400 ms | The hero photo and the collection banner settling |
| `--motion-duration-band` | 40000 ms | The band under the hero, one copy of its words along, at an even speed |
| `--motion-stagger` | 140 ms | Between siblings and lines |
| `--motion-entrance-failsafe` | 6000 ms | Not a movement: whatever still waits to enter by then is shown |
| `--motion-ease` | cubic-bezier(0.33, 0, 0.2, 1) | Everything |

In `motionLimits` (script only): parallax 8% of the frame's height, scroll band scrub 1 s, Lenis lerp 0.08, 150 ms before the first screen enters, "Added" for 1.5 s.

## Rules

1. Decoration takes 1400 to 2400 ms, panels 600 ms, controls 450 ms. One easing for all.
2. Animate transform, scale, opacity and clip-path only. Exceptions: accordion height, the width of the glass panel in The Edit (its text never moves) and SVG stroke draw.
3. Every reveal plays once: on the first screen 150 ms after the fonts are ready, further down when the top of the element passes 88% of the screen.
4. The LCP photo is never faded or masked: the hero, the collection banner, the first photo of the product gallery. It may settle from a slightly larger scale.
5. Nothing loops, with one exception by the owner's decision (Phase 3d): the band under the hero slides by itself, slowly, in CSS. It has no pause button; it stops under the pointer and does not move under reduced motion. No other endless animation, no autoplay.
6. A timed failsafe may only undo hidden states (opacity, transform, mask), never change layout. On Halden, one that switched layout on a slow network caused a 0.8 layout shift.
7. Reduced motion: everything is shown, with no movement.
8. No JavaScript: all content is visible. CSS hides starting states only under `(scripting: enabled)`.
9. Parallax and smooth scrolling only with a mouse or trackpad; parallax only from 1024 px.
10. GSAP ScrollTrigger for scroll scenes. Pinned stories use CSS sticky, not GSAP pin.
11. Headings are split into lines only after the fonts have loaded, and only while they move, so no line break moves.
12. Reserve space for everything that moves, so layout shift stays at 0.

## Helpers

In `src/components/motion`, shown on `/dev/motion` (development only).

| Helper | What it does | Made with |
| --- | --- | --- |
| `Reveal` | Fades its content in and lifts it 48 px, once. `index` staggers siblings; `group` lets the children enter in turn. Anything inside marked `data-reveal-image` also opens from a soft mask (28 px radius) while its photo settles from 1.12. | CSS |
| `SplitHeading` | Raises a heading line by line from behind a mask, once, then goes back to plain text. | CSS |
| `ScrollBand` | A black band with a row of large words that slides from right to left while the page scrolls. The words wrap instead under reduced motion or without JavaScript. No page uses it since Phase 3d. | GSAP |
| `Parallax` | Drifts a photo inside its frame. `atTop` for the hero: it starts uncropped where it is and falls behind. `data-parallax-scene` on a section makes the section set the pace (the pinned detail story). | GSAP |
| `SmoothScroll` | Smooths the wheel. | Lenis |

- **States**: `data-reveal` is `wait` in the server's HTML, so nothing flashes; `hidden` once the script has taken over; `shown` while it plays; `done` after, with no styles left. In `wait` the failsafe is a CSS animation, so it works even if no script arrives. In `hidden` it is a timer for a browser that never reports on the element (`src/lib/in-view.ts`).
- **The band** (`src/components/home/band.tsx`): two copies of the words, each at least as wide as the screen, both sliding one copy to the left. Decoration, so all of it is `aria-hidden`: the hero's chips say the same words. Under reduced motion the words stand once, centred.
- **The Edit**: every place in the row is as large as the active card, so its height and scroll positions never change. The cards step down inside their places with transforms (100%, 86%, 72%). The buttons move the row with a script tween (`src/lib/tween.ts`) and switch snapping off while it runs.
- **Product gallery**: a native row that snaps. A thumbnail jumps along it, and the old photo is held on top and fades away, so the stage is never empty.
- **Detail story**: `scrollProgress` in `src/lib/scroll-scene.ts` says which photo is active; CSS sticky holds the stage and CSS transitions fade each photo in over the last.
- **Lenis** (`src/lib/smooth-scroll.ts`): fetched only where it runs. It moves the real scroll position, and its frame loop stops when nothing scrolls. An open overlay holds it. A key, a press or the back button ends a glide, so the keyboard, anchors and focus are never fought. Sideways swipes are left to the browser.
- GSAP only for scroll-linked movement, which CSS cannot yet do in every browser. Import it only through `src/lib/scroll-scene.ts`.
- Overlays open and close with CSS (`@starting-style`). Older browsers show them without the movement; so do accordions without `interpolate-size`.

Known from Halden: GSAP ScrollTrigger 3.15.1 keeps an empty animation-frame loop and a 250 ms scroll check while it is enabled. They move nothing, so they do not break rule 5, but a "nothing loops" test must allow for them.

Tests run with motion off, except `tests/e2e/motion.spec.ts` and the few in `home.spec.ts` that say "with motion".
