# Motion engine: scroll-linked, choreographed, continuous

`motion-catalog.md` covers single effects (a reveal, a counter, a packet on
a path). Top-tier sites go further: motion is **driven by scroll progress**,
several elements move on **one timeline**, and sections hand over to each
other like camera moves instead of hard cuts. This file is how.

## 1. Pick the engine

| Situation | Engine |
| --- | --- |
| Project already ships GSAP, or the page has 2+ pinned/scrubbed scenes | **GSAP + ScrollTrigger** (free for all use since 2025, plugins included) |
| No new dependency allowed, effects are simple (parallax, progress bar, fade with scroll) | **CSS scroll-driven animations** (`animation-timeline`), wrapped in `@supports` |
| Moving between pages or states (list → detail, tab → tab, filter) | **View Transitions API**, feature-detected |
| Smooth "weighted" scrolling | **Lenis**, optional, only with GSAP or for long editorial pages |
| React/Vue project that already ships `motion` / `framer-motion`, or UI motion (layout changes, shared elements, presence, gestures, springs) inside an app | **Motion** (motion.dev), §8 |
| Anything the user drags, throws or can reverse halfway | the `spring()` helper in §10, or Motion springs (§8) |
| A handful of one-shot reveals | the IntersectionObserver bootstrap in `motion-catalog.md`; no library (as pure decoration: `animation-trigger`, §5) |

GSAP and Motion overlap; never ship both for the same job. Rule of thumb:
GSAP for long pinned/scrubbed landing choreography, Motion for component
and app motion in React/Vue (layout, presence, springs, gestures).

Ask before adding a dependency to the user's project; say what it adds
(GSAP core + ScrollTrigger ≈ 45 kB gz, Lenis ≈ 4 kB gz). Install from npm
in the project; use a pinned CDN URL only on boards and static pages.

## 2. Choreography tokens

Write these next to the colour tokens. Every animation picks from them, so
the page moves with one personality.

```css
:root {
  --dur-micro: 160ms;   /* hover, press, focus */
  --dur-ui: 320ms;      /* menus, tabs, toasts */
  --dur-reveal: 900ms;  /* entrances */
  --dur-scene: 1400ms;  /* scene changes, hero intro */
  --stagger: 90ms;      /* between siblings: title → visual → details */
  --ease-out: cubic-bezier(.16, 1, .3, 1);     /* arrive */
  --ease-inout: cubic-bezier(.65, 0, .35, 1);  /* travel, camera moves */
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1); /* land, snap */
}
```

The direction sets the personality: calm (longer, no spring), mechanical
(shorter, `steps()` or linear segments), playful (springs, overshoot).
Write the personality in one word in the plan.

**Sequence inside a scene:** headline (by line) → visual → body → actions,
each `--stagger` apart, overlapping, never waiting for the previous one to
finish. 60–120 ms between scene parts; 30–50 ms per row when a list mounts,
and stop adding delay after the 8th row, or the last one arrives late.

**Enter and exit are not mirrors.** Entering has to be noticed: ease-out,
full distance. Leaving is already decided: ≈ 60 % of the time, half the
distance or opacity only. Exception: what the user can push back (sheet,
drawer) leaves along the path it came.

**Direction carries meaning:** deeper moves in from the right or below, back
returns the way it came; a menu grows from its trigger, a modal opened by a
card from that card, never from the screen centre. Inactive states dimmed
for storytelling stay at opacity ≥ .25 with `aria-hidden` (.1 reads as a
rendering bug).

**When not to animate.** Ask how often the same person sees it:

| Frequency | Motion |
| --- | --- |
| Triggered from the keyboard (shortcut, command palette, arrow through a list), typing, live filtering | none: 0 ms. The hands are ahead of the eyes, so any transition reads as lag |
| Dozens of times a day (menus, tabs, row hover, tooltips) | ≤ 150 ms, opacity or a few px. Tooltip: wait ~400 ms for the first, show its neighbours at once while one is open |
| Now and then (dialog, sheet, toast) | `--dur-ui` or a spring |
| Once (hero, onboarding, first success) | the signature moment |

`click` fires for Enter/Space too, with `event.detail === 0`: use that to
skip the animation. Never animate the focus ring's position, or a number the
user is waiting to read.

## 3. GSAP + ScrollTrigger recipes

Setup once, respecting reduced motion and cleaning up on SPA navigation:

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();
mm.add({ full: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
  if (ctx.conditions.reduce) return; // content is already visible; nothing animates
  heroIntro(); pinnedScene(); imageConverge();
  return () => {}; // matchMedia reverts every tween/trigger made here
});
```

**Master timeline per scene (scrub):** one timeline, many tracks, scroll
position 0→1 drives it. This is what makes scroll feel directed.

```js
function pinnedScene() {
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#plan', start: 'top top', end: '+=300%', pin: true, scrub: 0.6,
                     snap: { snapTo: 'labels', duration: 0.4, ease: 'power2.inOut' } },
  });
  tl.addLabel('floor-0')
    .to('.plan-floor[data-f="0"]', { yPercent: -8, opacity: .35 })
    .from('.plan-floor[data-f="1"]', { yPercent: 12, opacity: 0 }, '<')
    .to('.legend [data-f="1"]', { '--on': 1 }, '<')       // legend follows the same clock
    .addLabel('floor-1')
    .to('.plan-progress', { scaleX: 1 }, 0);              // progress bar spans the whole timeline
}
```

- `scrub: 0.6` smooths the link to the scrollbar; `snap: 'labels'` settles
  on a meaningful state instead of between two.
- With Lenis use `scrub: true`; easing the scroll and the scrub doubles the lag.
- Pin with `pin: true` and let ScrollTrigger add the spacer; never pin an
  element whose ancestor has `overflow: hidden` or a transform.
- Mobile: `mm.add('(max-width: 767px)', …)` with a shorter `end`, or no pin
  at all (stacked steps).

**A pinned scene needs a clock of its own.** If everything is scrubbed, the
picture freezes whenever the reader stops to read, and people report "there is
no animation". Give the scene's main object one slow, time-driven loop that
is true to it (a boat rides, a queue ticks, a needle trembles). Scroll and
time each own a separate element, because two writers on one `transform`
overwrite each other: scrub the wrapper, idle the child.

```css
@media (prefers-reduced-motion: no-preference) {
  .scene.live .idle { animation: idle 7s ease-in-out infinite alternate; }
  .scene.live .idle--b { animation-duration: 9.5s; animation-delay: -3s; }
}
@keyframes idle { from { transform: translate3d(0, -5px, 0) rotate(-.6deg); } to { transform: translate3d(0, 5px, 0) rotate(.6deg); } }
```
```js
const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)));
document.querySelectorAll('.scene').forEach((el) => live.observe(el));
```

4–6 px and under 1°, 6–10 s, unequal periods so parts never sync up. `.live`
stops it off-screen. Motion that runs over 5 s next to content needs a way
to pause it (WCAG 2.2.2): offer a pause button, or stop after a few cycles.
Stills must look right at any phase.

**Image converge / scatter** (photos fly in from the edges and settle
around a statement, as in a gallery wall): one
`gsap.from` per image with a random offset (±40vw, ±30vh, ±12°, scale .6),
`ease: 'none'`, all scrubbed from `top bottom` to `center center`.

**Headline by lines/words:** GSAP SplitText (free) with `mask: 'lines'`,
or split by hand into `<span>` lines; animate `yPercent: 150 → 0` with
`--stagger`, and give the masks room for ğ, ş and İ (`motion-catalog.md`, "Line
mask reveal"). Keep the real text in the DOM once: a visually hidden span
with the phrase, and `aria-hidden="true"` on the split pieces (letters,
or the duplicate copy a hover text-roll keeps). Otherwise screen readers
spell "L e t ' s" or read the label twice; `verify.js` `splitText` finds it.

## 4. Lenis (optional smooth scroll)

```js
import Lenis from 'lenis';
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
```

Only with `(prefers-reduced-motion: no-preference)`. Check that anchor
links (`lenis.scrollTo(hash)`), keyboard scrolling (Space, PgDn) and
scrollable children (`data-lenis-prevent`) still work. Never on panels.

Never replace native scroll with a "virtual scroll" (body `overflow:
hidden`, the page in a container moved by `transform` on wheel events):
Space/PgDn/arrows, find-in-page, anchor links, scroll restoration and
the scrollbar all stop working. Lenis keeps native scroll and only eases
it; `verify.js` `nativeScroll` warns on the virtual kind.

## 5. CSS scroll-driven animations (no library)

For progress bars and "reveal while crossing the viewport" (parallax, stacks,
zoom-through and long passages: `depth.md`):

```css
@supports (animation-timeline: view()) {
  @media screen and (prefers-reduced-motion: no-preference) { /* screen: on paper everything below the fold would stay at its first frame */
    .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
    .read-progress { transform-origin: left; animation: grow linear both; animation-timeline: scroll(root); }
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(40px); } }
@keyframes grow { from { transform: scaleX(0); } }
```

Chrome 115, Safari 26, Firefox 159 (Oct 2026): still new, so keep the
`@supports`; others show the end state. `animation` resets `animation-timeline`: keep both in one
rule, or nothing moves and nothing complains. End reveals at `entry 100%`: with
`cover 30%` a short block at the bottom of the page can never scroll far
enough and stays half transparent. Named timelines (`view-timeline-name` +
`timeline-scope`) let one element's scroll drive another's animation, enough
for a simple scene pinned with `position: sticky`.

**Play once on arrival, without a script** (`animation-trigger`; Chrome 146, not Safari or Firefox).
The timeline above follows the finger; this one starts a timed entrance when a scene arrives. Nothing is
hidden by a class, so a failed script can't blank the page, and other browsers show it finished. Enough when
the entrance is decoration; if every visitor must see it, keep the observer (`motion-catalog.md`), never both:

```css
@supports (timeline-trigger: --t view()) {
  @media screen and (prefers-reduced-motion: no-preference) {
    .scene { timeline-trigger: --scene view() entry 20% exit 100%; trigger-scope: --scene; }
    .scene > [data-rise] { animation: rise .9s var(--ease-out) both; animation-trigger: --scene play-once;
      animation-delay: calc((min(sibling-index(), 6) - 1) * var(--stagger)); }
  }
}
```

- Write both ends of the range. `entry 20%` alone ends at `entry 100%`: a scene already on screen at load,
  the hero first, is past it and stays invisible. The full `probe.mjs` run fails it (`staysBlank`), `--quick` doesn't.
- `animation-trigger` goes after `animation`: the shorthand resets it by the spec (Chrome 159 doesn't yet).
- A wrapper with `overflow: hidden` becomes the scroller `view()` measures, so scenes inside play at load,
  unseen: use `overflow: clip`.

**Other CSS that replaces JS** (support: MDN data, Dec 2026)

| Feature | Use | Support |
| --- | --- | --- |
| `linear()` | a spring curve in a plain transition (§10) | all; Chrome 113, Firefox 112, Safari 17.2 |
| `@starting-style` + `transition-behavior: allow-discrete` | enter/exit for `popover`, `<dialog>`, `display: none` (catalog, "Popover") | enter: Chrome 117, Safari 17.5, Firefox 129. Exit through `display`: Chrome 117, Safari 18, not Firefox (it just closes) |
| `sibling-index()` | stagger without `--i` in the markup: `animation-delay: calc((sibling-index() - 1) * var(--stagger))`; cap long lists with `min()` | Chrome 138, Safari 26.2, Firefox 154; else no stagger |
| `@container scroll-state(stuck: top)` | `container-type: scroll-state` on the sticky header, then a shadow (opacity of a `::after`) on its *child* once stuck | Chromium only: decoration, never layout or meaning |
| `interpolate-size`, `calc-size()` | transitions to `height: auto` | Chromium only, and it runs layout every frame. Let the box open at once and fade the content in |

## 6. Page and state transitions (View Transitions)

Between states on one page (filter, tab, list → detail in an SPA):

```js
function go(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  document.startViewTransition(update);
}
```
```css
.card-photo { view-transition-name: var(--vt, none); } /* set --vt per item: photo-12 */
::view-transition-old(root), ::view-transition-new(root) { animation-duration: var(--dur-ui); }
```

Between pages of a multi-page site (Laravel, plain HTML): `@view-transition
{ navigation: auto; }` in both pages' CSS; shared elements get the same
`view-transition-name`. Unsupported browsers just navigate (same-page: Chrome
111, Safari 18, Firefox 144; cross-page: Chrome 126, Safari 18.2, Firefox 162).
Livewire
`wire:navigate`, Next.js and Nuxt have their own hooks; see the stack file.

A hand-made exit (fade out, then set `location`) leaves a blank page on Back: the page returns
frozen at `opacity: 0`. Remove the class on `pagehide` (`component-craft.md`, "Coming back"),
or use the transition above, which has no such state.

Give each transition a meaning: the clicked card's image *becomes* the
detail hero; a tab's content slides in the direction of the tab. No
cross-fade-everything.

**It is a snapshot, so it can't be reversed halfway.** By default clicks don't reach
the page while it runs (`interaction.md` §4 has the two lines that let them through),
and starting another one skips the first to its end. Keep it
at `--dur-ui` or less, and never use it for something people flip back and
forth quickly or drag.

## 7. Budget and checks

- **Compositor only.** `transform`, `opacity` and mostly `filter` can run
  while the main thread is busy; `clip-path`, `stroke-dashoffset`, colours
  and gradients repaint, so keep them to small areas and short runs.
  Transforms on elements *inside* an SVG usually repaint too: move the
  `<svg>` or a wrapper when it is large.
- Blur cost grows with area × radius: animate ≤ 8 px, once, never on a
  full-width surface. For a big soft shape, move a pre-blurred image.
- Measure layout once (on resize), then animate with transforms (FLIP);
  never read `getBoundingClientRect` inside a scroll/frame loop. If a frame
  must do both, do all reads first, then all writes.
- `will-change` only while animating; every promoted layer costs memory
  (width × height × 4 bytes × DPR²).
- Animate a custom property only when registered with `inherits: false`. With 1,500
  descendants, `inherits: true` cost 139 ms of restyling a second; `false` cost 7.
- A gradient that drifts behind the hero for ever repaints the screen for ever.
  Measured at 1440 px, browser CPU per second: `background-position`
  167 ms, a turning `@property` angle 187, a wider layer moved with `transform` 43, a
  still picture 0. So first ask what the drift says about the product; usually still wins.
  If it stays: `transform` in an `overflow: clip` box, paused off-screen (`verify.js` `endlessPaint`).
- Everything endless stops when settled (§10), off-screen or in a hidden tab: canvas loops, timers that poll the
  page, and CSS loops that repaint. `probe.mjs` `busyAtRest` names what still runs under a still screen. For CSS, an
  IntersectionObserver sets `animation-play-state: paused`; `content-visibility: auto` is no substitute: Chrome
  kept such a loop running about a screen away (measured).
- One animation system per component tree: GSAP and Motion both measure
  layout; mixing them on the same elements causes fights and jumps.
- React: pointer and scroll values never go through `useState` (a
  re-render per frame); use refs, GSAP `quickTo`, or Motion's
  `useMotionValue` / `useTransform`.
- One scrubbed scene active at a time; kill or pause triggers off-screen
  (`toggleActions`, `ScrollTrigger.batch`).
- After building, scroll the whole page at 4× CPU slowdown (DevTools) and
  run `verify.js` (its `performance` block). Long tasks over 50 ms during
  scroll → find the cause below before cutting the scene.
- Log the moves you used with `learn.py build` (`scroll-scrub`,
  `pinned-steps`, `view-transition`, `pointer-field`, `sheet`…).

**Find the cause, don't guess.** Record in DevTools → Performance:

| You see | It is | Fix |
| --- | --- | --- |
| Purple Layout bars every frame, "Forced reflow" | a layout property animates, or a read follows a write | transform instead; batch the reads |
| Large "Recalculate style" | an inherited variable or a class toggled high in the tree | write to the element that moves |
| Green Paint; Rendering → Paint flashing lights up | gradient, mask, shadow, clip-path or SVG repaint | pre-render it, animate its opacity |
| Main thread idle, frames still dropped | GPU: blur, too many or too large layers | smaller area, fewer layers (Layers panel) |
| Smooth alone, stutters while the page loads | JS-driven motion on a busy thread | CSS or WAAPI transform for that one |

Name the script behind a slow frame (Chromium), then scroll:

```js
new PerformanceObserver((l) => l.getEntries().forEach((f) => console.log(Math.round(f.duration) + ' ms',
  f.scripts.map((s) => `${s.sourceURL} ${s.sourceFunctionName}`)))).observe({ type: 'long-animation-frame', buffered: true });
```

## 8. Motion (motion.dev, formerly Framer Motion)

Package `motion` (`framer-motion` is the old name; same API). React imports
from `motion/react`, vanilla JS from `motion`. If the Motion MCP server /
`/motion` skill is installed (`npx motion-ai`), use it to look up current
API details instead of guessing.

**Springs, not durations, for UI** (why, and which one: §10). Retargeting a
spring keeps its velocity; `drag` hands the finger's velocity over on
release, and `onDragEnd(_, { offset, velocity })` decides where it lands.
The personality token maps directly:

```tsx
const spring = {
  calm:       { type: 'spring', visualDuration: 0.5, bounce: 0 },
  mechanical: { type: 'spring', visualDuration: 0.25, bounce: 0 },
  playful:    { type: 'spring', visualDuration: 0.4, bounce: 0.25 },
};
// entrances that aren't interactive keep the CSS tokens: ease [.16, 1, .3, 1]
```

`bounce` = 1 − damping of §10. Above 0.3 it reads as a toy; never on panels.

**Reduced motion once, globally:**

```tsx
<MotionConfig reducedMotion="user" transition={spring.calm}>{children}</MotionConfig>
```

`"user"` drops transform/layout animation for users who ask, keeps opacity.
Infinite loops still need their own `useReducedMotion()` check.

**SSR and the armed rule.** `initial={{ opacity: 0 }}` is written into the
server HTML: without JS (or before hydration) the content is invisible —
this breaks the `armed` rule in SKILL.md §5. Do one of:

- First screen: animate transform only (`initial={{ y: 24 }}`), never
  opacity, or `initial={false}`.
- Below the fold: a `<Reveal>` client component that renders a plain
  `<div>` until mounted, then `<motion.div initial="hidden" whileInView="show"
  viewport={{ once: true, amount: 0.35 }}>`.

**Recipes that earn the dependency:**

```tsx
// Shared element: the highlight slides between items
{active && <motion.span layoutId="nav-pill" className="pill" transition={spring.mechanical} />}

// Presence: list rows/toasts leave instead of vanishing (exit ≈ 60 % of enter)
<AnimatePresence mode="popLayout" initial={false}>
  {items.map(i => <motion.li key={i.id} layout exit={{ opacity: 0, scale: .96, transition: { duration: .18 } }} />)}
</AnimatePresence>

// Scroll-linked without GSAP: progress of one element through the viewport
const ref = useRef(null);
const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30 }); // for progress bars
```

Vanilla (Laravel/Blade, plain HTML, Astro):

```js
import { animate, scroll, inView, stagger } from 'motion';
inView('.scene', (el) => { animate(el.querySelectorAll('[data-rise]'), { y: [24, 0], opacity: [0, 1] }, { delay: stagger(0.09) }); });
scroll(animate('.read-progress', { scaleX: [0, 1] }));   // uses ScrollTimeline when the browser has it
```

(Hidden start states for vanilla still live under `.armed`.)

**Bundle:** in large apps use `LazyMotion` + `m.div` with `domAnimation`
(add `domMax` only for layout/drag). Don't import `motion` into a server
component; wrap it in a small `'use client'` file.

**Pitfalls:** `layout` on an element inside a scaled/transformed parent
distorts children (add `layout` to the child too, or `layout="position"`);
`AnimatePresence` needs a stable `key` and a direct child; animating
`height: 'auto'` is a layout animation — prefer `layout` (transform-based)
or a fade; `whileHover` alone has no touch answer (`high-end.md` §5).

## 9. WebGL scenes (three.js, OGL, raw WebGL)

Only when the signature moment is genuinely spatial (a product you can
turn, a material, a field of objects that reacts) — `high-end.md` §1b.
A 3D blob behind a headline is decoration, not a reason.

- **One canvas, many scenes.** A single fixed, full-viewport canvas behind
  the DOM, with each scene drawn into the rectangle of a DOM placeholder
  (read the placeholder's rect on resize/scroll, set viewport + scissor).
  Many canvases mean many GL contexts; browsers drop the oldest after ~16.
- **DOM stays the content layer.** Headings, copy, links and work titles
  are real DOM over the canvas — selectable, translatable, readable. Images
  used as textures still exist as `<img alt>` in the DOM (the texture
  source, or visually hidden); a portfolio whose work only lives in GL
  textures is invisible to search and screen readers.
- Tiers, payload, fallbacks and canvas accessibility: `webgl.md` §3–4.
  Lost context → the poster still. A preloader only with real progress
  (bytes, not a timer) and the DOM headline visible underneath it.
- **Pointer reactions** (objects that push away, follow, tilt) go behind
  `(hover: hover) and (pointer: fine)`; touch gets the idle animation.
- Check: Performance panel at 4× CPU slowdown while scrolling, GPU < 16 ms
  per frame; `verify.js` `nativeScroll` must pass.

## 10. Interruption, springs, velocity

People change their mind mid-animation: they close a menu that is still
opening, or catch a sheet as it falls. Test every toggle by reversing it
halfway. It must turn around from where it is, without a jump or a wait.

| Built with | Reversed halfway | So use it for |
| --- | --- | --- |
| CSS `@keyframes` | restarts from the first frame: jumps | loops and one-shot entrances |
| CSS `transition` | continues from the current value, speed drops to 0 | hover, menus, anything ≤ 250 ms |
| View Transition | skips to the end | navigation |
| Spring in JS | keeps position **and** speed | drag, sheets, followers, longer toggles |

**Choose the spring by what the thing is.** `response` ≈ seconds to get
there; `damping` 1 = no overshoot, .75 = 3 %, .6 = 10 %.

| Thing | response | damping |
| --- | --- | --- |
| Switch thumb, tab indicator, checkbox | .25 | 1 |
| Menu, popover | .3 | 1 |
| Sheet, drawer, large panel (heavy: it doesn't wobble) | .4–.5 | 1 |
| Small object let go of (card, chip, pin) | .35 | .75 |
| Something that follows the pointer | .25–.5 | .8 |
| A celebration, in a playful direction only | .45 | .6 |

Overshoot needs a cause: a throw may bounce, a click on "Save" may not.
Opacity and colour never overshoot.

```js
const still = matchMedia('(prefers-reduced-motion: reduce)');
// One exact step of a damped spring: the same path at 60 and 120 Hz.
function springStep(s, target, dt, response, damping) {
  const w = 2 * Math.PI / response, d = s.x - target;
  if (damping >= 1) {
    const c = s.v + w * d, e = Math.exp(-w * dt);
    s.x = target + (d + c * dt) * e; s.v = (s.v - w * c * dt) * e;
  } else {
    const wd = w * Math.sqrt(1 - damping * damping), e = Math.exp(-damping * w * dt);
    const cos = Math.cos(wd * dt), sin = Math.sin(wd * dt), b = (s.v + damping * w * d) / wd;
    s.x = target + e * (d * cos + b * sin);
    s.v = e * (s.v * cos - (d * wd + damping * w * b) * sin);
  }
}
function spring(x, write, { response = .3, damping = 1 } = {}) { // px
  const s = { x, v: 0 }; let target = x, raf = 0, last = 0, rest = null;
  const stop = (t) => { cancelAnimationFrame(raf); raf = 0; s.x = target = t; s.v = 0; write(t); };
  const tick = (now) => {
    springStep(s, target, Math.min(.064, (now - last) / 1000), response, damping); last = now;
    if (Math.abs(s.x - target) < .1 && Math.abs(s.v) < 1) { stop(target); rest?.(); return; } // the loop sleeps
    write(s.x); raf = requestAnimationFrame(tick);
  };
  return {
    get x() { return s.x; },
    // New target, same position and velocity. Pass v only when a finger lets go.
    to(t, { v = s.v, onRest = null, response: r = response } = {}) {
      target = t; rest = onRest; s.v = v; response = r;
      if (still.matches) { stop(t); rest?.(); return; }
      if (raf) return;
      if (s.x === t && !v) { rest?.(); return; } // already there
      last = performance.now(); raf = requestAnimationFrame(tick);
    },
    hold(t) { rest = null; stop(t); }, // the finger owns it
  };
}
```

The loop sleeps once settled. Hand-off rule: on release pass the finger's
velocity in px/s (`to(target, { v })`); starting from 0 makes the object
visibly stop in the hand first. `motion-catalog.md` uses this for the
pointer field, the magnetic button and the sheet.

**The same curve in CSS**, when nothing needs velocity: sample `springStep`
at ~20 even steps from 0 to 1 into `linear(…)`. Duration belongs to the
curve: `response × 1.2` for damping 1, `response × .85 / damping` below. For
.35 / .75 (a small object lands):

```css
transition: transform 397ms linear(0, .058, .191, .353, .514, .657, .775, .867, .933, .978, 1.005, 1.021, 1.027, 1.028, 1.026, 1.021, 1.017, 1.012, 1.009, 1);
```
