# Motion catalog

Each entry: what it is, when it earns its place, and minimal vanilla code.
All snippets assume these tokens:

```css
:root {
  --ease: cubic-bezier(.16, 1, .3, 1);
  --spring: cubic-bezier(.34, 1.56, .64, 1);
}
```

And one shared bootstrap that arms reveals only when JS works:

```js
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches; // mouse-only effects
if (!reduced && 'IntersectionObserver' in window) {
  document.body.classList.add('armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .1 });
  document.querySelectorAll('[data-reveal],[data-reveal-lines]').forEach((el) => io.observe(el));
}
```

---

## Scroll reveal (fade-up + blur-in)

Default entrance for blocks and cards. Stagger with `transition-delay`.

```css
.armed [data-reveal] { opacity: 0; transform: translateY(28px); filter: blur(6px); }
.armed [data-reveal].in { opacity: 1; transform: none; filter: none;
  transition: opacity .9s var(--ease), transform .9s var(--ease), filter .9s var(--ease); }
```

## Line mask reveal (headlines)

Each line slides up from behind its own mask. Use on section headings only.

```html
<h2 data-reveal-lines>
  <span class="line"><span>Bir kez bağlayın,</span></span>
  <span class="line"><span><em class="accent">her yerde</em> satın.</span></span>
</h2>
```
```css
.line { display: block; overflow: hidden; padding-block: .2em .3em; margin-block: -.2em -.3em; }
.line > span { display: inline-block; }
.armed .line > span { transform: translateY(150%); }
.armed .in .line > span { transform: none; transition: transform 1.1s var(--ease); }
```
Set `transitionDelay = i * 120ms` per line when the heading enters. The padding
is for Turkish: a mask as tall as the line cuts the tops of Ğ and İ and the tails
of ş, ç and ğ for good (measured 0 % loss in seven faces with these values, up to
6 % with a .08em margin). The longer travel hides the line behind that padding.

## Count-up (number ticker)

For prices, stats, savings, results of a calculation. Count from the value
on screen, not from 0 and not from the last target: when the user toggles
again mid-count, it turns around from the number they see. Server-render the
real number, put it in `data-value`, and use `tabular-nums`.

```js
const fmt = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const shown = new WeakMap(); // element → { value on screen, frame }
function countTo(el, to, ms = 900) {
  const s = shown.get(el) ?? { v: Number(el.dataset.value ?? 0), raf: 0 }; shown.set(el, s);
  cancelAnimationFrame(s.raf);
  if (reduced) { s.v = to; el.textContent = fmt.format(to); return; }
  const from = s.v, t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms)), k = 1 - Math.pow(1 - t, 4);
    s.v = from + (to - from) * k; el.textContent = fmt.format(s.v);
    if (t < 1) s.raf = requestAnimationFrame(step);
  };
  s.raf = requestAnimationFrame(step);
}
```

## SVG flow: line draw + packet along path

The strongest "explains the product" device: data/orders/messages moving
between nodes (source → engine → destination, then fan-out back).

- Draw: `stroke-dasharray = length; stroke-dashoffset = length → 0`.
- Packet: a circle moved with `path.getPointAtLength()` in rAF (easing in JS),
  or CSS `offset-path` for a zero-JS ambient loop (auth screens). Not SMIL
  `<animateMotion>`: it ignores `prefers-reduced-motion`.
- Provide two SVGs with fixed viewBoxes — wide (md+) and tall (mobile) — and
  animate whichever is visible (`getBoundingClientRect().width > 0`).
- Pair it with a live log list (prepend items, keep 5) and a checklist of
  what the engine does at the hub; that turns motion into explanation.
- Run the loop only while the section is visible (IntersectionObserver).

```js
function packet(svg, path, color, reverse, ms) {
  return new Promise((done) => {
    const len = path.getTotalLength();
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', 7); dot.setAttribute('fill', color); svg.appendChild(dot);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      const k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const p = path.getPointAtLength(len * (reverse ? 1 - k : k));
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      t < 1 ? requestAnimationFrame(step) : (dot.remove(), done());
    };
    requestAnimationFrame(step);
  });
}
```

## Scroll-pinned story (scrollytelling, "kayarak ilerleyen")

Use for "how it works" with 3–6 steps. The section is tall
(`steps × 65vh + 100vh`); an inner `position: sticky; top: 0; height: 100svh`
frame stays put while scroll progress picks the step. Users prefer this to a
long column of steps that scrolls past.

```html
<section class="story" style="--n:3">
  <div class="frame">
    <ol class="steps"><li><button type="button">Sipariş gelir</button><p>…</p><i></i></li><li><button type="button">Paketlenir</button><p>…</p><i></i></li><li><button type="button">Yola çıkar</button><p>…</p><i></i></li></ol>
    <div class="window"><div class="screens"><div>…</div><div>…</div><div>…</div></div></div>
  </div>
</section>
```
```css
.story.armed { height: calc(var(--n) * 65vh + 100vh); } .story.armed .frame { position: sticky; top: 0; height: 100svh; }
.window { overflow: clip; } .armed .screens { display: flex; transition: transform 500ms var(--ease, ease); } .armed .screens > div { flex: 0 0 100%; }
.armed .steps li:not([aria-current]) p { opacity: .35; } .steps i { display: block; height: 3px; background: currentColor; transform: scaleX(var(--p, 0)); transform-origin: left; }
@media (prefers-reduced-motion: reduce) { .armed .screens { transition: none; } }
```
```js
function story(section) {
  const steps = [...section.querySelectorAll('.steps li')], track = section.querySelector('.screens'), n = steps.length; let on = -1, raf = 0;
  const draw = () => { raf = 0;
    const b = section.getBoundingClientRect(), at = Math.min(.9999, Math.max(0, -b.top / (b.height - innerHeight))) * n, now = Math.floor(at); // never n: that would be an empty screen
    steps.forEach((li, i) => li.lastElementChild.style.setProperty('--p', i < now ? 1 : i > now ? 0 : at - now));
    if (now === on) return; on = now; track.style.transform = `translateX(${-now * 100}%)`;
    steps.forEach((li, i) => (i === now ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'))); [...track.children].forEach((s, i) => { s.inert = i !== now; });
  };
  section.classList.add('armed'); // without this script it stays an ordinary list
  steps.forEach((li, i) => { li.querySelector('button').onclick = () => { const b = section.getBoundingClientRect(); scrollTo({ top: b.top + scrollY + (i + .5) / n * (b.height - innerHeight), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }; });
  const soon = () => { raf ||= requestAnimationFrame(draw); }; addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); draw();
}
```
- Every step's text keeps its full height; switch with opacity and transform only, never
  `0fr → 1fr`, `max-height` or `height`.
- Add a time-driven idle to the main object, or it looks frozen between
  scrolls (`motion-engine.md` §3).
- Screens: a flex track of `flex: 0 0 100%` panels; inactive ones `opacity:.3; scale(.9); blur(3px)` (≥ .25).
- Not sticking, or overflowing to the right: `pitfalls.md`.
- Inside each screen, stagger children with `--i` and `transition-delay: calc(var(--i) * 110ms)` when the screen becomes active.

## Pointer: hit-test the rest position

An element that moves under the cursor must not be its own hit target: it
slides away, loses `:hover`, falls back and flickers at the edge. Listen on a
parent that stays still and move a child, also in plain CSS:
`.card:hover .card__face { transform: translateY(-4px) }`. Measure with
`offsetLeft/Top` (ignores transforms) or on a wrapper that never moves.

## Pointer field (tiles, dots, logos, seats give way)

When the product *is* many units (stock, seats, messages) and touching them
says so. Strength falls off with distance and far items answer slower: that
is the stagger, no delays needed. Needs `spring` and `still` from
`motion-engine.md` §10. `root` is `position: relative` and the items' offset
parent.

```js
function pointerField(root, { radius = 180, push = 22 } = {}) {
  const items = [...root.querySelectorAll('[data-field-item]')].map((el) => {
    const draw = () => { el.style.transform = x.x || y.x ? `translate(${x.x}px, ${y.x}px)` : ''; };
    const x = spring(0, draw, { damping: .8 }), y = spring(0, draw, { damping: .8 });
    return { el, x, y };
  });
  let box;
  const measure = () => { // offset* ignores transforms: this is the rest position
    box = null;
    for (const i of items) { i.cx = i.el.offsetLeft + i.el.offsetWidth / 2; i.cy = i.el.offsetTop + i.el.offsetHeight / 2; }
  };
  const from = (i, e) => { box ??= root.getBoundingClientRect(); return [i.cx - e.clientX + box.left, i.cy - e.clientY + box.top]; };
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    for (const i of items) {
      const [dx, dy] = from(i, e), d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - d / radius);
      const f = near * near * push / d, response = .5 - .25 * near; // close items answer first, far ones trail
      i.x.to(dx * f, { response }); i.y.to(dy * f, { response });
    }
  });
  root.addEventListener('pointerleave', () => items.forEach((i) => { i.x.to(0); i.y.to(0); }));
  root.addEventListener('click', (e) => { // the touch answer: a ring travels out from the tap
    if (still.matches || !e.detail) return;
    for (const i of items) i.el.animate({ scale: [1, 1.08, 1] },
      { duration: 420, delay: Math.hypot(...from(i, e)) * .8, easing: 'ease-out' });
  });
  addEventListener('scroll', () => { box = null; }, { passive: true });
  new ResizeObserver(measure).observe(root); measure();
}
```

Up to ~150 items; beyond that draw on a canvas. On touch there is no hover,
so a tap sends a ripple. It is decoration: links inside still work without it.

## Magnetic button

One per page, on the main action. The wrapper (`display: inline-block`)
stays put and owns the listeners; the button inside leans on two springs
(.3 / .75) towards the pointer's offset from the wrapper's centre × .18 (x)
and × .3 (y), and back to 0 on leave. Mouse only. Read the wrapper's rect
once, on `pointerenter`.

## Popover / menu: grows from its trigger

Exit lives on the base rule, entrance on the open state. The browser uses
the timing of the state it is going *to*, so they differ without JS.

```css
.menu { opacity: 0; transform: scale(.96); transform-origin: var(--origin, 50% 0);
  transition: opacity 120ms ease-in, transform 120ms ease-in, display 120ms allow-discrete, overlay 120ms allow-discrete; } /* exit */
.menu:popover-open { opacity: 1; transform: none; transition-duration: 200ms; transition-timing-function: var(--ease); } /* enter */
@starting-style { .menu:popover-open { opacity: 0; transform: scale(.96); } }
@media (prefers-reduced-motion: reduce) { .menu { transform: none; } @starting-style { .menu:popover-open { transform: none; } } }
```
```js
menu.addEventListener('toggle', (e) => {
  if (e.newState !== 'open') return;
  const t = trigger.getBoundingClientRect(), x = t.left + t.width / 2 - menu.offsetLeft;
  menu.style.setProperty('--origin', `${Math.min(menu.offsetWidth, Math.max(0, x))}px ${t.top < menu.offsetTop ? '0' : '100%'}`);
});
```

Start at .96, never 0: nothing real appears out of a point. Radix gives you
the origin as `--radix-popover-content-transform-origin` (same pattern for
dropdown, select and tooltip), Base UI as `--transform-origin`. Opened by a
shortcut: skip it.

## Sheet / drawer you can throw

`<dialog class="sheet">` holding `.sheet__scrim` and `.sheet__panel`, whose
first child is `.sheet__handle`. The dialog brings focus trapping and `Esc`.
Keep a visible close button too (WCAG 2.5.7: dragging is never the only
way), and make the trigger a link to a real page if JS may be missing.
Needs `spring` from `motion-engine.md` §10.

```css
.sheet { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none;
  padding: 0; border: 0; background: none; overflow: hidden; }
.sheet::backdrop { background: none; }
.sheet__scrim { position: absolute; inset: 0; background: rgb(0 0 0 / .45); }
.sheet__panel { position: absolute; inset: auto 0 0; max-height: 85dvh; overflow: auto; overscroll-behavior: contain; background: var(--surface, #fff); box-shadow: 0 60px 0 var(--surface, #fff); }
.sheet__handle { position: sticky; top: 0; height: 44px; touch-action: none; cursor: grab; } /* only the handle takes the gesture; the body scrolls */
```
```js
function sheet(dialog) {
  const panel = dialog.querySelector('.sheet__panel'), scrim = dialog.querySelector('.sheet__scrim');
  const handle = dialog.querySelector('.sheet__handle');
  let h = 1, grab = null, trail = [];
  const s = spring(0, (y) => { panel.style.transform = `translateY(${y}px)`; scrim.style.opacity = 1 - Math.min(1, Math.max(0, y / h)); },
    { response: .38, damping: 1 });
  const open = () => {
    if (!dialog.open) { dialog.showModal(); h = panel.offsetHeight; s.hold(h); }
    s.to(0); // also reverses a close that is still running
  };
  const close = (v) => s.to(h, { v, onRest: () => dialog.close() });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Esc
  scrim.addEventListener('click', () => close());
  handle.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button) return;
    handle.setPointerCapture(e.pointerId);
    s.hold(s.x); grab = e.clientY - s.x; trail = [{ t: e.timeStamp, y: e.clientY }]; // catch it mid-flight
  });
  handle.addEventListener('pointermove', (e) => {
    if (grab === null) return;
    const y = e.clientY - grab;
    s.hold(y < 0 ? y * .25 : y); // resists past fully open
    trail = [...trail.filter((q) => e.timeStamp - q.t < 80), { t: e.timeStamp, y: e.clientY }];
  });
  const release = (e) => {
    if (grab === null) return;
    grab = null;
    const a = trail.find((q) => e.timeStamp - q.t < 80), dt = a ? (e.timeStamp - a.t) / 1000 : 0; // a pause before letting go = no flick
    const v = e.type === 'pointerup' && dt > .008 ? (e.clientY - a.y) / dt : 0;
    (Math.abs(v) > 500 ? v > 0 : s.x > h / 2) ? close(v) : s.to(0, { v }); // a flick decides by direction, a slow drag by position
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  return { open, close };
}
```

What makes it feel right: it can be caught mid-flight, a short flick closes
it although it barely moved, a slow drag of the same length doesn't, it
resists past its limit, and the scrim follows the finger. For a side drawer
swap the axis.

## Cursor-follow glow (cards)

A radial gradient masked to a 1px border (`mask-composite: exclude`) whose
centre follows the pointer through `--gx/--gy`, set on the card itself. It
repaints, so card-sized surfaces only.

## 3D tilt card + sheen

For one hero object (badge, card, device). `perspective` on the stage,
`rotateX/rotateY` (≤ 8°) from the pointer's place over the *stage*, through
`spring()`; a sheen layer that slides with `transform`; a slow sway on an
inner wrapper.

## Sliding highlight / segmented control

One absolutely positioned ring or thumb that glides to the selected item
(plan finder → matching column, segmented control → `aria-pressed="true"`).
Position from the target's `offsetLeft/offsetTop`; recompute on resize and
after `document.fonts.ready`. Animating `width` is layout: make the options
equal width, or fade between two thumbs.

## Interactive calculator / plan finder

The best "premium" moment is a tool that answers the buyer's question with
real rules: price after commission, which plan fits, savings per year.

- Mirror the product's real formula/limits (read config); write tests for it.
- Show the reason, not just the answer, with numbers that add up to what the
  user picked (`pitfalls.md`, "Sayılar tutmuyor"; range input styling too).
- Server-computed answers are fine if the slider's own value is echoed on
  the client, so dragging feels instant (`stacks/laravel-livewire.md`).
- Monthly → yearly: strike the 12-month price, raise an "X ₺ tasarruf" tag
  with a spring and count it up.

## Horizontal scroll-snap carousel (FAQ, testimonials, cases)

Track bleeds off the right edge, starts on the container's left edge:

```css
.track { --edge: max(1.25rem, calc((100vw - 80rem) / 2 + 2rem));
  padding-inline: var(--edge); scroll-padding-inline: var(--edge);
  display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.track > * { scroll-snap-align: start; flex: 0 0 min(82vw, 400px); }
```
Arrows `scrollBy(cardStep)`, counter + progress bar from `scrollLeft`,
mouse drag via pointer capture (turn off snapping while dragging, re-snap on
release). Mark the nearest card `is-current` and lift it slightly.

## Giant wordmark footer

Overused by this skill: not a default. Only when the brand name itself is
the direction's idea and `recall` doesn't list it as a recent move
(`high-end.md`, "The footer is not a signature"). ~22vw, `line-height: .78`,
cropped by `overflow: hidden`, letters rise with stagger on enter.

## Ambient extras (use sparingly)

Film grain (SVG turbulence, 5 % opacity, static), marquee for logos (40 s
linear, pauses on hover and focus), pinging status dot only for a status
that is really live. Prefer an idle that belongs to the product
(`motion-engine.md` §3) to drifting blobs. Never more than
one ambient loop per viewport.
