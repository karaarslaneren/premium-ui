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
| sewn (shirts, curtains, cushions) | the cloth: folds, threads, stitches (§3e) | what it feels like |
| joined of wood (doors, tables, floors) | board by board, grain along each (§3f) | how it is put together |
| thrown and glazed (cups, bowls, vases) | its profile, throwing marks, running glaze (§3g) | the hand and the kiln |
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

## 3b. A catalogue without photos: one function per kind

Seventy parts, tiles, mouldings or bottles: don't draw seventy pictures or reuse one icon. Write one
function per *kind*, fed by the item's own numbers, so 60 mm and 72 mm look different because they are.

```js
const f = (n) => +n.toFixed(1), ring = (cy, r, c) => `<circle class="${c}" cx="100" cy="${cy}" r="${f(r)}"/>`;
const dim = (w, y, t) => `<path class="o" d="M${f(100 - w / 2)} ${y - 5}v10M${f(100 + w / 2)} ${y - 5}v10M${f(100 - w / 2)} ${y}h${f(w)}"/><text x="100" y="${y + 17}">${t}</text>`;
const kinds = { // real mm × one factor per kind: items of a kind compare, the drawing fills its box
  bearing: ({ inner, outer }) => { const R = outer, r = inner, m = (R + r) / 2, ball = (R - r) * .24, n = Math.floor(2.5 * m / ball); // drawn at 2:1, so mm = radius
    const balls = Array.from({ length: n }, (_, i) => `<circle class="dark" cx="${f(100 + m * Math.cos(i / n * 6.283))}" cy="${f(86 + m * Math.sin(i / n * 6.283))}" r="${f(ball)}"/>`).join('');
    return ring(86, R, 'body') + ring(86, R - (R - r) * .2, 'hole') + balls + ring(86, r + (R - r) * .2, 'body') + ring(86, r, 'hole') + dim(inner * 2, 176, `iç ${inner} mm`); },
  wheel: ({ d }) => ring(86, d * 1.4, 'dark') + ring(86, d * 1.4 - 9, 'body') + ring(86, 8, 'hole') + dim(d * 2.8, 176, `${d} mm`),
};
const draw = (item) => `<svg class="part" viewBox="0 0 200 200" aria-hidden="true">${kinds[item.kind](item)}</svg>`; // the name stands beside it
```
```css
.part { --state: #d9dedb; stroke: currentColor; stroke-width: 2; }        /* thick outline, thin dimension: about 2:1 */
.part .body { fill: var(--state); } .part .hole { fill: Canvas; } .part .dark { fill: currentColor; stroke: none; }
.part .o { fill: none; stroke-width: 1; } .part text { font: 13px system-ui; fill: currentColor; stroke: none; text-anchor: middle; }
.fits .part { --state: #9bd3ae; }                                         /* one variable colours the whole family */
```

- Draw the detail that decides (the number of holes, the groove count), and leave out the rest.
- Two items that look the same in the drawing but aren't: put the deciding number on it.
- Compare look-alikes side by side at **one** scale. Say once on the page that these are drawings to size.

## 3c. The way there: a sketch map (kroki)

An embedded map shows a pin among three hundred others, weighs more than the page and sets cookies. The drawing on the back
of a Turkish business card shows what a person would say on the phone: the metro, the bakery, the green door.

```js
// A sketch map: streets as lines through points, places beside them. Units are metres from a corner you choose; y grows southwards.
function sketch({ width, height, streets, marks, here, walk }) {
  const line = (p) => 'M' + p.map(([x, y]) => `${x} ${y}`).join('L'), u = width / 343; // u: one screen pixel on a 375 phone, in metres
  const text = (t, x, y, cls = '', anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${14 * u}">${t}</text>`;
  const roads = streets.map((s) => `<path class="edge" d="${line(s.path)}" stroke-width="${s.wide + 3 * u}"/>`).join('') + streets.map((s) => `<path class="road" d="${line(s.path)}" stroke-width="${s.wide}"/>`).join('');
  const names = streets.filter((s) => s.name).map((s, i) => `<path id="yol-${i}" d="${line(s.label ?? s.path)}" fill="none"/><text class="street" font-size="${13 * u}" dy=".35em"><textPath href="#yol-${i}" startOffset="${s.at ?? 50}%" text-anchor="middle">${s.name}</textPath></text>`).join('');
  const places = marks.map((m) => `<g class="mark" transform="translate(${m.x} ${m.y})"><g transform="scale(${u})">${m.draw}</g></g>${text(m.name, m.x + (m.dx ?? 0) * u, m.y + (m.dy ?? 26) * u, 'place', m.anchor ?? 'middle')}`).join('');
  return `<svg class="sketch" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="kroki-tarif">${roads}${names}<path class="walk" d="${line(walk.path)}" stroke-width="${3.5 * u}" stroke-dasharray="${7 * u} ${6 * u}"/>${places}<g transform="translate(${here.x} ${here.y}) scale(${u})"><path class="pin" d="M0 0L-13 -22A15 15 0 1 1 13 -22z"/></g>${text(here.name, here.x + (here.dx ?? 0) * u, here.y + (here.dy ?? 20) * u, 'here', here.anchor ?? 'middle')}</svg>`;
}
const metres = (path) => path.slice(1).reduce((t, [x, y], i) => t + Math.hypot(x - path[i][0], y - path[i][1]), 0);
const onFoot = (path) => Math.max(1, Math.round(metres(path) / 75)); // minutes at a calm 75 m a minute
const turns = (path) => path.slice(2).map(([x, y], i) => { // what the words must say, in order: 'sağ', 'sol', or '' for a bend that is no turn
  const [a, b] = [path[i], path[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [x - b[0], y - b[1]], angle = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI;
  return Math.abs(angle) < 35 ? '' : angle > 0 ? 'sağ' : 'sol'; }).filter(Boolean);
```
```css
.sketch { display: block; width: 100%; max-width: 520px; }
.sketch path { stroke-linejoin: round; stroke-linecap: round; } .sketch .edge { stroke: var(--line); fill: none; } .sketch .road { stroke: var(--surface); fill: none; }
.sketch .walk { stroke: var(--accent); fill: none; } .sketch .pin { fill: var(--accent); }
.sketch text { fill: var(--ink); } .sketch .street { fill: var(--muted); } .sketch .here { font-weight: 700; }
```

```js
const way = [[60, 330], [60, 215], [190, 215], [190, 95]]; // metres
document.querySelector('#kroki').innerHTML = sketch({ width: 300, height: 360, walk: { path: way },
  streets: [{ name: 'Çınar Caddesi', path: [[-10, 215], [310, 215]], wide: 20, at: 82 }, { path: [[60, 370], [60, -10]], wide: 14 }, { path: [[190, 215], [190, -10]], wide: 12 }],
  marks: [{ name: 'Fırın', x: 88, y: 188, dy: -22, draw: '<path d="M-15 8a15 11 0 0 1 30 0z" fill="#c58a3a"/>' }], here: { name: 'Atölye', x: 204, y: 95, dx: 20, dy: -10, anchor: 'start' } });
```

- **The words come from the path,** not from memory: `turns(way)` gives right and left, `onFoot(way)` the minutes. The first
  draft of this example said "sola" and "dört dakika"; the path said right, and five.
- The directions stand beside it as text (`id="kroki-tarif"`, the drawing's name for screen readers), then "Yol tarifi" to the maps app.
- Start where people arrive: the stop, the car park, the square. Two to four landmarks that will still be there in five years, each a
  small drawing of its own; only streets that are walked or crossed.
- Distances may be bent a little so that it fits, turns and sides never. Corners are taken from a real map, in metres.
- North needn't be up: the way in leads upwards, as one walks it. Then no compass.
- Check: give it to somebody who has never been there, and ask on which side the door is.

## 3d. What is there now, what comes next: a season strip

Greengrocer, farm shop, fishmonger, boat trips, a nursery, a hotel in the mountains. "Mevsiminde" is a claim; twelve
months drawn as bars show it, and tell people when to come back.

```js
// goods: [{ name, from: '11-10', to: '03-20', peak?: ['12-15', '02-10'], colour }], MM-DD, both days included; a season may run over the new year
const dayOf = (md) => { const [m, d] = md.split('-').map(Number); return [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d - 1; }; // 29 February counts as 1 March: a drawing, not a ledger
const within = (d, a, b) => (a <= b ? d >= a && d <= b : d >= a || d <= b);
function season(good, md) { // where this good stands today
  const d = dayOf(md), a = dayOf(good.from), b = dayOf(good.to), ahead = (x) => (x - d + 365) % 365;
  if (!within(d, a, b)) return { state: 'off', days: ahead(a) };
  const left = ahead(b), peak = good.peak?.map(dayOf); return { state: peak && within(d, ...peak) ? 'peak' : left <= 14 ? 'ending' : (d - a + 365) % 365 < 14 ? 'new' : 'on', days: left };
}
const spans = (from, to, s = 0) => { const a = (dayOf(from) - s + 365) % 365, b = (dayOf(to) - s + 365) % 365; return a <= b ? [[a, b + 1]] : [[a, 365], [0, b + 1]]; };
function yearChart(goods, md, { width = 343, row = 34, label = 92 } = {}) {
  const month = (+md.slice(0, 2) + 10) % 12, s = dayOf(`${month + 1}-1`); // begins one month back, not in January: what comes next lies to the right of today
  const x = (d) => label + d / 365 * (width - label), h = 24 + goods.length * row, now = x((dayOf(md) - s + 365) % 365 + .5), bar = (s, y, tall, fill, o) => s.map(([a, b]) => `<rect x="${x(a).toFixed(1)}" y="${y}" width="${(x(b) - x(a)).toFixed(1)}" height="${tall}" fill="${fill}" opacity="${o}"/>`).join('');
  return `<svg viewBox="0 0 ${width} ${h}" fill="currentColor" role="img" aria-label="${goods.map((g) => `${g.name}: ${g.say}`).join('; ')}">${Array.from({ length: 12 }, (_, i) => 'OŞMNMHTAEEKA'[(month + i) % 12]).map((m, i) => `<text x="${x((i + .5) * 365 / 12)}" y="12" font-size="13" text-anchor="middle" opacity=".7">${m}</text>`).join('')}`
    + goods.map((g, i) => { const y = 24 + i * row, on = season(g, md).state !== 'off'; return `<text x="0" y="${y + 18}" font-size="16" font-weight="${on ? 650 : 400}">${g.name}</text>${bar(spans(g.from, g.to, s), y + 6, 14, g.colour, .38)}${g.peak ? bar(spans(...g.peak, s), y + 3, 20, g.colour, 1) : ''}`; }).join('')
    + `<path d="M${now.toFixed(1)} 16V${h}" stroke="currentColor" stroke-width="1.5"/></svg>`;
}
```

```js
document.querySelector('#mevsim').innerHTML = yearChart([
  { name: 'Portakal', from: '11-10', to: '04-10', peak: ['12-15', '02-15'], colour: '#e07a10', say: 'Kasım-Nisan' },
  { name: 'Çilek', from: '03-26', to: '06-20', peak: ['04-20', '05-31'], colour: '#c9213c', say: 'Mart-Haziran' },
], '12-30');
```

- **The headline is today's answer,** from `season`: "Bu hafta portakal en tatlı zamanında", "Zeytinin son 11 günü". The strip is the proof under it.
- It begins a month back and runs on from today. A calendar from January shows on 30 December everything that comes on the far left.
- Each bar in the colour of the thing itself; full colour is the best time, pale is "there is some".
- Off season is said too, with the day: "Çilek 86 gün sonra". That sentence is why somebody comes back; offer to tell them.
- The dates come from the grower or the boat's owner, for this place. A week early or late is normal: "aşağı yukarı" under the strip.
- Six to ten rows, sorted by when they start. The same dates feed the shop (what can be ordered) and the opening hours of a season.
- The day comes from the server or `Intl` in Istanbul (`interaction.md` §6), never typed in.

## 3e. Sewn things: the cloth, not the outline

Shirts, dresses, curtains, cushions, bags. A flat fill inside an even outline is the drawing two test shops ended up with, and
the first thing named as machine-made. Three layers turn it into linen: folds, the threads over them, the stitching on top.

```js
// A sewn thing: outline, then folds (shade and light), the weave over them, then seams and stitches. Paths are SVG path data
function cloth({ id, box: [w, h], outline, colour, shade = [], light = [], seams = [], stitches = [], over = '', weave = 1, name }) { // id: unique on the page; weave: 0 none, 1 linen, .4 cotton
  const thread = (n, f, seed) => `<feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 -.62" result="${n}"/>`;
  const all = (list, width, dash = '') => list.map((d) => `<path d="${d}" stroke-width="${width}"${dash && ` stroke-dasharray="${dash}"`}/>`).join(''), area = `<path d="M0 0h${w}v${h}H0z"`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}"><defs><clipPath id="${id}-c"><path d="${outline}"/></clipPath><filter id="${id}-f" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="${w / 95}"/></filter>
<filter id="${id}-w" x="0" y="0" width="1" height="1">${thread('a', '.035 .9', 4)}${thread('b', '.9 .035', 9)}<feMerge><feMergeNode in="a"/><feMergeNode in="b"/></feMerge></filter></defs>
<path d="${outline}" transform="translate(${w * .012} ${h * .014})" opacity=".3" filter="url(#${id}-f)"/><g clip-path="url(#${id}-c)">${area} fill="${colour}"/>
<g fill="none" stroke-linecap="round" filter="url(#${id}-f)"><g stroke="#000" opacity=".2">${all(shade, w / 45)}</g><g style="stroke: color-mix(in oklab, ${colour}, #fff 30%)" opacity=".8">${all(light, w / 40)}</g></g>${weave ? `${area} filter="url(#${id}-w)" opacity="${.55 * weave}"/>` : ''}</g>
<g fill="none" stroke="#000" stroke-opacity=".72" stroke-linecap="round" stroke-linejoin="round"><path d="${outline}" stroke-width="1.1"/>${all(seams, .8)}${all(stitches, .6, '3 2.4')}${over}</g></svg>`;
}
```

```js
const shirt = { box: [300, 340], outline: 'M113 24C104 28 82 34 68 43C58 50 52 72 46 104C40 138 34 168 31 196C39 201 53 204 63 203C68 178 74 150 84 122C87 160 85 214 80 312C104 320 128 317 151 319C176 321 200 316 221 311C216 230 214 170 217 121C227 150 232 178 237 203C248 204 260 201 269 195C265 164 259 134 253 102C247 72 243 51 232 43C218 34 198 28 188 23C178 37 124 38 113 24Z',
  shade: ['M88 120C96 168 90 230 96 312', 'M212 118C204 160 212 220 202 312'], light: ['M103 130C108 180 102 240 106 312', 'M134 90C130 160 136 240 131 312'],
  seams: ['M145 40C146 130 144 230 145 318M158 39C158 130 157 230 158 318'], stitches: ['M82 306C128 313 176 314 219 305'], over: [84, 126, 168, 210, 252].map((y) => `<circle cx="151" cy="${y}" r="3.6" fill="#fff" fill-opacity=".5"/>`).join('') };
document.querySelector('#gomlek').innerHTML = cloth({ ...shirt, id: 'gomlek-civit', colour: '#3d5a80', name: 'Keten gömlek, çivit' });
```

A quilt is the same cloth, puffed along its stitching: every seam comes back in `shade` and, a little smaller, in `light`. Its rose from two lines, as many petals as this maker sews:

```js
const at = (r, a, x = 150, y = 180) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
const petals = (n, r1, r2) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, w = 2.9 / n, m = (r1 + r2) * .55; return `M${at(r1, a)}C${at(m, a - w)} ${at(r2 * .96, a - w * .7)} ${at(r2, a)}C${at(r2 * .96, a + w * .7)} ${at(m, a + w)} ${at(r1, a)}`; }).join('');
const wave = (r, high, n) => `M${Array.from({ length: n * 8 }, (_, i) => at(r + high * Math.abs(Math.sin(i * Math.PI / 8)), i / (n * 8) * 6.2832)).join('L')}z`;
const rose = { shade: [petals(12, 34, 78), wave(92, 14, 12)], light: [petals(12, 38, 74), wave(88, 14, 12)], seams: [petals(12, 34, 78), petals(12, 16, 32), wave(92, 14, 12)], stitches: [petals(12, 30, 82), wave(96, 14, 12)], weave: 0 };
```

- **The outline is never symmetrical or straight:** one hem point 3 px lower, a sleeve that hangs a little wider. Ruler lines are what gives it away.
- Folds start where the cloth is held (shoulder, armpit, button) and run down; each dark one has a light one beside it, on the side of the light.
- Stitches and seams where this maker puts them: the double line at the hem, the pocket, the buttons as many as there are. Ask, or look at one piece.
- `weave` 1 is linen, .4 cotton, 0 leather or felt. Changing the colour is one argument, so every choice of "Colour and size" has its picture.
- What the filters cost, and when to make a picture of it: §4.
- It stays a drawing: say so beside it, and ask for the photo (§3 of `art-direction.md`, `.slot`).

## 3f. Wood: every board its own

Doors, kitchens, tables, parquet, boxes. A brown rectangle is a colour; grain that runs the right way says a joiner drew it.

```js
// One board: grain that runs along it, a cathedral where the log was cut through its middle, an edge that catches light. seed: another number for every board, or they look printed
function board({ id, x, y, w, h, colour, seed = 1, flat = .5, along = w > h ? 'x' : 'y' }) { // flat: 0 straight grain (quarter-sawn), 1 tall arches
  const L = along === 'x' ? w : h, T = along === 'x' ? h : w, rnd = (n) => { const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  const mid = T * (.32 + .36 * rnd(1)), wide = T * .44 * flat, deep = .55 + .3 * rnd(2), wob = (n, much = .03) => (rnd(n) - .5) * T * much; let lines = '';
  for (let off = T * .03, i = 0; off < T; off += T * (.035 + .05 * rnd(i + 40)), i++) if (Math.abs(off - mid) > wide * (flat > .6 ? 1.5 : 1)) lines += `M0 ${off + wob(i)}C${L * .3} ${off + wob(i + 9)} ${L * .65} ${off + wob(i + 19)} ${L} ${off + wob(i + 29)}`;
  const arches = Math.round(wide / T * 16); // nested, open to one end, as the saw meets the year rings
  for (let k = 1; k <= arches * (flat > .6 ? 1.5 : 1); k++) { const half = wide * k / arches * (.93 + .14 * rnd(k + 60)), tip = L * (deep + .22 - deep * 1.05 * k / arches + .05 * rnd(k + 70)), m = mid + wob(k + 80, .05), near = tip + (L - tip) * .3;
    lines += `M${L} ${m - half}C${near} ${m - half * .86} ${tip + L * .02} ${m - half * .3} ${tip} ${m}C${tip + L * .02} ${m + half * .3} ${near} ${m + half * .86} ${L} ${m + half}`; }
  const turn = along === 'x' ? '' : ` transform="matrix(0 1 1 0 0 0)"`, f = along === 'x' ? '.006 .55' : '.55 .006';
  return `<g transform="translate(${x} ${y})"><defs><filter id="${id}-p" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .09  0 0 0 0 .03  0 0 0 2 -.85"/></filter><clipPath id="${id}-c"><path d="M0 0h${w}v${h}H0z"/></clipPath></defs>
<path d="M0 0h${w}v${h}H0z" fill="${colour}"/><g clip-path="url(#${id}-c)"><g fill="none" stroke="#2a1405" stroke-opacity=".26"${turn}><path d="${lines}" stroke-width="${Math.max(.6, T / 90)}"/></g><path d="M0 0h${w}v${h}H0z" filter="url(#${id}-p)" opacity=".42"/></g>
<path d="M.5 ${h}V.5H${w}" fill="none" stroke="#fff" stroke-opacity=".45"/><path d="M${w - .5} 0V${h - .5}H0" fill="none" stroke="#000" stroke-opacity=".5"/></g>`;
}
```

```js
const door = (id, colour) => { const s = (n, o) => board({ id: `${id}-${n}`, colour, seed: n + id.length * 7, flat: 0, ...o });
  return `<svg viewBox="0 0 160 300" role="img" aria-label="Çerçeveli dolap kapağı">${s(1, { x: 0, y: 0, w: 34, h: 300 })}${s(2, { x: 126, y: 0, w: 34, h: 300 })}${s(3, { x: 34, y: 0, w: 92, h: 40 })}${s(4, { x: 34, y: 260, w: 92, h: 40 })}${s(5, { x: 34, y: 40, w: 92, h: 220, flat: 1 })}</svg>`; };
document.querySelector('#kapak').innerHTML = door('kapak', '#c99a62');
```

- **The grain runs along the piece, and pieces meet as they are joined:** uprights full height, crosspieces between them, the panel
  inside. One texture over the whole door is what printed foil looks like, and foil is a fair answer too: then say "folyo kapak".
- Arches (`flat: 1`) on wide panels and some boards, straight grain on narrow parts. In a floor mix them, about one in three with arches.
- Every board another `seed` and a colour a shade apart. Two alike side by side are seen at once.
- Colour from the finished piece, after oiling: walnut `#7a4b2c`, oak `#c99a62`, ash and maple `#e3c795` are starting points only.
- Light from one side: the top and left edge bright, the others dark. The same light for the handle and the shadow.
- Dimensions in the drawing's own unit (1 = 2 mm or so), one scale for every door on the page.
- What the filters cost, and when to make a picture of it: §4.

## 3g. Pots, cups, bowls: from the profile

One line, foot to rim, is all a potter needs to draw, and all this function needs: `[radius, height]` in millimetres, measured
on the piece with a ruler. Throwing marks, bare foot, running glaze and light come from the way it is made.

```js
// The space a pot needs, in mm: what the shelf and the real-size view ask for. foot: from the lower edge up to where it stands
function potBox(profile, handle, pad = 4) {
  const top = Math.max(...profile.map(([, y]) => y)), R = Math.max(...profile.map(([r]) => r)), up = pad + profile.at(-1)[0] * .16, down = pad + profile[0][0] * .16, out = handle ? (handle.out ?? R * .7) + 6 : 0;
  return { top, R, up, W: R * 2 + pad * 2 + out, H: top + up + down, cx: pad + R, w: R * 2 + pad * 2 + out, h: top + up + down, foot: pad + profile[0][0] * .1 };
}
// A thrown pot: profile as [radius, height] from foot to rim; glaze runs down and breaks at the edges, the clay stays bare at the foot. glaze === clay: unglazed, no shine
function pot({ id, profile, clay, glaze, bare = .12, name, seed = 3, handle }) { // handle: { from, to, out, thick } in mm: where it leaves the wall, where it returns, how far it stands out
  const { top, R, W, H, cx, up } = potBox(profile, handle), Y = (y) => up + top - y, tilt = .16, p = [...profile];
  const flow = (q) => q.map(([x, y], i) => { if (!i) return `${x} ${y}`; const a = q[i - 2] ?? q[i - 1], b = q[i - 1], c = q[i + 1] ?? q[i]; return `C${b[0] + (x - a[0]) / 6} ${b[1] + (y - a[1]) / 6} ${x - (c[0] - b[0]) / 6} ${y - (c[1] - b[1]) / 6} ${x} ${y}`; }).join(''); // one smooth line through the points
  const side = (s, list) => flow(list.map(([r, y]) => [cx + s * r, Y(y)]));
  const wall = (y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const [a, b] = p[i - 1], [c, d] = p[i]; return a + (c - a) * (y - b) / (d - b || 1); } return p.at(-1)[0]; };
  const [r0, y0] = p[0], [r1, y1] = p.at(-1), body = `M${side(-1, p)}A${r1} ${r1 * tilt} 0 0 1 ${cx + r1} ${Y(y1)}${side(1, [...p].reverse()).replace(/^[^C]+/, '')}A${r0} ${r0 * tilt} 0 0 1 ${cx - r0} ${Y(y0)}z`;
  const rnd = (n) => { const v = Math.sin(seed * 91.7 + n * 47.3) * 9999; return v - Math.floor(v); }, line = Y(top * bare),
    edge = Array.from({ length: 12 }, (_, i) => [W * (11 - i) / 11, line + (rnd(i) ** 2 * top * .09 - top * .02)]), run = `M0 0H${W}L${flow(edge)}z`; // the glaze runs, a few drops farther than the rest
  let rings = ''; for (let i = 1; i < 26; i++) { const y = top * i / 26 + rnd(i) * 3; rings += `<path d="M${cx - R - 4} ${Y(y)}A${R + 4} ${(R + 4) * tilt} 0 0 0 ${cx + R + 4} ${Y(y)}" stroke-opacity="${(.05 + .13 * rnd(i + 9)) * (.35 + 1.1 * rnd(83))}"/>`; }
  let arm = ''; if (handle) { const { from, to, out = R * .7, thick = 9 } = handle, a = wall(from) - 3, b = wall(to) - 3, d = `M${cx + a} ${Y(from)}C${cx + R + out * 1.25} ${Y(from) - 6} ${cx + R + out * 1.1} ${Y(to) + 4} ${cx + b} ${Y(to)}`, line = (w, c, o = 1, dx = 0) => `<path d="${d}" transform="translate(${dx} 0)" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
    arm = line(thick + 1.4, '#000', .45) + line(thick, glaze) + line(thick * .45, '#000', .22, thick * .22) + line(thick * .22, '#fff', .3 + .25 * rnd(80), -thick * .2); }
  return `<svg viewBox="0 0 ${W} ${H}" style="overflow: visible" role="img" aria-label="${name}"><defs><clipPath id="${id}-b"><path d="${body}"/></clipPath><clipPath id="${id}-g"><path d="${run}"/></clipPath>
<linearGradient id="${id}-l"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".2" stop-color="#000" stop-opacity=".04"/><stop offset=".34" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
<filter id="${id}-n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .02  0 0 0 3 -1.9"/></filter><filter id="${id}-s" x="-.5" y="-1" width="2" height="3"><feGaussianBlur stdDeviation="${R / 12}"/></filter></defs>
<ellipse cx="${cx + R * .16}" cy="${Y(0) + r0 * tilt * .9}" rx="${r0 * 1.25}" ry="${r0 * .2}" opacity=".4" filter="url(#${id}-s)"/>
${arm}<g clip-path="url(#${id}-b)"><path d="M0 0h${W}v${H}H0z" fill="${clay}"/><g clip-path="url(#${id}-g)"><path d="M0 0h${W}v${H}H0z" fill="${glaze}"/></g>${clay === glaze ? '' : `<path d="${run}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.4"/>`}<g fill="none" stroke="#000">${rings}</g><path d="M0 0h${W}v${H}H0z" filter="url(#${id}-n)" opacity=".5"/><path d="M0 0h${W}v${H}H0z" fill="url(#${id}-l)"/>
${clay === glaze ? '' : `<path d="M${side(-1, p.slice(1).map(([r, y]) => [r * .62, y]))}" fill="none" stroke="#fff" stroke-opacity="${.3 + .35 * rnd(81)}" stroke-width="${R / (22 - 13 * rnd(82))}" stroke-linecap="round" filter="url(#${id}-s)"/>`}</g>
<ellipse cx="${cx}" cy="${Y(y1)}" rx="${r1}" ry="${r1 * tilt}" fill="${glaze}"/><ellipse cx="${cx}" cy="${Y(y1) + 1.5}" rx="${r1 - 5}" ry="${(r1 - 5) * tilt}" fill="url(#${id}-l)"/><ellipse cx="${cx}" cy="${Y(y1) + 1.5}" rx="${r1 - 5}" ry="${(r1 - 5) * tilt}" fill="#000" fill-opacity=".42"/><ellipse cx="${cx}" cy="${Y(y1)}" rx="${r1 - 1}" ry="${(r1 - 1) * tilt}" fill="none" stroke="${clay}" stroke-width="1.8"/></svg>`;
}
```

```js
document.querySelector('#fincan').innerHTML = pot({ id: 'fincan', profile: [[30, 0], [44, 14], [50, 60], [48, 96]], clay: '#b98a5e', glaze: '#e9e3d3', name: 'Fincan, 96 mm, kırık beyaz sır' });
```

- Measured, not guessed: four to seven points where the wall changes direction. Then a row of cups differs as the real ones do, and
  all stand on one shelf at one scale (`interaction.md` §7 for the real size).
- Another `seed` for each piece: the glaze ran differently on every one. That is the reason to buy it by hand, so the drawing says it.
- Glaze in its fired colour, `clay` in the colour of the bare foot. The rim shows the clay too, where the glaze thins.
- A cup's handle: `handle: { from: 84, to: 22, out: 30, thick: 11 }` in millimetres, measured, and different from cup to cup. Spouts and lids are paths of your own, with the light from the left.
- `potBox(profile, handle)` gives the width, height and foot of the drawing for the shelf (§3h) and the real-size view.
- Copper, glass, turned wood: engraved lines (§3) say more than this shine does.
- A drawing beside a price says that it is one, and what differs ("Sırın akışı her parçada başka").

## 3h. The shelf is the stock

For the maker of single pieces (ceramics, candles, spoons, jars, bottles): not a grid of equal squares but the shelf itself. All at
one scale, so a cup is small beside a vase; what is sold leaves its mark on the board, and that says "each only once" better than a badge.

```js
// pieces: [{ id, draw: '<svg …>', w, h, foot (mm, from potBox, or measured on the photo), name, price, sold?: '29 Ara' }]. Written into the HTML once, by the server or while building: the shelf stands there without JavaScript
const shelfHTML = (pieces) => `<div class="shelves"><ul class="shelf">${pieces.map((p) => `<li style="--w:${p.w};--foot:${p.foot ?? 0}">${p.sold
  ? `<span class="gone"></span><p>${p.name}<br>gitti, ${p.sold}</p>`
  : `<a href="#${p.id}"><span class="piece">${p.draw}</span><p>${p.name}<br><b>${p.price}</b></p></a>`}</li>`).join('')}</ul></div>`;
```
```css
.shelves { container-type: inline-size; } /* --u: one millimetre of the shelf. 1150 mm of it fit a desk, 480 a phone */
.shelf { --u: calc(100cqw / 1150); --words: 62px; list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; row-gap: 34px; align-items: flex-end; }
@container (max-width: 640px) { .shelf { --u: calc(100cqw / 480); } }
.shelf li { flex: 1 0 calc((var(--w) + 34) * var(--u)); position: relative; text-align: center; } .shelf a { color: inherit; text-decoration: none; display: block; }
.shelf li::before { content: ''; position: absolute; inset: auto 0 calc(var(--words) - 10px); height: 40px; background: linear-gradient(#d8b283 0 19px, #a5733f 19px, #80552a 30px, #0005 30px, #0000); } /* each piece brings its bit of board: 19 px seen from above, then the front edge and its shadow */
.piece { display: block; position: relative; width: calc(var(--w) * var(--u)); margin: 0 auto calc(20px - var(--foot) * var(--u)); } .piece > * { display: block; width: 100%; height: auto; transition: transform .25s; }
.shelf p { position: relative; box-sizing: border-box; height: var(--words); margin: 0; padding-top: 10px; font-size: .9375rem; line-height: 1.3; }
.gone { display: block; position: relative; width: calc(var(--w) * .5 * var(--u)); height: 9px; margin: 0 auto 13px; border-radius: 50%; background: #0000001f; } .gone + p { opacity: .7; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { .shelf a:hover .piece > * { transform: translateY(-5px); } }
```
```js
const piece = (id, o) => ({ id, ...o, ...potBox(o.profile, o.handle), draw: pot({ id, ...o }) }); // { profile, handle, clay, glaze, seed, name, price, sold }
document.querySelector('#raf').innerHTML = shelfHTML(goods.map((o, i) => piece(`parca-${i + 1}`, o))); // while building: write the result into the page
```

- `pieces` comes from `pot` (§3g), cloth or cut-out photos of the real pieces taken from the same height: `w` and `h` in millimetres, measured. With photos it is better still:
  `foto/12.png` for piece 12, cut out, all taken from the same height and distance; `w`, `h` stay the measured ones, so the scale holds.
- The headline counts: "Rafta 7 parça var, 2'si dün gitti". The numbers come from the list.
- **Somebody has to take them off.** After market day the owner ticks what is gone on the phone (`recipes.md` "The owner adds it from the phone"); "Ayırttım" holds until a day that is written there.
- A gone piece stays about two weeks, is no link, and says when it went. Then the shelf closes up. More than a third gone looks like a shop
  that is closing: show fewer.
- The words under the board have two lines at most (`--words`): name, price. Everything else is on the piece's own page.
- The board in the shop's real wood and colour, in one drawing with the pieces: same light, same view from slightly above.
- It is a list for a screen reader, in order; the drawing's `aria-label` carries the measure ("Fincan, 96 mm"). Filters (`assets/filter.js`) from twenty pieces on.

## 3i. Bread: crust, flour, and the cut that opened

For a bakery's first screen until the photo comes. A brown oval with three lines is an icon; what says "baked this morning" is the
crust getting darker towards the edge, flour lying in patches, and the cut with one lip lifted.

```js
// A baked loaf from above: outline, crust that darkens to the edge, flour, and the cuts that opened in the oven. cuts: [x, y, length, width, degrees] in the box
function loaf({ id, box: [w, h], outline, cuts = [], crust = ['#d9964a', '#a9581f', '#5f2a0e'], crumb = '#f0cf95', flour = .5, seed = 3, name }) {
  const rnd = (n) => { const v = Math.sin(seed * 57.3 + n * 113.7) * 9341; return v - Math.floor(v); }, all = `<path d="M0 0h${w}v${h}H0z"`;
  const ear = ([x, y, len, wide, deg], i) => { const l = len / 2, a = wide * (.85 + .3 * rnd(i)), b = wide * .55, k = (n) => (rnd(i * 9 + n) - .5) * wide * .35; // one lip lifts (the ear), the other stays flat
    const top = `M${-l} 0C${-l * .5} ${-a + k(1)} ${l * .4} ${-a + k(2)} ${l} 0`, open = `${top}C${l * .5} ${b + k(3)} ${-l * .4} ${b + k(4)} ${-l} 0z`;
    let torn = ''; for (let j = 0, n = Math.round(len / 4); j < n; j++) { const p = l * (-.86 + 1.72 * (j + rnd(j + i * 40) * 1.6) / n), s = Math.max(0, 1 - (p / l) ** 2), from = -a * s * (.7 - .5 * rnd(j + 60 + i)), to = b * s * (.75 - .9 * rnd(j + 90 + i)); torn += `M${p} ${from}q${3 * rnd(j) + 1} ${(to - from) * .5} ${4 * rnd(j + 7) - 1} ${to - from}`; } // threads of crumb, no two alike
    const lip = `${top}C${l * .4} ${-a * .72 + k(2)} ${-l * .5} ${-a * .5 + k(1)} ${-l} 0z`; // the ear: thick in the middle, nothing at the ends
    return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="${open}" fill="${crumb}"/><path d="${open}" fill="url(#${id}-o)"/><path d="${torn}" fill="none" stroke="${crust[1]}" stroke-opacity=".45" stroke-width="1.1"/><path d="${lip}" fill="${crust[2]}"/><path d="${lip}" transform="translate(0 ${-wide * .07})" fill="${crust[1]}"/><path d="${top}" transform="translate(0 ${-wide * .07})" fill="none" stroke="#ffe2ad" stroke-opacity=".55" stroke-width="${wide * .05}" stroke-linecap="round"/></g>`; };
  return `<svg viewBox="0 0 ${w} ${h}" style="overflow: visible" role="img" aria-label="${name}"><defs><clipPath id="${id}-c"><path d="${outline}"/></clipPath>
<radialGradient id="${id}-g" cx=".42" cy=".34" r=".72"><stop offset="0" stop-color="${crust[0]}"/><stop offset=".6" stop-color="${crust[1]}"/><stop offset="1" stop-color="${crust[2]}"/></radialGradient><linearGradient id="${id}-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${crust[1]}" stop-opacity=".75"/><stop offset=".55" stop-color="${crust[0]}" stop-opacity=".25"/><stop offset="1" stop-color="${crust[1]}" stop-opacity=".55"/></linearGradient>
<filter id="${id}-r" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="5" seed="${seed}" result="n"/><feDiffuseLighting in="n" surfaceScale="4.5" lighting-color="#fff"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting></filter>
<filter id="${id}-f" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="${seed + 5}" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="${seed}" result="b"/><feComposite in="a" in2="b" operator="arithmetic" k1="2.6" k4="-.42"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 2.6 -.5"/></filter><filter id="${id}-s" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="${Math.min(w, h) / 40}"/></filter></defs>
<path d="${outline}" transform="translate(${Math.min(w, h) * .02} ${Math.min(w, h) * .035})" opacity=".45" filter="url(#${id}-s)"/><g clip-path="url(#${id}-c)">${all} fill="url(#${id}-g)"/>${all} filter="url(#${id}-r)" style="mix-blend-mode: soft-light" opacity=".9"/>${cuts.map(ear).join('')}${flour ? `${all} filter="url(#${id}-f)" opacity="${flour}"/>` : ''}<path d="${outline}" fill="none" stroke="${crust[2]}" stroke-width="${Math.min(w, h) * .09}" stroke-opacity=".6" filter="url(#${id}-s)"/></g></svg>`;
}
```

```js
document.querySelector('#ekmek').innerHTML = loaf({ id: 'ekmek', box: [300, 300], name: 'Ekşi mayalı ekmek, 900 gram',
  outline: 'M150 22C216 18 280 66 282 142C286 216 226 276 152 279C74 282 20 224 19 150C17 74 78 26 150 22z', cuts: [[150, 130, 190, 30, -24], [165, 205, 120, 18, -24]], crust: ['#c9803a', '#8a4316', '#3d1807'] });
```

- **This baker's own cut.** One long, a cross, four slanting, a leaf: ask, or look at one loaf. It is their signature, and the shelf shows it by
  a glance. The outline is a little uneven, never an ellipse.
- Crust from light to dark is how long it was baked: sourdough dark, francala pale. Flour only where the loaf came out of a floured basket (`flour: 0` for francala and simit).
- Several on a page at one scale, each with another `seed`; beside the hours when they come out (`interaction.md` §6).
- Filling, seeds, cut slices, cakes and cooked dishes: don't try. Drawn food that must look tasty turns into a cartoon quickly; type and the real photo do that.
- It is a drawing and says so. What people buy with their eyes is asked for as a photo first (`art-direction.md` §3).

## 3j. Hair: a lock per colour, as on the chart

A hairdresser without photos still has the chart customers hold against their cheek. A hundred and ten hairs, a tie, light from one side.

```js
// A lock of hair, tied at the top, as it hangs on a colour chart. tone: '#6b4226' or ['#3b2417', '#c79a5b'] from root to tip
const rnd = (seed) => () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function lock({ id, tone, wave = 0, seed = 7, w = 90, h = 220, n = 110 }) { // wave: 0 straight … 1 curly
  const r = rnd(seed), [root, tip] = [tone].flat().length > 1 ? tone : [tone, tone].flat(), grads = [], hairs = [];
  const shades = [-.42, -.24, -.1, .06, .2, .38].map((s, k) => { const f = (c) => s < 0 ? mix(c, '#000000', -s) : mix(c, '#fff1dc', s); // dark ones below, light ones where the lamp falls
    grads.push(`<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f(root)}"/><stop offset=".3" stop-color="${f(mix(root, tip, .25))}"/><stop offset=".42" stop-color="${f(mix(mix(root, tip, .4), '#fff1dc', Math.max(0, s) * .7))}"/><stop offset=".56" stop-color="${f(mix(root, tip, .6))}"/><stop offset="1" stop-color="${f(tip)}"/></linearGradient>`); return `url(#${id}${k})`; });
  const at = (u, y) => { const spread = .30 + .62 * Math.sin(Math.min(1, y * 1.15) * Math.PI / 2) - .34 * Math.max(0, y - .72) / .28 * Math.abs(u); return w / 2 + u * w / 2 * spread + Math.sin(y * Math.PI * 4.2 + u * .8) * wave * w * .13 * y; };
  for (let i = 0; i < n; i++) { const u = (i / (n - 1) * 2 - 1) * .96 + (r() - .5) * .05, end = 1 - u * u * .2 - r() ** 2 * .13, light = Math.max(0, 1 - Math.abs(u + .35) * 1.3), k = Math.min(5, Math.max(0, Math.round(light * 3.4 + r() * 2.2 - .4)));
    let d = `M${at(u, 0).toFixed(1)} 14`; for (let s = 1; s <= 6; s++) { const y = s / 6 * end; d += `${s === 1 ? 'S' : ' '}${at(u, y - end / 12).toFixed(1)} ${(14 + (y - end / 12) * (h - 18)).toFixed(1)} ${at(u, y).toFixed(1)} ${(14 + y * (h - 18)).toFixed(1)}`; }
    hairs.push([k + r(), `<path d="${d}" stroke="${shades[k]}" stroke-width="${(.8 + r() * 1.3).toFixed(1)}"/>`]); }
  const edge = (u, to) => Array.from({ length: 9 }, (_, i) => `${at(u, i / 8 * to).toFixed(1)} ${(14 + i / 8 * to * (h - 18)).toFixed(1)}`), back = `<path d="M${[...edge(-.9, .76), `${at(0, .88).toFixed(1)} ${(14 + .88 * (h - 18)).toFixed(1)}`, ...edge(.9, .76).reverse()].join('L')}Z" fill="${shades[1]}"/>`; // behind the hairs, or the page shines through
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>${grads.join('')}</defs>${back}<g fill="none" stroke-linecap="round">${hairs.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('')}</g><rect x="${w * .33}" y="4" width="${w * .34}" height="13" rx="2" fill="#26211e"/></svg>`;
}
```

- `lock({ id: 'kumral', tone: '#8a6238' })`; root to tip `tone: ['#3a2418', '#c4965a']`; `wave: .5` for soft waves. `id` differs for every lock on the page, or they share colours. A `seed` of its own each, or they hang alike.
- **Shine makes it hair:** one light band across, about two fifths down, stronger where the lamp falls. An even colour is a broom.
- Name and the salon's own number under it, what it costs beside it. Order as on the chart, dark to light, then reds; not by "popular".
- The screen is not the hair: "Rengi salonda, kendi saçınızda gösteriyoruz" stands with the chart. A drawing shows which direction, never what somebody's result will be, and never as "sonrası".
- 3 KB of script draws them all; as finished SVG each is about 23 KB, then §4 `picture()`. Over twelve on a page: draw what is near the screen.

## 3k. A mark and a border nobody else has: from the shop's own numbers

A small business comes without a logo worth using, and a generated one looks generated. Its week is its own already: the bakery's lies low on the morning side, the tavern's hangs over midnight. Same code, no two alike.

```js
// A mark nobody else can have: the shop's own week. hours: Monday first, [['09:00', '19:00'], …, null for closed]; two spans a day: [['11:00', '15:00'], ['18:00', '23:30']]
const h = (t) => { const [a, b] = t.split(':').map(Number); return a + b / 60; }, spans = (d) => (!d ? [] : Array.isArray(d[0]) ? d : [d]).map(([a, b]) => [h(a), h(b) <= h(a) ? h(b) + 24 : h(b)]);
function weekRing(hours, { size = 200, gap = .28 } = {}) { // a clock with midnight at the top, one ring a day, Monday inside
  const c = size / 2, step = c / 9.2, p = (r, t) => { const a = t / 24 * 2 * Math.PI; return `${(c + r * Math.sin(a)).toFixed(2)} ${(c - r * Math.cos(a)).toFixed(2)}`; };
  const arcs = hours.flatMap((d, i) => spans(d).map(([a, b]) => { const r = step * (i + 2.2), end = Math.min(b, a + 23.98); return `<path d="M${p(r, a)}A${r.toFixed(2)} ${r.toFixed(2)} 0 ${end - a > 12 ? 1 : 0} 1 ${p(r, end)}"/>`; }));
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${(step * (1 - gap)).toFixed(2)}">${arcs.join('')}</g></svg>`;
}
function priceFrieze(prices, { height = 40, unit = 10, gap = 5, turn = true } = {}) { // the price list as a border: one piece per line of it, as wide as its price is high
  const top = Math.max(...prices); let x = 0;
  const bits = prices.map((v, i) => { const w = unit + v / top * unit * 5, up = turn && i % 2, y = height * (1 - Math.sqrt(v / top)); const s = `<path d="M${x.toFixed(1)} ${up ? 0 : height}h${w.toFixed(1)}L${(x + w * .5).toFixed(1)} ${(up ? height - y : y).toFixed(1)}z"/>`; x += w + gap; return s; });
  return { width: Math.round(x), svg: `<svg viewBox="0 0 ${Math.round(x)} ${height}" aria-hidden="true"><g fill="currentColor">${bits.join('')}</g></svg>` };
}
```

- `weekRing` as the mark beside the name, as one huge cropped shape behind the first screen, on the stamp of a receipt. `priceFrieze` as `background: repeat-x` under a heading or along the foot.
- In the browser tab seven rings are mud. Take the three days that differ most, `weekRing([hours[0], hours[5], hours[6]])`, and `scripts/icons.mjs`; its `look.png` shows the 16 px.
- **Say once what it is:** "Bu işaret bizim haftamız: içten dışa pazartesiden pazara". People tell each other that; an unexplained shape is decoration.
- It is a mark, not information: the hours stand in words beside it, the drawing is hidden from screen readers.
- Real numbers only. When the hours change the mark changes with them, or it is frozen with its year: decide with the owner, and never for a sign that is already painted.
- Other weeks and lists that belong to one business only: the tides at the pier, floors and flats of a building, stops of a line, rows of a vineyard, years between two generations, the grooves of a key.
  Best when the count is drawn in the trade's own stroke: one row of stitches for every year since the shop opened, its colour whose hands did it. Then the headline is the count.
- Too even (every day 9 to 19, one price)? Then it says nothing: take another list.

## 3l. The edge says what it is: receipt, stamp, ticket, awning, tag

Every generated card has the same rounded corners. A thing from the trade has an edge of its own, and four lines of CSS cut it.

```css
/* The edge says what the thing is. Each class cuts the box itself, so any ground, photo or colour runs up to it. --t: size of one tooth */
.k-fis { --t: 12px; padding-block: calc(var(--t) + 16px); /* till roll: torn at the serrated bar, top and bottom */
  mask: conic-gradient(from 135deg at 50% 0, #0000, #000 1deg 89deg, #0000 90deg) 50% 0 / var(--t) 51% repeat-x, conic-gradient(from -45deg at 50% 100%, #0000, #000 1deg 89deg, #0000 90deg) 50% 100% / var(--t) 51% repeat-x; }
.k-pul { --t: 14px; padding: calc(var(--t) + 10px); inline-size: round(down, 100%, var(--t)); block-size: calc(var(--t) * 14); /* stamp: round bites all along. Both sides a whole number of teeth: Safari rounds a tile to pixels, "round" drifts */
  mask: radial-gradient(circle, #0000 calc(var(--t) * .33), #000 calc(var(--t) * .33 + .5px)) calc(var(--t) / -2) calc(var(--t) / -2) / var(--t) var(--t), linear-gradient(#000 0 0) center / calc(100% - var(--t)) calc(100% - var(--t)) no-repeat; }
.k-bilet { --y: 70%; --t: 12px; /* ticket: two bites where the stub comes off, a dashed line between them */
  mask: radial-gradient(circle var(--t) at 0 var(--y), #0000 98%, #000) 0 0 / 51% 100% no-repeat, radial-gradient(circle var(--t) at 100% var(--y), #0000 98%, #000) 100% 0 / 51% 100% no-repeat;
  background-image: linear-gradient(90deg, currentColor 50%, #0000 0); background-size: 10px 2px; background-position: 0 var(--y); background-repeat: repeat-x; }
.k-tente { --t: 36px; padding-bottom: calc(var(--t) * .7); inline-size: round(down, 100%, var(--t)); /* shop awning: one scallop to a stripe: repeating-linear-gradient(90deg, a 0 36px, b 36px 72px) */
  mask: radial-gradient(circle calc(var(--t) / 2) at 50% 0, #000 98%, #0000) 0 100% / var(--t) calc(var(--t) / 2) repeat-x, linear-gradient(#000 0 0) 0 0 / 100% calc(100% - var(--t) / 2 + .5px) no-repeat; }
.k-etiket { --t: 26px; padding-left: calc(var(--t) + 24px); /* price tag: two corners off, a hole for the string */
  clip-path: polygon(var(--t) 0, 100% 0, 100% 100%, var(--t) 100%, 0 calc(100% - var(--t)), 0 var(--t)); mask: radial-gradient(circle 6px at var(--t) 50%, #0000 95%, #000); }
/* Paper and forced colours: the ground is left out, white words go grey, and a mask may print as holes all over. A plain frame instead */
@media print, (forced-colors: active) { :is(.k-fis, .k-pul, .k-bilet, .k-etiket) { mask: none; clip-path: none; background: none !important; color: #000 !important; border: 1px solid; } .k-tente { display: none; } }
```

- One kind of edge on a site, on the one thing it belongs to: the ticket on the booking, the tag on the price, the awning over the shop's first screen. All five together is a scrapbook.
- **What sits near the edge is cut too:** focus rings, shadows, borders. Buttons stay well inside; a shadow goes on the parent, `filter: drop-shadow(0 2px 3px #0003)`.
- The ticket's stub needs content: seat, date, code. An empty stub is costume.

## 3m. A rug: knots, a border, a medallion that repeats

`rug(w, h, { ink, at, id, label })` in `assets/ink.mjs` returns the SVG: `rug(120, 84)` for a room, `rug(180, 50)` for a runner. Sizes in
knots, both even; five colours make another rug of it (ground, dark, light, gold, green). A photo or `weave()` when single knots are looked at closely.

- **A long rug repeats its medallion, it never stretches it.** Slants are staircases, two knots a step. The fringe is the warp's end: on the short sides.
- `at(x, y, colour)` weaves in something of the shop: the year, a number, a price. It needs a plain ground of its own: over the
  medallion's colours "1998" could not be read.
- The pattern is made up. Never write a region or a motif's name under it ("Uşak", "eli belinde"): people who know rugs will see it.
- About 45 KB as SVG, 11 KB gzipped: one or two on a page, more as `picture()` (§4).

## 3n. The crate at the greengrocer's: as many as there are

`crate({ kind: 'portakal', n: 5, full: 24, id, label })` in `assets/ink.mjs` returns the SVG: `portakal`, `limon`, `elma`, `domates`, `incir`, or colours of your own for anything
round (egg, onion, walnut, peach). **n is the stock.** The crate keeps its size and empties: five oranges in a crate of 24 say "bitiyor" without a badge. None: the empty crate, "yarın sabah".

- One light for the whole stall: the shine sits top left on every fruit, only the stems turn. Shine that turns with the fruit makes marbles.
- One `id` and `seed` for each crate. Eight crates side by side are the first screen; the price stands on a card in the crate, large, with its unit ("₺45 / kg").
- Sold by weight: draw what an average kilo is ("1 kg, 5 portakal"), it answers the question people ask.
- A photo from this morning beats it. About 54 KB each as SVG, 6 gzipped: more than two go through `picture()` (§4).

## 4. Delivery

- **The phone gets its own file,** not a scaled one: line pitch ≥ 3 CSS px, so fewer rings
  (96 → 62) through `<picture>`.
- Weight seen: engraving 32–43 KB gzip as SVG, drawing 9 KB, halftone 7 KB of code against a
  212 KB WebP. Fill halftone dots in batches of ~400; one path with 20.000 took 2 s.
- `role="img"` with an `aria-label` that names the object; `aria-hidden` when the headline
  already says it. Without JavaScript the default drawing is in the HTML.
- A word used as the picture must not fall back to another face: outline it as SVG, or load a
  subset of just its letters under its own family name.

**Cloth, wood, pots and bread (§3e-3i) are painted with filters.** Measured in Dec 2026 on a fast laptop, one drawing at phone
sharpness: 5-11 ms at 170 px wide, 16-37 ms across the whole screen, several times what it takes without the filters. A phone is slower.
It is paid once, when the drawing comes into view; a page with twelve small ones scrolled at 60 frames.

- A dozen small ones or two large ones: leave them live. More, or larger: pictures, about 16 KB each at 170 px.
- **On a dark page** they hold, but the shadow is gone and the piece floats: give it something to stand on (the board of §3h, a line, a lighter
  field). Words in a drawing take `currentColor`, or they stay black.
- **Never in motion:** no scaling, no colour fading, no hover zoom on the live one, or it is painted again for every frame. Move the picture.

```js
async function picture(svg, width, scale = 3) { // run it once while building, save the file; the text for screen readers goes into alt
  const s = svg.cloneNode(true), { width: w, height: h } = svg.viewBox.baseVal, tall = width * h / w; for (const [k, v] of [['xmlns', 'http://www.w3.org/2000/svg'], ['width', width], ['height', tall]]) s.setAttribute(k, v);
  const from = new Image(); from.src = 'data:image/svg+xml,' + encodeURIComponent(s.outerHTML); await from.decode();
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(width * scale), height: Math.round(tall * scale) }); c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', .86); // Safari writes PNG instead: build in Chrome
}
```
