# Craft baseline: scales, accessibility, performance, copy, states

The quiet half of "premium": noticed only when missing. `scripts/verify.js`
checks the measurable parts.

## 1. Scales (pick once, use everywhere)

**Type scale** (small steps where text is read, leaps where it is seen;
set in `rem` so the user's text size applies):

| Token | Size / line-height (px) | Use |
| --- | --- | --- |
| `xs` | 12 / 16 | labels, meta, table captions |
| `sm` | 14 / 20 | secondary UI text, table cells |
| `base` | 16 / 24 | body, inputs (never < 16 on mobile inputs: iOS zooms) |
| `lg` | 20 / 28 | card titles, lead paragraphs |
| `xl` | 28 / 32 | page titles in panels |
| `2xl` | 40 / 44 | section headings |
| `3xl` | 64 / 68 | hero: `clamp(2.5rem, 1.5rem + 4.5vw, 5.5rem)` (the `rem` part keeps browser zoom working) |

- Tracking follows the face: about −0.03em on large grotesks, 0 or looser
  on condensed, mono and serif text; 0 in body; +0.04–0.08em on small caps labels.
- Display line-height 1.0–1.1, but **≥ 1.2 for multi-line Turkish capitals**:
  the İ and Ğ of one line hit the Ş and Ç above. **A sentence-case headline needs it too** as soon as a lower line holds İ Ö Ü Ğ
  under a ç ş ğ g y. In 24 web faces: small letters alone clear at 0.97 (median; Besley 1.08, Sora 1.09), with a dotted capital below at 1.15,
  Bodoni Moda and Besley 1.3, Anton 1.4. `linesTouch` compares the ink; the line break changes on a phone, so look there too.
- Prose 60–75ch (`max-width: 65ch`). `text-wrap: balance` on headings,
  `pretty` on paragraphs (no effect in Firefox, harmless).
- Test the longest Turkish word at 375 px: at 40 px bold about 17 letters
  fit in 335 px, so "Entegrasyonlarınızı" (364 px) overflows. Rewrite or step
  the size down; `overflow-wrap: break-word` is only the safety net.
- `font-variant-numeric: tabular-nums` on numbers that change or align.
  Two weights per face is usually enough (400 + 600).
- `<html lang="tr">` drives casing: `text-transform: uppercase` gives
  "İPTAL" with it, "IPTAL" without. It also turns brand names wrong
  ("PİNTEREST"): wrap those in `<span lang="en">`. In JS use
  `toLocaleUpperCase('tr')`, and sort with `Intl.Collator('tr')`.

**Spacing scale** (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
Distance shows belonging: inside a group < between groups < between
sections, each step at least 1.5× the last. A heading sits at least twice as
close to its own text as to the block above. Section padding on landing
pages: 96–128 desktop, 64 mobile.

**Radius**: one family. Concentric corners share a centre: inner radius =
outer radius − the gap between the edges (`max(2px, calc(var(--r) - var(--pad)))`).
If the gap exceeds the outer radius, use the small radius token.

**Palette in OKLCH.** The direction picks the hue and how coloured the ground
is; lightness does the contrast work, and one `L` ladder holds for every hue
(HSL's doesn't). A panel or a quiet start, with the worst contrast over all hues. The
ground is plain white: a faintly tinted page is the most common machine default, so
tint `--bg` only from a source (brand sheet, photo, material), or enough to be a choice:

```css
:root {
  color-scheme: light dark;          /* also themes scrollbars and native controls */
  --h: 45;                           /* from the direction */
  --sunk:    light-dark(oklch(.95 .01 var(--h)),   oklch(.14 .01 var(--h)));
  --bg:      light-dark(oklch(1 0 0), oklch(.17 .012 var(--h)));
  --surface: light-dark(oklch(1 0 0), oklch(.21 .014 var(--h)));
  --overlay: light-dark(oklch(1 0 0), oklch(.25 .016 var(--h)));
  --ink:     light-dark(oklch(.22 .02 var(--h)),   oklch(.94 .01 var(--h)));  /* ≥ 13:1 */
  --muted:   light-dark(oklch(.50 .02 var(--h)),   oklch(.72 .02 var(--h)));  /* ≥ 5.1:1 */
  --control: light-dark(oklch(.62 .02 var(--h)),   oklch(.58 .02 var(--h)));  /* ≥ 3.1:1, input borders */
  --line:    light-dark(oklch(.90 .01 var(--h)),   oklch(.32 .02 var(--h)));  /* ~1.3:1, dividers only */
}
```

**The second ladder: the ground in the trade's own material** (felt, enamel, kraft, a delivery van), the records on paper above it. Two of three
test panels left the block above as it stands and shared one white, one grey, one ink; the third did this and looked like nobody else's. Worst
case over 72 hues, measured in Chrome: ink 10.4, muted 6.3, control 3.6 on the ground; more on the paper.

```css
:root {
  --bg:      light-dark(oklch(.84 .05 var(--h)),    oklch(.22 .035 var(--h)));
  --surface: light-dark(oklch(.975 .012 var(--h)),  oklch(.30 .04 var(--h)));  /* the paper: lists, forms, what is read for long */
  --ink:     light-dark(oklch(.22 .045 var(--h)),   oklch(.95 .015 var(--h)));
  --muted:   light-dark(oklch(.37 .05 var(--h)),    oklch(.80 .03 var(--h)));
  --control: light-dark(oklch(.50 .06 var(--h)),    oklch(.66 .05 var(--h)));
  --line:    light-dark(oklch(.70 .05 var(--h)),    oklch(.42 .04 var(--h)));
}
```

- Two line colours, not one: a divider may be faint, the border that makes
  an input recognisable may not.
- On a coloured ground, tint the neutrals toward its hue (pure grey beside
  colour looks dirty). More chroma is fine; re-measure after.
- White text needs a fill at `L` ≤ .54 (4.5:1 at chroma .12); vivid fills
  (chroma .15–.21) allow .57 for red, pink and violet, .49 for teal and cyan. Yellow and
  lime can't get there and stay themselves: use ink text on them.
- **A colour you don't choose** (a label the user picks, a customer's brand, a calendar) never
  goes straight into `color`: on white, two in three fail 4.5:1. Keep its hue and limit the
  lightness. Worst case over 216 colours: 4.9:1 on the tint, 4.6:1 on the solid fill:

  ```css
  .from-data {   /* style="--c: #ffe600", checked on the server: # and six hex digits, nothing else */
    color: light-dark(oklch(from var(--c) min(l, .48) c h), oklch(from var(--c) max(l, .8) c h));
    background: light-dark(color-mix(in oklab, var(--c) 14%, var(--surface)), color-mix(in oklab, var(--c) 20%, var(--surface)));
  }
  @supports (color: contrast-color(red)) {   /* Chrome 147, Safari 26, Firefox 146 */
    .from-data.solid { background: var(--c); color: contrast-color(var(--c));   /* black or white */
      box-shadow: inset 0 0 0 1px light-dark(oklch(from var(--c) min(l, .62) c h), oklch(from var(--c) max(l, .58) c h)); }
  }
  ```

  Without the ring a white or black choice disappears into the page. Keep the `@supports`: a
  value holding `var()` is never rejected early, so a fallback line above it is ignored.
  Always print the name too: users pick two near-identical blues, or your error red.
  A brand colour you know in advance gets its text colour by hand, not from this.
- **Dark mode is its own ladder, not an inversion.** Higher = lighter
  (.17 → .21 → .25). Raise the accent to `L` ≈ .72 with dark text on it, cut
  its chroma, and re-check every pair.
- A manual theme switch only sets `color-scheme: dark` on `<html>`;
  `light-dark()` follows. Match `<meta name="theme-color">`.
- State colours follow the same limits: yellow warning *text* fails on
  white, so use ink text on an amber tint plus an icon.

**Elevation**: three levels. Choose one way to draw each edge; an opaque
grey border *plus* a shadow looks muddy.

Flat (sections, rows) uses space, `--line` or a surface step. Raised (card)
and overlay (menu, dialog) use the tokens below. In dark mode the lighter
surface plus `--lit` does the lifting; shadows barely show.

```css
--ring-1: 0 0 0 1px oklch(.25 .03 var(--h) / .08);   /* blends with any ground, takes no space */
--raised: var(--ring-1), 0 1px 2px oklch(.25 .03 var(--h) / .06);
--over:   var(--ring-1), 0 2px 4px oklch(.25 .03 var(--h) / .06), 0 24px 40px -16px oklch(.25 .03 var(--h) / .18);
--lit:    inset 0 1px 0 rgb(255 255 255 / .06);      /* dark mode edge */
```

One light direction, never pure black; negative spread keeps the wide layer
under the card. Hover moves up one level.

**Z-index**: a token scale, never ad-hoc numbers: base 0, raised 10,
sticky 20, overlay/scrim 40, modal 50, toast 100. `showModal()` and
`popover` use the browser's top layer, above every z-index.

**Icons**: one family per project, one stroke width (1.5 or 2) everywhere,
sizes as tokens (16 / 20 / 24), filled vs outline decided per hierarchy
level (e.g. active nav filled, rest outline). No cliché metaphors
(rocket = launch, shield = security). Favicon in the direction's
motif, one shape or letter of it: `scripts/icons.mjs mark.svg --ground … --ink …` writes every file and tag and says when 16 px turns to mud.

**Optical corrections** (the maths is centred, the eye isn't; check at 200 % zoom):

- Labels sit off-centre because the font's line box is uneven:
  `text-box: trim-both cap alphabetic` on buttons, badges and headings makes
  padding equal (all engines since Aug 2026; keep a `min-height` for older ones).
- A button with an icon: 2–4px less padding on the icon's side.
- A play triangle shifts right by 1/6 of its width (its centre of mass).
- Icon beside multi-line text aligns to the first line, not the block:
  `align-items: start` and an icon box of `height: 1lh`.
- Logos in a row match by visual area, not by height.
- Big display type has side bearing: pull it left ~.04–.06em so its stem
  lines up with the text below.
- In card rows the CTA pins to the bottom and lists start level (`subgrid`).
- Italic display words with descenders (g j p y ş ç ğ) need line-height
  ≥ 1.1 or bottom padding where something clips them.

## 2. Accessibility (non-negotiable)

- **Contrast** WCAG AA: 4.5:1 body text, 3:1 large text (≥ 24px, or ≥ 18.66px
  bold), icons, and any border or fill needed to recognise a control. Check
  muted text on background *and* raised surface, in light *and* dark.
- **Focus**: every interactive element has a visible `:focus-visible` style:
  ≥ 2px, 3:1 against what is next to it. Give it the direction's character
  (a heavy rule in a ledger, a tight square in a technical UI), one form for
  all controls. Build it on `outline`, not `box-shadow` alone: forced-colors
  mode removes shadows, and the ring with them.
  ```css
  :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
  .on-media:focus-visible { outline-color: #fff; box-shadow: 0 0 0 6px #000; }  /* two tones: one always shows */
  :target, :focus { scroll-margin-block: calc(var(--header) + 16px); }          /* sticky bars must not cover it */
  ```
  Menu links to a section break without an error: the `id` was renamed, or written
  `iletişim` in one place and `iletisim` in the other, and the press does nothing. Use
  plain a–z ids. `verify.js` (`jumpLinks`) lists missing targets and headings that land under
  the bar; for a section a script adds later, press the link yourself.
  A parent with `overflow: hidden` clips the ring: use a negative offset
  there (`focusStyles` warns). Tab through each section, then back with Shift+Tab: the browser counts
  a link under a sticky header as on screen and doesn't scroll to it. At the
  page's end there is nothing left to scroll, so a fixed bottom bar also needs
  `padding-bottom` of its height on `body`.
- **Cut corners**: not `clip-path` on a control. It cuts off the focus ring and the shadow
  and leaves the border open at the cut. `corner-shape` bends all three (Chrome 139, Safari 27.3;
  Firefox not yet: it shows the small radius, so the look may not depend on the cut):
  ```css
  .cut { border-radius: 4px; }
  @supports (corner-shape: bevel) { .cut { border-radius: var(--cut) 0; corner-shape: bevel; } } /* two opposite corners */
  ```
  Nested, the inner cut = outer cut − 0.59 × the gap: the band stays equally wide along the slant.
  `clip-path` is for pictures; on a control that needs it, draw the ring inwards (`outline-offset: -6px`).
- **Forced colors** (Windows contrast themes): every background becomes the
  page colour; shadows and gradients go. `probe.mjs` `forcedColors` lists what is lost.
  - Edges of cards, menus, fields, switches and their thumbs: a transparent
    `border` or `outline`, which is painted there.
  - Not for "selected": a transparent border on every tab shows on every tab.
    Mark the chosen one with a line the others don't have at all, or:
    ```css
    @media (forced-colors: active) {
      [aria-selected="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      .icon-mask, .meter-fill { forced-color-adjust: none; background: CanvasText; } /* drawn by background only */
    }
    ```
    Without `forced-color-adjust: none` the browser paints a page-coloured
    plate behind the text, and `HighlightText` on it is unreadable.
  - SVG icons use `currentColor`; a fixed dark `fill` disappears on black, and so does a word drawn beside a shape:
    `text { fill: CanvasText }` in the same query. `forced-color-adjust: none` on it is the fault, not the cure.
- **More contrast** (the macOS / iOS "Increase contrast" switch; all engines): the
  quiet greys are what these visitors can't see. Raise only the tokens; text on a
  surface reaches 7:1, dividers and control borders 4.5:1.
  ```css
  @media (prefers-contrast: more) {   /* after every theme block */
    :root:root { --muted: color-mix(in oklab, var(--ink) 85%, var(--bg)); --control: var(--ink);
      --line: color-mix(in oklab, var(--ink) 60%, var(--bg)); }
  }
  ```
  Mixing from ink and background serves light and dark at once. The doubled
  `:root` matters: a plain one loses to `:root[data-theme="dark"]`, so dark mode
  silently stays faint. Never mix a token from itself (`--muted` from `--muted`):
  that is a cycle, and the colour is dropped.
- **Keyboard**: custom controls (segmented control, carousel, plan finder,
  menus) work with Tab / arrows / Enter / Escape. Use real `<button>` and
  `<a href>`; `aria-pressed` / `aria-selected` / `aria-expanded` reflect state.
  A `div` with `cursor: pointer` and a click handler is a mouse-only button
  (`verify.js` `keyboardReach`).
- **Names**: every button and link says its action without the picture
  (`controlNames`): visually hidden text or `aria-label` ("Sepeti aç", not
  "ikon"). An `aria-label` over visible text must contain that text, or voice
  control can't press it. In a fully clickable card, put `aria-hidden` on the
  illustration only: on the wrapper that also holds the title it leaves the
  whole link nameless.
- **Motion content**: count-ups render the final value for screen readers
  (visually hidden final text beside an `aria-hidden` animated copy;
  `aria-label` is ignored on a plain `span`/`div`). Status that updates live:
  `role="status"`, in the page *before* its text changes. Decorative
  SVG flows: `aria-hidden="true"`.
- **Visually hidden ≠ hidden**: states at `opacity: 0` (inactive story
  screens, a pending SMS card) are still read aloud. Give them
  `aria-hidden="true"`, or `inert` if they contain controls, until visible.
- **Carousels**: arrows are buttons with labels ("Önceki", "Sonraki"); slides
  are reachable by keyboard; nothing auto-advances without a pause control.
- **Diagrams and live demos**: one visually hidden sentence says what it
  shows ("Sipariş pazaryerinden depoya üç adımda geçer"); looping mock UIs
  are `aria-hidden` with that sentence in their place.
- **Films with speech** need captions (WCAG 1.2.2), also for whoever watches with the sound off: `<track kind="captions"
  srclang="tr" label="Türkçe" src="tanitim.vtt" default>`, saved as UTF-8. Automatic ones get names and prices wrong: read them
  once. What is only *shown* (the address, the last step) is also a sentence beside the film. `verify.js` `videoCaptions`; a YouTube embed: check by hand.
- **Not asked twice** (3.3.7): what was typed earlier in the same job is filled in or offered ("Teslimatla aynı").
  **Help stays put** (3.2.6): phone, WhatsApp or chat in the same order on every page that has it.
- **Images**: meaningful ones have alt text, decorative ones `alt=""`.
  **Headings**: one `<h1>` per page, levels in order.
- **Room for text**: readers may widen line, letter and word spacing (WCAG
  1.4.12), and Turkish or real data runs longer than the mock. Boxes that hold
  text get `min-height` and padding, never `height`; `nowrap` only without a
  fixed width. `probe.mjs` lists what is already cut (`textCut`) and what gets
  cut or spills out when spacing widens (`textSpacing`). Shorten on purpose with
  `text-overflow: ellipsis`, so the reader sees that something is missing.
- **Cutting after two lines** (`-webkit-line-clamp`, all browsers) only hides what falls outside
  the box. Padding below, or a grid row that stretches the box, shows the third line under the "…";
  a link in the cut part still takes Tab and scrolls the first line away. So the clamp sits on a
  bare inner element; padding, stretch and links go on the box around it (`verify.js` `clampBroken`):

  ```html
  <article class="card"><p class="two">Uzun açıklama…</p><a href="/urun/12">Alerjenler</a></article>
  <style>
    .card { padding: 20px; }   /* the row stretches this one */
    .two { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
  </style>
  ```
- **The reader's text size**: a larger default font in the browser reaches only
  `rem`, `em` and media queries in them; `px` text stays small. Never set the root
  in px (`html { font-size: 16px }` switches the setting off for the whole
  page; leave it out or use `100%`). `probe.mjs` `largerText` sets 24 px at 1440
  and 32 at 375, then lists the text that ignores it and what gets cut.
  Once that is clean, `<meta name="text-scale" content="scale">` lets the phone's
  own text size through too (Chrome 146+; others ignore it).
- **Hit areas**: ≥ 24×24px (WCAG 2.5.8; `verify.js` fails only under 22),
  44 on touch for primary actions, ≥ 8px between neighbours. Enlarge a small
  icon with padding or an `::after { inset: -8px }`, not by drawing it bigger.
  A decorative `::after { inset: 0 }` over a card gets `pointer-events: none`, and a button in a card
  with a stretched link gets `position: relative; z-index: 1`: else Tab reaches them and a click doesn't (`probe.mjs`).
- **Viewport hygiene**: never disable zoom; full-height scenes use
  `min-height: 100svh` (`100vh` hides the CTA behind mobile browser bars;
  `100dvh` resizes while they move, so keep it for app shells); fixed bars respect `env(safe-area-inset-*)`; `touch-action: manipulation`
  on custom controls. Scroll stays native: Space, PgDn and arrow keys must
  move the page (`motion-engine.md` §4, `verify.js` `nativeScroll`).
- **Navigation**: a "İçeriğe geç" skip link; after a client-side route
  change, move focus to the new page's `<h1>`/main; Back restores scroll
  position and filters. Overlays: `component-craft.md`. A closed menu or
  drawer is `inert` (or `display: none`), not just `opacity: 0` / `pointer-events: none`:
  otherwise Tab walks through invisible links. The toggle carries
  `aria-expanded`.

## 3. Performance budget

| Metric | Target | Usual culprit |
| --- | --- | --- |
| LCP | < 2.5s | hero image lazy-loaded or huge; web fonts blocking |
| CLS | < 0.1 | images without size, fonts swapping metrics, late banners |
| INP | < 200ms | scroll/pointer handlers doing layout work |

- **Fonts**: ≤ 2 families, ≤ 4 files, `font-display: swap`, self-hosted by the
  framework if it can (e.g. `next/font`), with `latin-ext` for Turkish.
- **Images**: width/height or `aspect-ratio` on every image; modern formats
  (AVIF/WebP); the hero (LCP) image is *not* `loading="lazy"` and may get
  `fetchpriority="high"`; the rest is lazy.
- **Which file a lazy image downloads**: `srcset` without `sizes` assumes full window
  width. Write `sizes="auto, 100vw"` and the browser uses the drawn width: a
  464 px card at 1440 took the 800 px file, not the 1600 one (Chrome 126, Firefox 150,
  Safari 27; older ones read the `100vw`, so put a closer guess there if you know it). It needs:
  - `width` and `height`, or `aspect-ratio`. Otherwise the picture is laid out as
    300 × 150: the same card came out squashed, 150 px high instead of 309.
  - `loading="lazy"`; without it `auto` is ignored. The first image keeps real `sizes`.
  - in a `<picture>`, `auto` on the `<img>` too, not only on the `<source>`.
  - no SVG: with `object-fit`, Safari squashes it (a circle came out an oval). It needs no `srcset` anyway.

  Check `img.currentSrc` in a fresh tab: Chrome reuses a larger file it already has.
- **Next page before the click** (multi-page sites). Fetch a link's HTML when the
  pointer rests on it; measured with a 400 ms server, the wait after the click
  fell to 5 ms. Chrome 121, Safari 27.3; others ignore it:

  ```html
  <script type="speculationrules">
  {"prefetch": [{"where": {"and": [{"href_matches": "/*"},
    {"not": {"selector_matches": "[data-no-prefetch], [download], [rel~=nofollow]"}}]}, "eagerness": "moderate"}]}
  </script>
  ```

  A hover sends a real GET with the user's session. Mark every link that *does*
  something (çıkış, sepete ekle, dil değiştir, one-time links) with
  `data-no-prefetch`, or better make it a POST. Skip it where the router already
  prefetches (Next.js, Nuxt, `wire:navigate`).
- **Long lists** (hundreds of cards, orders, comments on one page): let the browser
  skip what is off screen. With 1,500 rows on a 4× slowed CPU, first style and layout
  fell from about 500 ms to under 100, a text-size change from 500 to 70; Ctrl+F and `#id`
  links still work. Chrome 85, Firefox 125, Safari 26; others lay out everything:

  ```css
  .orders > li { content-visibility: auto; contain-intrinsic-size: auto 130px; } /* a typical row, measured */
  ```

  - Without the second property unseen rows count as empty: the page was 45,000px tall
    instead of 179,000 and grew under the scrollbar.
  - It does nothing on `<tr>`: page the table instead (`panel-patterns.md` §8).
  - Each item clips what leaves its box. Menus must be `popover` (top layer); an
    absolute one is cut at the row's edge. Give the item side padding, or the focus ring
    of its first control loses a side. Look at both in a screenshot.
- **Motion cost**: `motion-engine.md`; `will-change` only on elements that are
  animating right now.
- **Scroll-pinned sections on mobile**: fewer vh per step, or a simple
  stacked layout under ~640px; long pins feel broken on touch.
- **Blur is expensive** on scrolling content; keep it small or static. Glass belongs on fixed/sticky chrome (nav, sheet, toolbar) and should
  mean "the background is dismissed": `backdrop-filter: blur(20px)
  saturate(160%)`, a 1px inner hairline (`inset 0 1px 0 rgb(255 255 255 / .1)`),
  and a fill opaque enough to pass contrast without the blur (`@media
  (prefers-reduced-transparency: reduce)` exists only in Chromium, so it
  can't be the only safeguard).
- **Grain / noise**: only on one `position: fixed; inset: 0;
  pointer-events: none` layer (opacity .03–.06), never on scrolling
  containers or per card — repainting noise on scroll drops frames.
- **Animated blur**: ≤ 8px, one-shot (an entrance), never continuous or on
  a full-screen surface.

## 4. Copy (microcopy is part of the design)

Buttons, errors, empty states and Turkish grammar: `copy.md` §6–8. In short:

- Numbers beat adjectives ("5 dakikada stok eşitlenir" > "hızlı
  senkronizasyon"), and only if the 5 comes from config.
- One primary CTA per view, one term per concept (not "mağaza", "store" and
  "hesap"), one register (sen *or* siz), no leftover English.
- Format with `Intl`, never by hand, with the locale and time zone explicit:
  ```js
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(1249.9)  // ₺1.249,90
  new Intl.NumberFormat('tr-TR', { style: 'percent' }).format(.2)                        // %20
  new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' })  // 24 Ara 2026 14:02
  ```
  Compact `B` means bin (thousand) but reads as billion to many: write 1.234
  in full where it fits.
- Keep number and unit together with a no-break space (`3&nbsp;sipariş`).

## 5. States (design them, don't leave them to defaults)

Every list, card and dashboard tile has five states:

| State | Rule |
| --- | --- |
| Loading | By expected wait, below |
| Empty | Three different cases: *first use* (what will appear + one action, "İlk mağazanı bağla"), *no result* (repeat the query, "Filtreleri temizle"), *all done* (say so) |
| Partial | A few items should still look intentional (don't stretch 2 cards across a 4-column grid) |
| Error | In the tile that failed: human message + "Tekrar dene"; the rest of the page stays usable |
| No permission / limit | Disabled with reason, or the upgrade path; never a silent hidden button |

**Loading by wait** (a flash of skeleton feels slower than nothing):

| Wait | Show |
| --- | --- |
| < 300ms | nothing; the control's pressed state is the answer |
| 300ms–1s | small spinner in the control that was pressed |
| 1–10s | skeleton in the real layout's shape and size (no jump on arrival), or named progress |
| > 10s | real progress or steps ("3/12 ürün aktarıldı"), and let the user leave |

Start the indicator with a 300ms delay and, once shown, keep it ≥ 400ms.
On refresh keep the old data visible (`aria-busy="true"`), no skeleton.

**Priority** when several apply: disabled > loading > active > focus >
hover. Disabled is a quieter token pair rather than `opacity` on the whole
control (which lets the ground show through), label still readable. Native
`disabled` can't be focused, so its reason is visible text nearby.

**Destructive actions**, by how far they can be undone:

| Action | Pattern |
| --- | --- |
| Reversible (archive, remove a row) | Do it at once + toast with "Geri al"; ≥ 10s, paused on hover and focus, and also reachable later (trash, history) |
| Irreversible | Dialog that names the object and the loss; button repeats the verb ("3 siparişi sil"); focus starts on "Vazgeç"; for a workspace or account, type its name |

The solid destructive colour belongs on that final button only, away from
the most used action.

Also design long names, huge numbers and zero values.
