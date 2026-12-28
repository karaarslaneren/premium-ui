# Pictures without photographs: drawn from the product

No photos is not a reason for gradients, blobs, icon tiles or line art. Draw the thing.
Tested functions: `assets/ink.mjs` (`engraveSolid`, `ribbon`, `metal`, `halftone`, `hatch`,
`dim`, `fitBlock`). They return SVG strings or fill a canvas; prerender what doesn't change.

## 1. The technique comes from how the thing is made

Finish the sentence: "this is drawn as ___ because the product is ___". If another trade
could say it, choose again.

| The product is | So it is drawn as | What the technique tells |
| --- | --- | --- |
| hammered, turned, blown, thrown (copper, glass, ceramic) | engraved lines around the form | hammer marks, wall, shine |
| printed or wrapped (fruit, sweets, tickets) | halftone in two inks, one plate slipped | the wrapper it comes in |
| specified and cut (machining, joinery, building) | a standard technical drawing with real dimensions | tolerances, the visitor's own size |
| woven, tiled, knitted | the grid itself, one cell = one knot | how much work it is |
| a word people shout or read on a sign | the word is the picture | nothing to add |

Keep text off the patterned part: compose a plain area for it, and give the phone its own
crop. A scrim over a drawing ruins both.

## 2. Drawn, not clip-art

1. **Real proportions,** written down before the first line (coffee pot: 7,4 cm high, handle 19).
2. **One light** as one vector that every part uses.
3. **Two inks plus the ground.** Where they overlap is the third colour.
4. **Line width carries tone or meaning.** One uniform stroke is what makes line art generic.
5. **A detail only the trade knows:** tinned inside, rivets, unequal segments, a keyway.
6. **A crop that says something:** the handle leaves the screen because it is long.

Check: cover the headline. Can you name the object, its material and where the light is?

## 3. How each one stays good

**Engraving** (`engraveSolid({ cx, cy, profile, tone, rings })`): `profile(t)` gives radius and
height, `tone(nx, ny, nz)` the ink. Lines follow the form and taper at the ends. On a dark
ground width means *light*, on a light one *shadow*: recompute, don't swap colours, and keep
a minimum tone so the outline stays closed.

```js
const jug = (t) => [70 + 45 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 76 * Math.max(0, t - .7), 260 * t];
const ink = (nx, ny, nz) => .85 - .75 * Math.max(0, nx * -.6 + ny * .35 + nz * .72);   // light from the upper left
svg.innerHTML = `<path d="${engraveSolid({ cx: 150, cy: 320, profile: jug, tone: ink, rings: 62 })}"/>`; // viewBox ×10
```

**Halftone** (`halftone(ctx, { x0, y0, x1, y1, cell, angle, tone })`): one canvas per ink, its own
angle (75° and 15°), then multiply the plates once; multiplying as you draw makes mud. Slip one
plate 2–4 px. Cells of 4–6 px, drawn at display size: a resized halftone shimmers.

**Technical drawing** (`hatch`, `dim`): thick to thin about 2:1, 45° hatch, chain-dash axes,
text above the dimension line. Best when the visitor's own numbers redraw it (`high-end.md` §4):
change one input and the shape, the label and one computed value all change. Have a tradesman
check standards before anyone manufactures from it.

**The word as picture** (`fitBlock(box)`): each line fills the measure by the width axis first,
then by size, and lines sit as close as their marks allow, so only a Ş over a Ğ pushes. İ and Ş
make a word about 1,5 em tall: size it from its ink. On a phone turn a short word 90° rather
than shrink it. It is a gimmick if removing the drawing changes nothing in what the word says.

**Woven, knitted, tiled** (`weave(ctx, { cols, rows, cell, color, shape })`): `color(i, j)` returns
the thread of one cell, so a motif is a rule or a small array, and `null` leaves a gap: a hole, a
row not made yet. `shape` is `knot`, `knit` or `tile`. The cell count is real: knots per cm², tiles
per m². Cells ≥ 8 CSS px, or it turns into pixel art; draw at the device's pixel ratio. For a page,
render it once to WebP; keep it live only where the visitor changes the count.

```js
const motif = ['..a..', '.aba.', 'ab.ba', '.aba.', '..a..'], ink = { '.': '#f1e7d2', a: '#8c2f27', b: '#23456b' };
weave(ctx, { cols: 60, rows: 24, cell: 14 * devicePixelRatio, shape: 'knit', color: (i, j) => ink[motif[j % 5][i % 5]] });
```

## 4. Delivery

- **The phone gets its own file,** not a scaled one: line pitch ≥ 3 CSS px, so fewer rings
  (96 → 62) through `<picture>`.
- Weight seen: engraving 32–43 KB gzip as SVG, drawing 9 KB, halftone 7 KB of code against a
  212 KB WebP. Fill halftone dots in batches of ~400; one path with 20.000 took 2 s.
- `role="img"` with an `aria-label` that names the object; `aria-hidden` when the headline
  already says it. Without JavaScript the default drawing is in the HTML.
- A word used as the picture must not fall back to another face: outline it as SVG, or load a
  subset of just its letters under its own family name.
