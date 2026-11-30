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
| A handful of one-shot reveals | the IntersectionObserver bootstrap in `motion-catalog.md`; no library |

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

**Sequence inside a scene:** eyebrow → headline (by line) → visual → body
→ actions, each `--stagger` apart, overlapping, never waiting for the
previous one to finish. Exits are faster than entrances (≈ 60 %).

**Direction carries meaning:** forward / deeper moves in from the right or
below, back returns the way it came; a modal or popover grows from its
trigger, not from the screen centre. A user gesture (click, scroll, Esc)
always interrupts a running animation; nothing blocks input while it
plays. Inactive states dimmed for storytelling stay at opacity ≥ .25 and
get `aria-hidden` (an element at .1 reads as a rendering bug). Stagger
60–120 ms for scene reveals; 30–50 ms per row when a list mounts.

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
- Pin with `pin: true` and let ScrollTrigger add the spacer; never pin an
  element whose ancestor has `overflow: hidden` or a transform.
- Mobile: `mm.add('(max-width: 767px)', …)` with a shorter `end`, or no pin
  at all (stacked steps).

**Image converge / scatter** (photos fly in from the edges and settle
around a statement, as in a gallery wall):

```js
gsap.utils.toArray('.converge img').forEach((img, i) => {
  gsap.from(img, { x: () => gsap.utils.random(-40, 40) + 'vw', y: () => gsap.utils.random(-30, 30) + 'vh',
    rotate: gsap.utils.random(-12, 12), scale: .6, ease: 'none',
    scrollTrigger: { trigger: '.converge', start: 'top bottom', end: 'center center', scrub: 1 } });
});
```

**Headline by lines/words:** GSAP SplitText (free) with `mask: 'lines'`,
or split by hand into `<span>` lines; animate `yPercent: 110 → 0` with
`--stagger`. Keep the real text in the DOM once: a visually hidden span
with the phrase, and `aria-hidden="true"` on the split pieces (letters,
or the duplicate copy a hover text-roll keeps). Otherwise screen readers
spell "L e t ' s" or read the label twice; `verify.js` `splitText` finds it.

**Velocity-aware motion:** fast flicks shouldn't trigger long
choreography. Read `self.getVelocity()` in `onUpdate`; above ~2500 px/s,
jump to the end state (`tl.progress(1)`) instead of playing the entrance.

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

For progress bars, parallax and "reveal while crossing the viewport":

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
    .parallax { animation: drift linear both; animation-timeline: view(); }
    .read-progress { transform-origin: left; animation: grow linear both; animation-timeline: scroll(root); }
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(40px); } }
@keyframes drift { from { transform: translateY(-8%); } to { transform: translateY(8%); } }
@keyframes grow { from { transform: scaleX(0); } }
```

Browsers without support show the end state (no `@supports` match), which
is the correct fallback. Named timelines (`scroll-timeline-name`,
`view-timeline-name` + `timeline-scope`) let one element's scroll drive
another's animation, enough for a simple pinned scene with `position:
sticky`.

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
`view-transition-name`. Unsupported browsers just navigate. Livewire
`wire:navigate`, Next.js and Nuxt have their own hooks; see the stack file.

Give each transition a meaning: the clicked card's image *becomes* the
detail hero; a tab's content slides in the direction of the tab. No
cross-fade-everything.

## 7. Budget and checks

- Animate only transform, opacity, filter, clip-path, and CSS variables
  that feed them. `scrub` tweens of `width/height/top/left` are the most
  common cause of jank on scroll.
- Measure layout once (on resize), then animate with transforms (FLIP);
  never read `getBoundingClientRect` inside a scroll/frame loop.
- `will-change` only while animating; remove it after. Don't animate a CSS
  custom property that many descendants inherit — each frame restyles the
  whole subtree; animate the element's own transform instead.
- One animation system per component tree: GSAP and Motion both measure
  layout; mixing them on the same elements causes fights and jumps.
- React: pointer and scroll values never go through `useState` (a
  re-render per frame); use refs, GSAP `quickTo`, or Motion's
  `useMotionValue` / `useTransform`.
- One scrubbed scene active at a time; kill or pause triggers off-screen
  (`toggleActions`, `ScrollTrigger.batch`).
- After building, scroll the whole page at 4× CPU slowdown (DevTools) and
  run `verify.js` (its `performance` block). Long tasks over 50 ms during
  scroll → simplify that scene.
- Log the moves you used with `learn.py build` (`scroll-scrub`,
  `pinned-steps`, `view-transition`, `smooth-scroll`, `split-lines`,
  `image-converge`…).

## 8. Motion (motion.dev, formerly Framer Motion)

Package `motion` (`framer-motion` is the old name; same API). React imports
from `motion/react`, vanilla JS from `motion`. If the Motion MCP server /
`/motion` skill is installed (`npx motion-ai`), use it to look up current
API details instead of guessing.

**Springs, not durations, for UI.** Interactive things (toggles, sheets,
drag release, tab indicators) feel physical with springs. Use the
designer-friendly form so the personality token maps directly:

```tsx
const spring = {
  calm:       { type: 'spring', visualDuration: 0.5, bounce: 0 },
  mechanical: { type: 'spring', visualDuration: 0.25, bounce: 0 },
  playful:    { type: 'spring', visualDuration: 0.4, bounce: 0.25 },
};
// entrances that aren't interactive keep the CSS tokens: ease [.16, 1, .3, 1]
```

Bounce above 0.3 reads as a toy; never on panels.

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
// Shared element: the tab/nav highlight slides between items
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

// Stagger children with variants (title → visual → details)
const list = { show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
const item = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } };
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
- **Canvas is decoration to assistive tech:** `aria-hidden="true"` on the
  canvas, plus a text equivalent when the scene explains something
  (`craft-baseline.md` §2).
- **Pixel budget:** `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`
  (2 at most); halve it while the user scrolls fast or on low-end
  (`navigator.hardwareConcurrency <= 4`). Render on demand when nothing
  moves; stop the loop when the tab is hidden or the canvas is off screen.
- **Fallbacks:** no WebGL / context lost → a poster image of the scene's
  best frame. Reduced motion → that same still frame, or the scene frozen
  with pointer reactions only.
- **Loading:** compress geometry (Draco/Meshopt) and textures (KTX2/Basis);
  first screen interactive in ≤ 3 s on a mid laptop. A preloader is allowed
  only with real progress (bytes, not a timer) and the DOM headline
  visible underneath it (`high-end.md` §7).
- **Pointer reactions** (objects that push away, follow, tilt) go behind
  `(hover: hover) and (pointer: fine)`; touch gets the idle animation.
- Check: Performance panel at 4× CPU slowdown while scrolling, GPU < 16 ms
  per frame; `verify.js` `nativeScroll` must pass.
