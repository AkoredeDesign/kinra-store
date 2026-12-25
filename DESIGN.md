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

Semantic tokens are written `--color-<name>`.

## Colour rules

- Champagne is never text on white or soft white. Use it for fills, lines, icons, and large text on black only.
- Text on a champagne fill is black (`--color-on-accent`).
- Light sections, with a dark hero and footer. No dark mode and no toggle.
- On dark sections the focus ring uses `--color-focus-inverse`.
- `border` and `border-inverse` are decorative hairlines. They are too faint to be the only sign of a control's edge.
- Every pair listed in `scripts/check-tokens.mjs` meets WCAG AA (4.5:1). Add a pair there before using a new combination.

## Glass

- Only over photographs. Everywhere else, buttons are solid or outlined.
- Always the dark scrim `--color-glass-scrim` behind the text, with `--glass-blur` and `--color-glass-border`. The scrim alone keeps white text at AA over a pure white photo, so text stays readable without blur support.
- Text on glass is `--color-text-inverse`. Muted or champagne text on glass is not covered by the check.

## Shape and space

- Radius: `--radius-panel` 20 to 32 px for large panels, `--radius-card` 20 px, `--radius-pill` for buttons and chips.
- Spacing on a 4 px base (`--space-1` to `--space-11`), `--page-gutter` at the page edges, content up to `--container-width`.
- Tap targets at least `--tap-target` (44 px).

## Type

- Inter is temporary. Phase 1 decides from a samples page at `/dev/fonts`.
- Direction: a light, high-contrast display serif for headlines and the wordmark, or a wide-tracked sans for the wordmark, with a clean sans for body. Not Halden's pairing (Plus Jakarta Sans and Cormorant Garamond).
- Headings are left-aligned by default. Centred text only where `measure:cls` shows 0 at 320, 390 and 1440, because centred text shifts when the web font arrives.
- Fonts must be size-matched to their fallback (`size-adjust`, or `next/font` `adjustFontFallback`), and `font-display` must not cause layout shift. Phase 1 decides the exact method.
- Scale: `--text-xs` to `--text-4xl`, plus `--text-wordmark` for the footer. Larger steps are fluid.
