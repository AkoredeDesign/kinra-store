# Kinra: motion

Slow where it is decoration, quick where the user acts.

## Tokens

The same names and values in `src/styles/tokens.css` (CSS) and `src/lib/motion.ts` (script). `npm run check:tokens` fails if they differ. No other timing numbers in components.

| Token | Value | Use |
| --- | --- | --- |
| `--motion-duration-ui` | 200 ms | Anything the user acts on: size select, add to bag, bag open |
| `--motion-duration-hover` | 300 ms | The second photo on a product card, on hover |
| `--motion-duration-base` | 700 ms | Reveals |
| `--motion-duration-slow` | 1000 ms | Large image reveals, headings |
| `--motion-duration-hero` | 1400 ms | Hero settle |
| `--motion-stagger-min`, `--motion-stagger-max` | 80 to 100 ms | Between siblings, lines or words |
| `--motion-entrance-failsafe` | 3000 ms | Not a movement: a heading still waiting for the fonts by then is shown |
| `--motion-ease-out` | cubic-bezier(0.16, 1, 0.3, 1) | Entrances, feedback |
| `--motion-ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | Moves between two resting states |

## Rules

1. Decoration is slow (700 to 1400 ms). Where the user acts, about 200 ms.
2. Animate transform and opacity only. Two exceptions: accordion height and SVG stroke draw.
3. Every reveal plays once, the first time the element enters the screen.
4. The hero image is never faded in from opacity 0: it is the LCP. It may scale or slide.
5. Nothing loops: no endless CSS or JavaScript animation, no marquee loop. A band of text may slide only while the user scrolls. So no pause control is needed.
6. A timed failsafe may only undo hidden states (opacity, transform, visibility), never change layout. On Halden, one that switched layout on a slow network caused a 0.8 layout shift.
7. Reduced motion: everything is shown, with no movement.
8. No JavaScript: all content is visible. Hidden starting states are added by script only.
9. Phones: parallax is capped at 24 px (`motionLimits.phoneParallaxMaxPx`), and there is no pointer tilt.
10. Native scrolling only. No smooth-scroll library.
11. GSAP ScrollTrigger for scroll scenes. Pinned stories use CSS sticky, not GSAP pin.
12. Headings are split into words or lines only after the fonts have loaded, so no line break moves.
13. Reserve space for everything that moves, so layout shift stays at 0.

## Helpers

In `src/components/motion`, shown on `/dev/motion` (development only). All keep to rules 2, 3, 5, 7 and 8, and hold the layout still.

| Helper | What it does | Made with |
| --- | --- | --- |
| `Reveal` | Fades and lifts its content in once, over the base duration. `index` staggers siblings. | CSS transition |
| `SplitHeading` | Raises a heading line by line from behind a mask, once. Goes back to plain text when done, or when the width changes. | CSS transition |
| `ScrollBand` | Slides a row of large words from right to left while the page scrolls. The words wrap instead under reduced motion or without JavaScript. | GSAP |
| `Parallax` | Drifts an image inside its frame: 24 px in all on phones (under 768 px), 64 px above. | GSAP |

- `Reveal` and `SplitHeading` hide only what is still below the screen, so nothing on screen flashes out and back. They therefore do nothing on content visible at load.
- `SplitHeading entrance` is for the hero headline: out of sight from the first paint, it rises once the fonts are ready. Its failsafe is a CSS animation, so it works even if no script arrives.
- `Parallax atTop={media query}` is for the hero photo: it starts uncropped where it is, and falls behind as the page scrolls. Not on phones.
- The hero photo settles from 1.06 to 1 in CSS, from its top edge.
- The detail story: `scrollProgress` in `src/lib/scroll-scene.ts` says which photo is active; CSS sticky holds the stage and CSS transitions fade each photo in over the last.
- Failsafe: the browser reports on an observed element at once. If it has not within 3 s, the hidden state is removed. Nothing else is timed.
- GSAP only for scroll-linked movement, which CSS cannot yet do in every browser. ScrollTrigger is registered in `src/lib/scroll-scene.ts`, whose `scrollLinked` returns its own cleanup. Import GSAP from nowhere else.
- Overlays open and close with CSS (`@starting-style`) in `--motion-duration-ui`. Older browsers show them without the movement.

Known from Halden: GSAP ScrollTrigger 3.15.1 keeps an empty animation-frame loop and a 250 ms scroll check while it is enabled. They move nothing, so they do not break rule 5, but a "nothing loops" test must allow for them.
