# Mobile: design the phone version, don't stack the desktop one

The phone gets its own scene plan, crops and line breaks. Read this when
planning a page or panel and before building each scene. Covered elsewhere:
contrast, focus, budgets (`craft-baseline.md`), engines (`motion-engine.md`),
video (`art-direction.md` §5). Support data: MDN, Dec 2026.

## 1. Recompose each scene

Add a column to the scene plan: `on a phone: keep | cut | reorder | crop |
becomes`. A scene whose entry is "stacks" isn't designed yet.

- **One proof per screen** gets the width; the rest goes below, behind a tap,
  or out. Cut what needed the side space (floating chips, second image,
  connector lines) and copy that repeats the visual.
- **Reorder in the DOM**, not with `order`, `row-reverse` or grid placement, on any
  screen size: focus and screen readers follow the source, so Tab jumps back or up
  (`verify.js` `tabOrder`). If phone and desktop need different orders, write the
  phone's and place only a part with nothing to press, such as the picture, elsewhere on
  desktop. `reading-flow` fixes this in CSS, but only in Chrome and Edge (137+), so don't
  rely on it. Usual order: claim → visual → proof → action.
- **Crop, don't shrink.** A whole dashboard at 375 px is grey noise; show one
  card of it at real size, running off an edge.
- A scene over two phone screens tall turns its repeated items into a strip,
  an accordion or a "Tümünü gör" link.

| A pinned desktop scene of… | becomes |
| --- | --- |
| peers to browse (variants, rooms, cases) | swipe strip (§6) |
| ordered steps that need their picture | stepper: one picture, numbered buttons, "Sonraki" |
| ordered steps that read fine as text | vertical steps joined by a line |
| one transformation (before → after) | a short pin (≤ 150svh) or two stills |
| atmosphere | one static frame: Frame 2 (`high-end.md` §1b) |

## 2. First screen and viewport units

375×812 and 360×640 are device sizes; browser bars take part of them. Plan
the first screen for about 375×640 and 360×520 (estimates, bars differ). It
holds the claim, one supporting line, the primary action and the top of the
visual. When they don't all fit, the supporting line moves below the action.

| Unit | Assumes bars | Use for |
| --- | --- | --- |
| `svh` | shown | first-screen and pinned-scene height: always fits, never moves |
| `dvh` | follows them | sheets, menus, app shells (`max-height: 85dvh`) |
| `lvh` | hidden | fixed backgrounds that must not show a gap |

- Scenes in the flow use `min-height: 100svh`, not `dvh`, which changes while
  the bar slides and makes content jump.

## 3. Type at phone width

**Size display type from the longest word.** A bold grotesk takes up to
0.55em per letter: `max px ≈ content width / (0.55 × letters)`. At 360 with
20 px margins, 16 letters fit at 36 px, "entegrasyonlarınızı" (19) at 30.
If that is timid, use a condensed face or rewrite the headline.

**Browsers don't hyphenate Turkish:** a word of 15 letters overflows a narrow column whatever `hyphens` says. `hecele()` in §3b puts the soft hyphens in.
Flex and grid children also need `min-width: 0`.

**Fluid sizes must survive zoom.** Pure `vw` doesn't grow when the visitor
zooms. Mix in rem, keep max ≤ 2.5 × min, test at 200 %:
`clamp(2rem, 1.4rem + 2.8vw, 4rem)`. Cap it by the longest word, or a reader with larger browser
text gets it cut off: `min(clamp(…), calc((100vw - 40px) / (.6 * 12)))`, 12 = its letters.

- Body 16–17 px, secondary ≥ 14; one side margin (16–20 px) for the page.
  A display/body jump of 2–2.5× is enough.

## 3b. Long Turkish words

Tried in December 2026: Chrome and Safari's engine on a Mac break long English, German and French
words with `hyphens: auto`, and no Turkish one, so the word overflows. Turkish syllables are regular; put the soft hyphens in yourself, on the server or while building:

```js
const VOWEL = 'aeıioöuüâîûAEIİOÖUÜÂÎÛ';
function hecele(text, { least = 12, edge = 3 } = {}) { // soft hyphens in long words only, never closer than `edge` letters to an end. Plain text, not HTML, addresses or code
  return text.replace(/(?<![\p{L}@./-])\p{L}+(?![\p{L}@/]|\.\p{L})/gu, (w) => { if (w.length < least) return w;
    const v = [...w].flatMap((c, i) => VOWEL.includes(c) ? [i] : []); let out = '', from = 0; // a consonant before a vowel begins the syllable: değer-len-dir-me, kont-rol
    for (let k = 1; k < v.length; k++) { const at = v[k] - (v[k] - v[k - 1] > 1); if (at >= edge && w.length - at >= edge) { out += w.slice(from, at) + '\u00ad'; from = at; } }
    return out + w.slice(from); });
}
```
```css
h1, h2, p { hyphens: manual; overflow-wrap: break-word; } h1, h2 { text-wrap: balance; } p { text-wrap: pretty; }
```

`break-word` is only the net: it cuts without a hyphen. In a headline look where it breaks, or write a shorter word.

## 4. Thumb reach, bars, safe areas

- Primary action in the lower half or a bottom bar; back, close and rare
  actions on top. Real actions are 44–48 px high (the icon may be 20).
- **A sticky action bar** is for long pages whose action scrolls away
  (product, booking). One action plus the price or one icon, ≤ 72 px. It
  appears when the in-page button leaves the screen and hides when that
  button or the footer shows. No button in the page itself: the bar is there from the start, and hides
  while the part it leads to (hours, form) is on the screen.
- **One bottom layer at a time.** On a page with its own buy bar, hide the
  global tab bar and lift floating widgets through one class on `html`:

```css
:root { --bar: 0px; --inset-max: env(safe-area-max-inset-bottom, 36px); }
html.has-buybar { --bar: 64px; }
html.has-buybar .tabbar { display: none; }
html.has-buybar { scroll-padding-bottom: calc(var(--bar) + 12px); } /* Tab never stops under the bar */
html.has-buybar body { padding-bottom: calc(var(--bar) + var(--inset-max)); }
.chat-launcher { position: fixed; bottom: calc(var(--bar) + 16px + env(safe-area-inset-bottom, 0px)); }
.buybar { position: fixed; inset-inline: 0; box-sizing: border-box;
  min-height: calc(var(--bar) + var(--inset-max)); padding: 8px 16px calc(8px + var(--inset-max));
  bottom: calc(env(safe-area-inset-bottom, 0px) - var(--inset-max)); }
```

  The insets are 0 without `viewport-fit=cover` in the viewport meta; with it,
  header and sides need `max(16px, env(safe-area-inset-left))` too. The bar
  pads by the maximum inset and moves by the current one, because Chrome on
  Android changes the inset during scroll and padding would re-layout.
- **Fixed bars sit directly under `body`.** An ancestor with `transform`,
  `translate`, `scale`, `rotate`, `filter`, `backdrop-filter`, `perspective`,
  `contain: paint`, `content-visibility: auto` or a matching `will-change`
  becomes the containing block, and the bar scrolls away with the page. Usual
  culprit: a page-enter wrapper whose animation fills `both`.
- **Never mount a second stateful cart or booking component for the bar.**
  Both handle the same events and the item is added twice. Mirror the first:

```js
barBtn.addEventListener('click', () => mainBtn.click());
const sync = () => { barPrice.textContent = mainPrice.textContent; barBtn.disabled = mainBtn.disabled; };
new MutationObserver(sync).observe(mainForm, { subtree: true, childList: true, characterData: true, attributes: true });
sync(); // the bar must live outside mainForm, or sync triggers itself
```

## 5. Forms and the keyboard

- Fields render at **≥ 16px**, or iOS zooms in on focus. It slips in through `font: inherit` when the field sits in a 15 px
  label: write `input, select, textarea { font: inherit; font-size: max(1rem, 16px); }`. Never fix that with
  `maximum-scale=1`.
- Say what each field is: `type="tel" autocomplete="tel"`; `type="email"
  autocomplete="email"`; SMS code `inputmode="numeric"
  autocomplete="one-time-code"` in one field, not six; price
  `inputmode="decimal"`, accepting `,` and `.`; TCKN and card
  `inputmode="numeric"`, not `type="number"`. `enterkeyhint` only
  relabels the key; the handler is yours.
- By default the keyboard covers the page on iOS and Android: only the
  visual viewport shrinks and a fixed bottom bar ends up behind it. So submit
  follows the last field **in the flow**, bottom bars hide while a field has
  focus, and errors go under the field, not in a bottom toast.
- Something that must sit on the keyboard (chat composer):
  `interactive-widget=resizes-content` in the viewport meta (Chrome and Firefox on Android,
  Safari 27.3). It shrinks the whole page, so every fixed bottom bar and `dvh` box moves up too:
  only on the chat page. Older iPhones have to be measured; where the meta works, `kb` stays 0:

```js
const vv = window.visualViewport;
const place = () => {
  const kb = vv.scale === 1 ? innerHeight - vv.height - vv.offsetTop : 0;
  composer.style.transform = kb > 80 ? `translateY(${-kb}px)` : ''; // small leftovers aren't a keyboard
};
vv.addEventListener('resize', place); vv.addEventListener('scroll', place);
```

## 6. Navigation, sheets, strips, tables

| Situation | Use |
| --- | --- |
| Landing page | logo, one action, menu button; the menu is a full scene |
| App or shop, 3–5 equal places used every visit | bottom tab bar, icon **and** label; more places → 4 tabs + "Menü" |
| Filters, sorting, options for this screen | bottom sheet |
| Several steps or a long form | a page with its own URL |

A tab bar holds places, never actions. Back closes an open menu or sheet
before it leaves the page: `assets/back-closes.js` does it for any `<dialog>` and
keeps the history clean (`backCloses(menu)`). A form with typed text in it: `recipes.md` "A form in a dialog".

**Full-screen menu.** A native dialog: focus trap, `Esc` and focus back on the
button come free. Hide `.open` where the wide nav shows (its sub-menus: `recipes.md` "Site menu"). The word "Menü" beats
three lines.

```html
<button class="open" commandfor="menu" command="show-modal">Menü</button> <!-- in the header, next to the wide nav -->
<dialog id="menu" aria-label="Menü">
  <button class="close" commandfor="menu" command="close">Kapat</button>
  <nav aria-label="Ana menü"><a href="#dersler" aria-current="page">Dersler</a> …</nav>
</dialog>
<style>
  #menu { inset: 0; width: 100%; height: 100dvh; max-width: none; max-height: none; border: 0; padding: 16px 20px max(20px, env(safe-area-inset-bottom)); }
  #menu nav { display: grid; align-content: end; min-height: calc(100% - 48px); } /* links by the thumb; min-height: with height, a phone on its side cuts off the first ones */
  html:has(#menu[open]) { overflow: hidden; }
  @media (prefers-reduced-motion: no-preference) {
    #menu { opacity: 0; transition: opacity 160ms ease-in, display 160ms allow-discrete, overlay 160ms allow-discrete; }
    #menu[open] { opacity: 1; transition: opacity 240ms var(--ease); @starting-style { opacity: 0; } }
  }
</style>
<script>
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.close(); }); // "#dersler" would scroll behind the menu
  matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) menu.close(); });
  if (!('commandForElement' in HTMLButtonElement.prototype)) { // before Chrome 135, Firefox 144, Safari 26.2
    document.querySelector('.open').onclick = () => menu.showModal();
    menu.querySelector('.close').onclick = () => menu.close();
  }
</script>
```

**Bottom sheet** (code: `motion-catalog.md`): a `<dialog>` + `showModal()`
gives focus handling, `Esc`, an inert page behind and the top layer, so no
transformed parent can trap it. Max height `85dvh`, bottom padding
`max(16px, env(safe-area-inset-bottom))`, `overscroll-behavior: contain`, and
`html:has(dialog[open]) { overflow: hidden }`.
Always a visible close button; a grab handle only if dragging works. One sheet
at a time, inputs near its top.

**Swipe strip** (base code: `motion-catalog.md`):

- The next card shows by 40–70 px (`grid-auto-columns: min(82%, 340px)`) at
  360 **and** 430; a card that fits exactly hides the rest.
- Full-bleed track, `padding-inline` equal to `scroll-padding-inline`, so card
  one lines up with the page margin; `overscroll-behavior-x: contain`.
- Over four items: "2 / 6" or buttons (`::scroll-button()` is Chromium only).

**Tables**, by the reader's job:

- *Find one row* → a real list: name and key number on line one, state and
  date on line two, tap for the rest.
- *Compare columns* → keep the table in a scrolling wrapper (`tabindex="0"`,
  `role="region"`, a label); freeze the first column (`position: sticky;
  left: 0`, opaque background); cut the last visible column mid-way as the cue.

## 7. Touch

- Hover styles sit in `@media (hover: hover) and (pointer: fine)` (some
  Samsung phones match `hover` alone). Prices, names and actions that desktop
  reveals on hover are always visible.
- `-webkit-tap-highlight-color: transparent` only **with** an `:active` answer
  (`scale(.98)`, ≤ 100 ms).
- Every gesture has a visible button too. Sliders and drag handles start
  ≥ 24 px from the side edges, where the system's back swipe lives.
- Custom horizontal drag: `touch-action: pan-y` and handle `pointercancel`.
  `touch-action: none` only on a map or canvas that doesn't fill the screen;
  otherwise it traps scroll and blocks zoom.
- `overscroll-behavior-y: contain` on `html` (no pull-to-refresh) only where
  a reload loses work: editor, drawing, checkout.

## 8. Motion on phones

- **Start an entrance when it is seen.** The hero visual on screen at load on
  desktop is one screen down on a phone; a load-triggered animation is over
  before anyone arrives. Use an IntersectionObserver for all of them, hero
  included, and restart a story loop from frame 0 on entry.
- The headline and LCP image never start at `opacity: 0`: Chromium skips
  invisible elements for LCP and slow phones show an empty screen.
- Drop cursor effects, decorative drift, smooth-scroll libraries, animated blur
  (depth that explains stays: `depth.md`, with its px floor); one
  loop on screen at most. Keep the signature moment and press feedback. Travel 12–24 px, not 40–80.
- ScrollTrigger already ignores address-bar resizes on touch-only devices
  (`ignoreMobileResize`). Don't undo it with your own `resize` → `refresh()`;
  refresh when the **width** changes.

## 9. Pictures and weight

- A wide photo at 375 px turns its subject into a dot. Key images get a phone
  crop, with type moved off the picture:

```html
<picture>
  <source media="(max-width: 640px)" srcset="oda-4x5-480.avif 480w, oda-4x5-828.avif 828w" sizes="100vw" width="828" height="1035">
  <img src="oda-16x9.avif" width="1600" height="900" alt="Bahçeye bakan muayene odası" fetchpriority="high">
</picture>
```

- 2× (≈ 828 px) is enough for photos on 3× screens. First image
  ≤ 120 kB.
- `aspect-ratio` is a preference: a box with stacked children grows past it
  and pushes absolutely positioned overlays off the picture. The ratio box
  holds **only** media and overlays; captions go outside.
- Text inside an `<svg>` shrinks with the drawing: a 17 px label in a 640-wide
  viewBox is 9 px here. Set labels as HTML over it, or draw a phone version.
- `display: none` still ships a desktop visual's code: mount canvas and maps
  after a `matchMedia` check.
- Mid-range Android at 4× CPU slowdown is the bar. Usual culprits: backdrop
  blur on sticky bars, big shadows on moving cards.

## 10. Landscape, small tablets, foldables

- **A short window** is a phone on its side, and also any laptop zoomed to 400 %: 1280×1024 becomes
  320×256 (WCAG 1.4.10). Zoom enlarges the bars, not the window, so a 64 px header and a 100 px buy bar
  leave a third of it to read in. No pins there, and every fixed or sticky bar goes back into the flow:
  `@media (max-height: 500px) { .site-header, .buybar { position: static } }`. Ask for the height only, not
  `orientation`. A box that must stay (consent, side menu) gets `max-height: 50dvh; overflow-y: auto`.
  `probe.mjs` reports it as `zoom400`; open menus and dialogs you check by hand.
- Phone browsers may enlarge text on their own in blocks as wide as the screen, without
  redoing the layout; turned sideways, a paragraph can outgrow the heading scale beside it. Put
  `html { -webkit-text-size-adjust: 100%; text-size-adjust: 100% }` in the base CSS unless a
  reset already has it (Tailwind's does). The prefixed line is the one iPhones read. Chrome's
  phone emulation doesn't show the problem: turn a real iPhone.
- 600–900 px is its own layout: two columns, sheets become centred dialogs. A drawing that fills a phone's width is 800 px tall
  at 768 and pushes its own controls off the screen (two of four test sites): cap it at about `55svh`, or set the controls beside it.
- An unfolded foldable is nearly square and resizes live: container queries
  (`panel-patterns.md` §2), state kept on resize, no text or buttons across the middle.

## Level check: designed or merely responsive?

Score 0–2 each, reported apart from the desktop score. Under 12 of 16: fix
the lowest rows first. No form: row 8 scores menu and sheets.

| # | Question | 0 (responsive) | 2 (designed) |
| --- | --- | --- | --- |
| 1 | Composition | columns stacked in order | own phone form per scene, something was cut |
| 2 | First screen | headline and half a picture | claim, action, cropped visual above the bars |
| 3 | Type | split or overflowing words | lines and `&shy;` set, clear jump |
| 4 | Reach | action on top or scrolled away | action under the thumb, one bottom layer |
| 5 | Pictures | same file, smaller | phone crops, readable product details |
| 6 | Touch | dead hovers | press feedback, strips with a cue |
| 7 | Motion | desktop timeline, or all off | signature re-staged, plays when seen |
| 8 | Input | default fields, covered button | right keyboards, autofill, submit reachable |

## Test list (360×640, 375×812, 430×932)

1. `document.documentElement.scrollWidth <= innerWidth`; if not, `verify.js`
   (`horizontalOverflow`) names the cause. When nothing visible sticks out it is a
   hidden label in a swipe strip: `position: relative` on every scroller.
2. First screen again at 375×640 and 360×520: claim and action visible.
3. Scroll to the middle and end: each fixed bar's rect hasn't moved, and it
   doesn't cover the footer's last link.
4. Headings: no word cut without a hyphen, no lone short last word.
5. Computed `font-size` ≥ 16px on every field.
6. Reload, wait 3 s, then scroll: each entrance starts on arrival.
7. Tap menu, sheet, strip and bar. Add to cart **once** from the bar: the
   quantity is 1. Back closes the sheet.
8. Part of the next card shows in every strip, at all three widths.
9. Zoom 200 % and 400 %, and 812×375: all text and actions reachable.

Emulation shows no keyboard, moving address bar, safe areas or edge swipes.
Check them on a device or the iOS Simulator (Safari 26 had fixed-bar position
bugs), or name them as unchecked in the report.
