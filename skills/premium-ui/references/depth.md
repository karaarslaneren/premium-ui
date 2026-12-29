# Depth on scroll: parallax that explains

Parallax is worth building only when **the difference in speed is the
information**. Finish this sentence first: "the reader learns ___ because A moves
differently from B". No ending, no parallax: use a still picture.

| What the depth says | Scene | Pinned? |
| --- | --- | --- |
| near and far (navigation, landscape, instruments) | §1 distances | yes |
| before and after, same place (glass, light, renovation, season) | §2 window | no |
| part and whole (weave, chip, brick → wall → building) | §3 zoom | yes |
| what lies on what (roof, road, skin care, insulation) | §4 stack | no |
| something truly long (train, bridge, production line, street) | §5 passage | yes |

- **Budget pins, not motion.** One pinned scene per page, two at most; the others
  use §2 or §4. Only pinned scenes look dead when the visitor stops: give them
  something the place does by itself (water moves, landscape passes) with a pause
  button if it runs over 5 s, or stop on a readable still.
- Rest position = the conclusion. Browsers without scroll timelines, and reduced
  motion, then show the answer instead of the first frame.
- Check: the first, middle and last stills say three different things, no layer edge
  enters the screen, no text sits on a moving picture without its own ground.

Support and `@supports` pattern: `motion-engine.md` §5. All code here ran in Chrome
only; test `position: fixed` inside `clip-path` on a real iPhone.

## 1. Speeds from distances

Shift = `k × unit`, `k = 1 / distance`. Real ratios look right at once; hand-picked
ones look like floating cut-outs.

```css
.scene { height: 240svh; view-timeline: --s block; }              /* one change */
.pin   { position: sticky; top: 0; height: 100svh; overflow: clip; --u: max(3.6vw, 30px); } /* px floor: vw alone is too little on a phone */
.far { --k: .3; } .rear { --k: 1; } .front { --k: 2; } .near { --k: 6; }   /* neighbours about 2× apart, 3–5 depths */
.pin > * { animation: drift linear both; animation-timeline: --s; animation-range: contain 0% contain 80%; }
@keyframes drift { from { transform: translateX(calc(var(--u) * var(--k) * -1)); } }  /* ends at rest = the marks line up */
```

Full-width layers get spare width ≥ their largest shift on each side
(`left: -20%; width: 140%`).

## 2. A window onto a still scene

The box scrolls, the picture stays. Two neighbours with the same framing become a
before/after wipe driven by ordinary scrolling: no script, no timeline, no pin.

```css
.pane { position: relative; height: 100svh; clip-path: inset(0); }
.pane:last-of-type { height: 130svh; }                            /* the result holds longer */
.pane img { position: fixed; inset: 0; width: 100%; height: 100lvh; object-fit: cover; }
.pane > p { position: absolute; z-index: 1; inset: 0 0 auto; background: var(--bg); } /* the label is the seam */
```

No `transform` or `filter` on an ancestor: it captures the fixed picture.

## 3. From the detail to the whole

- Steps multiply (16 → 8 → 4 → 2 → 1). A straight 16 → 1 spends nearly everything at
  the end. Keyframes no more than 1.45× apart look even; hold 12–18 % at each caption.
- An image pyramid, not one picture enlarged: whole, middle, close. Lay each out at its
  **largest** size and scale it down; scaling up blurs. Fade the closer one out before
  its own edge enters the frame.
- Height 340svh for three stops. Animate `transform` on the pictures themselves, not an
  inherited `--p` (about 1.7× the main-thread work).

## 4. Sheets that hand over

```css
.stack { display: flow-root; --strip: 56px; padding: 0; list-style: none; }   /* without flow-root the last sheet never docks */
.sheet { position: sticky; top: calc(var(--i) * var(--strip)); height: calc(100svh - var(--i) * var(--strip)); margin-bottom: 24svh; overflow: clip; }
@media (max-height: 560px) { .sheet { position: static; height: auto; margin: 0; } }
```

Tops step down **and** heights shrink by the same step, or the finished stack
collapses as it leaves. The name and its value live in the strip that stays visible;
48 px strips on phones; five sheets at most.

## 5. Walking through something long

The base is a native strip (`overflow-x: auto`): phones, short screens, reduced motion
and no-JS keep it. The pinned version sits behind a `.js` class because Tab needs help:

```css
@supports (animation-timeline: view()) { @media screen and (prefers-reduced-motion: no-preference) and (min-width: 761px) and (min-height: 560px) {
  .js .long { height: calc(var(--track) - 100vw + 100svh); view-timeline: --walk block; }  /* 1 px down = 1 px across */
  .js .long .pin { position: sticky; top: 0; height: 100svh; }
  .js .long .strip { overflow: visible; }
  .js .long .track { width: var(--track); animation: walk linear both; animation-timeline: --walk; animation-range: contain 0% contain 100%; }
} }
@keyframes walk { to { transform: translateX(calc(100vw - var(--track))); } }
```
```js
// The browser can't scroll transformed content into view: Tab would focus links off screen.
track.addEventListener('focusin', (e) => { if (!track.getAnimations().length) return;
  const x = e.target.getBoundingClientRect().left - track.getBoundingClientRect().left - innerWidth * .35;
  scrollTo({ top: long.getBoundingClientRect().top + scrollY + Math.max(0, Math.min(x, track.offsetWidth - innerWidth)), behavior: 'instant' }); });
```
