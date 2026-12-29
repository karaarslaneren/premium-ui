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
| how long it takes, how deep it goes | §6 ruler | no |
| which step does what (route, process) | §7 steps | figure only |

- **Budget pins, not motion.** One pinned scene per page, two at most; the others
  use §2 or §4. Only pinned scenes look dead when the visitor stops: give them
  something the place does by itself (water moves, landscape passes) with a pause
  button if it runs over 5 s, or stop on a readable still.
- Rest position = the conclusion. Browsers without scroll timelines, and reduced
  motion, then show the answer instead of the first frame.
- Check: the first, middle and last stills say three different things, no layer edge
  enters the screen, no text sits on a moving picture without its own ground.

Support and `@supports` pattern: `motion-engine.md` §5. §1, §4–7 ran in
Chrome and in Safari's engine on a Mac; test `position: fixed` inside `clip-path` (§2) on a real iPhone.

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

## 6. The page is the ruler

Time passing (a night of baking) or true scale (an 84 m well), without a pin: row height = minutes or
metres, so a long wait takes long to scroll. The label sticks inside its row; a readout at the
reading line counts along. The shortest row must still hold its text: that sets the scale. Over
~4 screens in total, use a plain list. At least
`var(--line)` of page must come before it and `100svh - var(--line)` after, or the readout is wrong at the ends.

```html
<div class="day"><div class="now" aria-hidden="true"></div><ol>
  <li id="bekleme" style="--min:360"><div><h3><time>22:30</time> Bekleme</h3><p>Dolapta altı saat. Kimse dokunmaz.</p></div></li></ol></div>
```
```css
@property --t { syntax: '<number>'; inherits: true; initial-value: 0; }
.day { --m: .1375rem; --line: 40svh; --from: 1320; --to: 1905; position: relative; } /* minutes: 22:00 → 07:45 */
.day li { scroll-margin-top: calc(var(--line) - 1px); }  /* without -1px a jump reads 04:29 */
.day li > div { position: sticky; top: var(--line); padding-block: .3rem; line-height: 1.3; }
.now { display: none; }
@media (min-width: 22em) { .day li { height: calc(var(--min) * var(--m)); padding-left: 7rem; } }
@supports (animation-timeline: view()) { @media screen and (prefers-reduced-motion: no-preference) and (min-width: 22em) {
  .day { view-timeline: --day block; }
  .now { display: block; position: sticky; top: var(--line); height: 0; z-index: 1;
    --t: var(--to); animation: tick linear both; animation-timeline: --day;
    animation-range: cover calc(100svh - var(--line)) cover calc(100% - var(--line)); } /* value AT the reading line */
  .now::before { counter-reset: h calc(mod(round(down, var(--t) / 60, 1), 24)) m calc(mod(round(down, var(--t), 1), 60));
    content: counter(h, decimal-leading-zero) ':' counter(m, decimal-leading-zero); font-variant-numeric: tabular-nums; display: inline-block; padding: .3rem 0; line-height: 1.3; }
} }
@keyframes tick { from { --t: var(--from); } }
```

## 7. Each step moves its own part of the figure

A marker walks a route, or each step of a process takes its share of 100 squares. No script. One
timeline per step, so texts of different length cause no drift. Name every stop in the figure:
without the feature it shows the final state beside every step.

```css
@supports ((animation-timeline: view()) and (timeline-scope: --a)) { @media screen and (prefers-reduced-motion: no-preference) {
  .tour { timeline-scope: --s2, --s3, --s4; }            /* common parent of figure and steps */
  .tour li { view-timeline: var(--name) block; }         /* style="--name:--s2" */
  .me { animation: linear both; animation-name: me2, me3, me4; animation-timeline: --s2, --s3, --s4;
    animation-composition: add; animation-range: cover 15svh cover 50svh; }
} }
.me { offset-path: path('M40 360 C40 260 160 300 160 220 S300 200 280 120 S120 100 140 40'); offset-distance: 100%; offset-rotate: 0deg; } /* rest = arrived */
@keyframes me2 { from { offset-distance: -35%; } } @keyframes me3 { from { offset-distance: -30%; } } @keyframes me4 { from { offset-distance: -35%; } }
.fig { position: sticky; top: 10svh; height: 80svh; }
.tour li { min-height: 60svh; scroll-margin-top: 30svh; }
@media (max-width: 760px) { .fig { top: 0; height: 42svh; background: var(--bg); z-index: 1; } .tour li { scroll-margin-top: 46svh; } }
```

`cover 15svh cover 50svh` counts from the step's top edge. A link to a step must land past the end of
its range, and the next step below its start.

**Links into a pinned scene** land on its empty first frame. Put the id on a mark at the conclusion:

```css
.scene { position: relative; }
@supports (animation-timeline: view()) { @media screen and (prefers-reduced-motion: no-preference) { .mark { position: absolute; top: calc((100% - 100svh) * .95); } } }
```

## 8. Taken apart, layer by layer

For what is bought by its inside: a floor, insulation, a mattress, window glass, a roof, a sandwich panel. It comes together
as one block and opens while it is scrolled. A drawing with two dozen lines of CSS; the 3D tier (`webgl.md`) only for turned or curved things.

```js
// layers from top to bottom: { name, note, mm, top, left, right (colours), face?: SVG drawn on a 100 × 100 square, laid flat on the top }
function stack(layers, { scale = .45, gap = 46, size = 1.12 } = {}) { // scale: px per mm, one for all, or the drawing lies about thickness
  const W = 86.6 * size, H = 50 * size, x = W + 4; let y = 6, out = '';
  const parts = layers.map((l, i) => { const t = Math.max(1.5, l.mm * scale), at = y; y += t; return { l, i, t, at }; });
  for (const { l, i, t, at } of [...parts].reverse()) out += `<g class="layer" style="--i:${i}"><path fill="${l.left}" d="M${x - W} ${at + H}l${W} ${H}v${t}l${-W} ${-H}z"/><path fill="${l.right}" d="M${x} ${at + 2 * H}l${W} ${-H}v${t}l${-W} ${H}z"/>`
    + `<g transform="matrix(${.866 * size} ${.5 * size} ${-.866 * size} ${.5 * size} ${x} ${at})"><path fill="${l.top}" d="M0 0h100v100H0z"/>${l.face ?? ''}</g>`
    + `<g class="tag"><path d="M${x + W + 2} ${at + H + t / 2}h14" stroke="currentColor"/><text x="${x + W + 21}" y="${at + H + t / 2 - 2}"><tspan class="name">${l.name}</tspan><tspan x="${x + W + 21}" dy="1.25em">${l.note}</tspan></text></g></g>`;
  return `<svg class="stack" viewBox="0 0 343 ${Math.ceil(y + 2 * H + gap * (layers.length - 1) + 6)}" style="--gap:${gap}px" role="img" aria-label="${layers.map((l) => `${l.name}, ${l.note}`).join('; ')}">${out}</svg>`;
}
```
```css
@property --open { syntax: '<number>'; inherits: true; initial-value: 1; } /* 1 = apart: what stands there without scroll timelines, on paper, with less motion */
.stack { display: block; width: 100%; max-width: 520px; overflow: visible; }
.stack .layer { transform: translateY(calc(var(--open) * var(--i) * var(--gap))); }
.stack .tag { opacity: clamp(0, var(--open) * 4 - 3, 1); } /* names come once there is room for them */
.stack text { font: 14px/1 system-ui; fill: currentColor; } .stack .name { font-weight: 650; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  .stack { animation: apart linear both; animation-timeline: view(); animation-range: entry 60% cover 45%; }
} }
@keyframes apart { from { --open: 0; } to { --open: 1; } }
```

```js
document.querySelector('#kat').innerHTML = stack([
  { name: 'Meşe parke', note: '14 mm', mm: 14, top: '#b9773f', left: '#8f5829', right: '#a3672f', face: '<path d="M0 33h100M0 66h100" stroke="#7d4a22"/>' },
  { name: 'Şap', note: '50 mm, ısıyı tutar', mm: 50, top: '#c9c4b9', left: '#98938a', right: '#b0aba1' },
]);
```

- **One scale for every thickness.** A 2 mm layer stays a hair line; if it matters, the note says so. Draw it fat and the
  buyer who knows the trade stops believing the rest. The sum in the headline is the sum of the layers ("22 santim").
- `face` is what makes it this product: planks, a heating pipe, springs, the weave. Without it these are coloured tiles.
- Light from one side: `top` lightest, `right` between, `left` darkest, in the material's own colour.
- The note says what the layer does for them ("ısıyı tutar"), not its trade name. Four to seven layers.
- It stands open without scrolling: on the first screen, on paper, with less motion, in a browser without scroll
  timelines. So nothing is lost there, and nobody waits for it.
- Two products side by side, both open: the cheaper one simply lacks two layers. That explains the price without a word.
