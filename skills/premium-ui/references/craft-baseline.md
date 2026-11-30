# Craft baseline: scales, accessibility, performance, copy, states

The quiet half of "premium". Nobody praises these, but every one of them is
noticed when missing. `scripts/verify.js` checks the measurable parts.

## 1. Scales (pick once, use everywhere)

**Type scale** (px, ~1.25 ratio; adjust the top end to the direction):

| Token | Size / line-height | Use |
| --- | --- | --- |
| `xs` | 12 / 16 | labels, meta, table captions |
| `sm` | 14 / 20 | secondary UI text, table cells |
| `base` | 16 / 24 | body, inputs (never < 16 on mobile inputs: iOS zooms) |
| `lg` | 20 / 28 | card titles, lead paragraphs |
| `xl` | 28 / 32 | page titles in panels |
| `2xl` | 40 / 44 | section headings |
| `3xl` | 64 / 64 | hero (use `clamp(40px, 7vw, 88px)`) |

- Display sizes: tracking −0.03em, line-height 1.0–1.1. Body: tracking 0, 1.5.
- Max line length 60–75ch for prose. `text-wrap: balance` on headings,
  `text-wrap: pretty` on paragraphs.
- Numbers that change or align (prices, stats, tables):
  `font-variant-numeric: tabular-nums`.
- Two weights per face is usually enough (400 + 600).

**Spacing scale** (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
Inside a component use the small steps, between sections the large ones.
Section padding on landing pages: 96–128 desktop, 64 mobile.

**Radius**: one family. If cards are 24px, inner elements are
`card radius − padding` (nested radii look right only when they shrink).

**Elevation**: at most three levels (flat, raised, overlay). Shadows are
long, soft and low-opacity, layered (a tight contact shadow + a wide
diffusion one), **tinted with the background's hue instead of pure black**
and lit from one direction across the whole page:
`0 1px 2px hsl(var(--shadow-hue) 30% 20% / .06), 0 20px 40px -15px hsl(var(--shadow-hue) 30% 20% / .10)`.
Negative spread keeps the shadow under the card instead of around it
(`0 30px 45px -30px` + `0 18px 36px -18px`, tinted toward the brand's
darkest hue).
In dark mode use a lighter surface and a 1px top highlight
(`inset 0 1px 0 rgb(255 255 255 / .06)`) instead of a shadow.

**Z-index**: a token scale, never ad-hoc numbers: base 0, raised 10,
sticky 20, overlay/scrim 40, modal 50, toast 100.

**Icons**: one family per project, one stroke width (1.5 or 2) everywhere,
sizes as tokens (16 / 20 / 24), filled vs outline decided per hierarchy
level (e.g. active nav filled, rest outline), optically aligned to the
text's cap height (often 1–2px nudge; play triangles shift right). Avoid
cliché metaphors (rocket = launch, shield = security, lightbulb = idea).
Ship a favicon in the direction's motif.

**Optical corrections**: bottom padding in buttons and cards often needs
1–2px more than top; in card rows pin the CTA to the card bottom; pricing
feature lists start on the same baseline in every column; italic display
words with descenders (g j p y ş ç ğ) need line-height ≥ 1.1 or a little
bottom padding so they aren't clipped.

## 2. Accessibility (non-negotiable)

- **Contrast** WCAG AA: 4.5:1 body text, 3:1 large text (≥ 24px, or ≥ 18.66px
  bold) and UI boundaries/icons. Check muted text on both background *and*
  raised surface, in light *and* dark.
- **Focus**: every interactive element has a visible `:focus-visible` style
  (2px outline in the accent, `outline-offset: 2px`). Never `outline: none`
  without a replacement. Tab through the page once per section.
- **Keyboard**: custom controls (segmented control, carousel, plan finder,
  menus) work with Tab / arrows / Enter / Escape. Use real `<button>` and
  `<a href>`; `aria-pressed` / `aria-selected` / `aria-expanded` reflect state.
- **Motion content**: count-ups render the final value for screen readers
  (`aria-label` with the final number, or animate a decorative copy with
  `aria-hidden`). Status that updates live: `aria-live="polite"`. Decorative
  SVG flows: `aria-hidden="true"`.
- **Visually hidden ≠ hidden**: states hidden with `opacity: 0` (inactive
  status pills, non-active story screens, a pending SMS card) are still read
  aloud. Give them `aria-hidden="true"` — or `inert` if they contain
  controls — and remove it when they become the visible state.
- **Carousels**: arrows are buttons with labels ("Önceki", "Sonraki"); slides
  are reachable by keyboard; nothing auto-advances without a pause control.
- **Diagrams and live demos**: an interactive diagram gets a one-sentence
  text description of what it shows ("Siparişin pazaryerinden depoya üç
  adımda geçtiğini gösteren diyagram"), via
  `aria-describedby` or a visually hidden paragraph; looping mock UIs are
  `aria-hidden` with that sentence in their place.
- **Images**: meaningful ones have alt text describing the content;
  decorative ones `alt=""`.
- **Language**: `<html lang>` matches the content; one `<h1>` per page,
  headings in order.
- **Hit areas**: ≥ 22×22px (aim for 44 on mobile primary actions), with
  ≥ 8px between neighbouring touch targets.
- **Viewport hygiene**: never disable zoom; full-height scenes use
  `min-height: 100dvh` (not `100vh`/`h-screen`, which jumps on mobile);
  fixed bars respect `env(safe-area-inset-*)`; `touch-action: manipulation`
  on custom controls. Scroll stays native: Space, PgDn and arrow keys must
  move the page (`motion-engine.md` §4, `verify.js` `nativeScroll`).
- **Navigation**: a "İçeriğe geç" skip link; after a client-side route
  change, move focus to the new page's `<h1>`/main; Back restores scroll
  position and filters. Modal scrims 40–60 % opacity; modals open from
  their trigger and return focus to it. A closed menu or drawer is `inert`
  (or `display: none`), not just `opacity: 0` / `pointer-events: none`:
  otherwise Tab walks through invisible links. The toggle carries
  `aria-expanded`.
- **Focus ring on any surface**: `box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--ring)`
  stays visible on coloured and image backgrounds.

## 3. Performance budget

| Metric | Target | Usual culprit |
| --- | --- | --- |
| LCP | < 2.5s | hero image lazy-loaded or huge; web fonts blocking |
| CLS | < 0.1 | images without size, fonts swapping metrics, late banners |
| INP | < 200ms | scroll/pointer handlers doing layout work |

- **Fonts**: ≤ 2 families, ≤ 4 files. `font-display: swap`; preconnect to the
  font host; prefer the framework's self-hosting (e.g. `next/font`). Subset to
  the needed scripts (`latin-ext` covers Turkish).
- **Images**: width/height or `aspect-ratio` on every image; modern formats
  (AVIF/WebP); the hero (LCP) image is *not* `loading="lazy"` and may get
  `fetchpriority="high"`; everything below the fold is lazy.
- **Motion cost**: animate transform/opacity/filter only; `will-change` only on
  elements that are animating right now; IntersectionObserver to start/stop
  loops; no scroll listeners without rAF batching.
- **Scroll-pinned sections on mobile**: shorten them (fewer vh per step) or
  replace with a simple stacked layout under ~640px — long pinned sections
  feel broken on touch.
- **Blur is expensive**: large `backdrop-filter` / `filter: blur` areas on
  scrolling content cost frames on mid-range phones; keep them small or static.
  Glass belongs on fixed/sticky chrome (nav, sheet, toolbar) and should
  mean "the background is dismissed": `backdrop-filter: blur(20px)
  saturate(160%)`, a 1px inner hairline (`inset 0 1px 0 rgb(255 255 255 / .1)`),
  and a solid fallback under `@media (prefers-reduced-transparency: reduce)`
  and `@supports not (backdrop-filter: blur(1px))`.
- **Grain / noise**: only on one `position: fixed; inset: 0;
  pointer-events: none` layer (opacity .03–.06), never on scrolling
  containers or per card — repainting noise on scroll drops frames.
- **Animated blur**: ≤ 8px, one-shot (an entrance), never continuous or on
  a full-screen surface.
- **No new dependency** for something the motion catalog does in 20 lines.

## 4. Copy (microcopy is part of the design)

- Headlines say what the product does for the buyer, in their words, not a
  slogan. One emphasis word, not three.
- CTAs are verbs with an object: "Mağazanı bağla", not "Başla" / "Gönder".
  One primary CTA per view.
- Numbers beat adjectives: "5 dakikada stok eşitlenir" > "hızlı senkronizasyon"
  — and only if the 5 comes from config.
- Error messages say what happened and what to do: "Bağlantı reddedildi.
  API anahtarını kontrol edip tekrar dene."
- Same term for the same thing everywhere (don't mix "mağaza", "store",
  "hesap" for one concept).
- Match the product's language fully; no leftover English in a Turkish UI.

## 5. States (design them, don't leave them to defaults)

Every list, card and dashboard tile has five states — check each one:

| State | Rule |
| --- | --- |
| Loading | Skeleton with the real layout's shape (no layout jump when data arrives); spinner only for actions < 1s area |
| Empty | Says what will appear here and how to get it; one action ("İlk mağazanı bağla") |
| Partial | A few items should still look intentional (don't stretch 2 cards across a 4-column grid) |
| Error | Human message + retry; keeps the rest of the page usable |
| No permission / limit | Disabled with reason, or the upgrade path; never a silent hidden button |

State priority when several apply: disabled > loading > active > focus >
hover. Disabled is opacity .4–.5 plus `cursor: not-allowed` and a reason
nearby. After a failed submit, focus the first invalid field (several
errors → a summary with links to each). Destructive actions get an
"Geri al" toast (3–5 s, `aria-live="polite"`, doesn't steal focus) rather
than a confirm dialog when the action is reversible.

Also: long names (truncate with tooltip), huge numbers (compact format
`1,2 B`), zero values, and right-to-left only if the product supports it.
