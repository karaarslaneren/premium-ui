---
name: premium-ui
description: Designs premium, product-specific interfaces with purposeful motion — landing pages AND app panels/dashboards — inside an existing project. Studies the codebase first (product, real prices and limits, stack), proposes 2–3 directions as full-size live first screens, builds the chosen one and audits it in a browser. Also handles one component family ("sadece inputlar", "tablo tasarımı") or one page piece (pricing, booking, sign-in, filters, panel chart, before/after, site e-mail). Use whenever a page, section, panel or component family should look or move better — "premium", "profesyonel", "şık", "modern", "animasyonlu", "yeniden tasarla", "yapay zekâ yapmış gibi duruyor", a tanıtım sayfası, a dashboard redesign, 3D or parallax on a product page — or a reference site with "bu tarzda" / "like this", even if they don't say "design". Do NOT use it for a one-value tweak (one colour, one gap, a typo), pure backend work, logos or brand kits, slide decks, or a chart on its own — handle those directly.
---

# Premium UI

Premium is not "more effects". It is: one clear visual idea, type and spacing
that feel deliberate, and motion that **explains the product**. A reader should
understand what the product does by watching the page move.

Reference files (read the one the task needs, not all). A landing page needs
`direction-finding.md`, `copy.md`, `high-end.md` §1–1b, `mobile.md` §1–4 and
`human-look.md`; without photos also `drawing.md`; with something to operate also
`interaction.md` §1–2. A panel needs `panel-patterns.md` §1–6 and the sections its
screens use, `panel-shapes.md`, `direction-finding.md` §1–2a, `mobile.md` §1 and
§4–6, `copy.md` §6–8. Open the rest when a step names it.

- `references/direction-finding.md` — how to derive directions from the product's world so every project doesn't get the same look. Read before any proposal or "you choose".
- `references/type-library.md` — faces grouped by genre with character notes, all checked for Turkish glyphs, and how to wire them (weights, latin-ext, form controls, tokens) so nothing falls back. Pick faces from here, not from memory.
- `references/high-end.md` — the bar: scenes instead of stacked sections, the brand shape as a system, real pictures, explorable real data, chrome, choreographed motion, and the level check. Read before planning or reviewing a landing page.
- `references/redesign.md` — an existing page or panel: look first and decide the depth (rebuild, polish, or leave it), what a redesign may never change, the before/after keeps check, the order of passes, waivers for `verify.js` warnings. Read before touching a screen that already works.
- `references/component-craft.md` — when the request is one component family (inputs, buttons, tables…): scope rules, state matrix, variants, recipes, form flow, choosing the control, native overlays.
- `references/recipes.md` — tested, native-first code for common page pieces: pricing table, booking (day and time), accordion / SSS, tabs, sign-in, filtered list (shop, catalogue), photo upload, toast with undo, consent bar, chat window, e-mails the site sends, reading page (article), contact with "open now", before/after pictures, not-found and error pages, more than one language, photo gallery; and an index of the other recipes. Look here before writing one of these by hand.
- `references/proposal-board.md` — when a board is needed, how to propose two (at most three) directions as full-size first screens with the project's real assets, and what to do after a rejection.
- `references/motion-catalog.md` — single animation techniques, with when to use them and drop-in code.
- `references/motion-engine.md` — scroll-linked, choreographed motion: choosing GSAP/ScrollTrigger, Motion (motion.dev), CSS scroll timelines or View Transitions, choreography tokens, master timelines, page transitions, WebGL scenes (one canvas, DOM as content layer, fallbacks), motion budget. Also interruption and springs by object (§10), when not to animate, modern CSS support, jank diagnosis.
- `references/interaction.md` — what a page or panel does when touched: explanation or trick, a small tool as the page's main attraction, results during the drag, reordering, the clicked thing becoming the next screen, vibration. Read when planning a signature moment or any drag.
- `references/depth.md` — parallax and scroll-made depth that explains: when it earns its place, speeds from distances, a window onto a still scene, zoom from detail to whole, sheets that hand over, a long passage; tested native code. Read before any parallax or pinned scene.
- `references/art-direction.md` — image inventory and one treatment for all photos, shot lists when there are none, visuals drawn from real data, type as image.
- `references/drawing.md` — strong pictures without photographs or 3D: choosing the technique from how the product is made, what separates a drawing from clip-art, engraving, halftone, technical drawing, the word as picture; with `assets/ink.mjs`. Read whenever good photos are missing.
- `references/copy.md` — headlines and scene text that carry the design; buttons, errors, empty states; Turkish grammar in templates and phrases that sound translated.
- `references/mobile.md` — designing the phone version: recomposing scenes, svh/dvh, Turkish words at phone width, thumb reach and bottom bars, keyboard, sheets, strips, tables, touch, phone motion; its own level check and test list. Read when planning any page or panel.
- `references/webgl.md` — the optional 3D tier: getting a scene from a truth about the product, light like a photograph, a tested minimal scene, stack, budget, fallback, common faults.
- `references/panel-patterns.md` — app screens: the overview's shape from the operator's job, density, the panel's signature, charts, tables, finding, list → detail, settings, live data, roles, dark ladder, keyboard; its own level check. Read before any panel work.
- `references/panel-shapes.md` — how to draw a ledger that reconciles, a pipeline with age in stage and a monitor where only the exception is loud; how a panel gets a face from the trade's own record, colour budget, silent test. Read after `panel-patterns.md` §1.
- `references/craft-baseline.md` — type/spacing scales, accessibility, performance budget, copy, loading/empty/error states.
- `references/human-look.md` — the last pass on every finished page so it doesn't look AI-made: eight steps that put the owner's own facts into it, measured tells (81 generated against 38 established pages), and popular "tells" that aren't. Read before showing any page.
- `references/visual-critique.md` — how to look at the board and each built section (screenshots, six questions, fix and re-shoot) before the user sees it.
- `references/learning.md` — the skill's memory across sessions: recall what earlier boards used and what went wrong, log choices and feedback, distil lessons. Read at the start of every session.
- `references/pitfalls.md` — stack-agnostic mistakes that already happened once; check before shipping.
- `references/sectors/<sector>.md` — benchmarks of real sites in one sector: the category's default looks to stand apart from, content patterns that worked, conversion rules, legal limits, the domain's raw nouns. Read the matching one during `direction-finding.md` §1 as the "neighbours" map, never as a look to copy:
  `womens-health.md` (kadın doğum, jinekoloji, tüp bebek, gebelik; also useful for any single-doctor site — 53 sites, Nov 2026).
- `references/stacks/<stack>.md` — framework-specific recipes and pitfalls. Read **only** the one matching the project:
  `laravel-livewire.md` (Blade, Livewire, Flux), `react-next.md` (React, Next.js, shadcn/ui), `vue-nuxt.md` (Vue, Nuxt, Inertia + Vue).
  For anything else (Svelte, Astro, plain HTML…) apply the generic rules.
- `references/prompt-template.md` — the brief to ask the user for when they give too little.

Bundled files:

- `assets/proposal-board.html` — the proposal board template (step 0).
- `assets/component-board.html` — the component board template: variants × states, light and dark (component scope).
- `assets/stage.js`, `assets/stage-boot.js` — tested three.js harness for one still-life scene: soft shadows, sleeps when settled, sheds load, shoots its own fallback image. For `webgl.md` §2.
- `assets/combobox.js` — tested type-to-find list on top of a native `<select>` (`component-craft.md`, "Choosing the control").
- `assets/chart.js` — a line or bar chart without a library: round axis, gaps, unfinished period, direct labels, table view, arrow keys (`panel-patterns.md` §7).
- `assets/tr-fields.js` — Turkish form fields: tidies and checks phone, IBAN, T.C. kimlik no, vergi no, date and money, in the page or on the server (`component-craft.md`, "Text input recipe").
- `assets/table.js` — sorting (Turkish order, empty cells last) and bulk selection (Shift range, all matching rows) for a real `<table>` (`panel-patterns.md` §8).
- `assets/reorder.js` — tested reordering of a list by drag, arrow keys or a "Sıra" select, for `interaction.md` §3.
- `assets/filter.js`, `assets/upload.js` — tested behaviour for the filtered list and the photo upload in `recipes.md`.
- `assets/before-after.html` — tested before/after slider for `recipes.md`.
- `assets/email.html` — transactional e-mail skeleton for `recipes.md`.
- `assets/ink.mjs` — tested drawing functions (engraved solids, halftone plates, woven, knitted and tiled grids, hatch, dimension lines, Turkish capitals fitted like wood type) for `drawing.md`.
- `scripts/verify.js` — the page audit run in step 6 (now with lab performance: LCP, CLS, weight, long frames).
- `scripts/probe.mjs` — one command for all conditions (Node 22+): `verify.js` at 1440, 375 and 360×640, light, dark (system theme, or the site's own `.dark` / `data-theme` switch) and reduced motion (anything still moving, canvas and JS loops included), a Tab walk, text cut under wider spacing or unreadable on hover, blocks still blank after scrolling past them, looping demos that empty before they restart, what print and Windows contrast themes lose, and which text is missing without JavaScript. Reports only problems, with a first-screen PNG each.
- `scripts/scenes.mjs` — Node + headless Chrome: real-time scrolled screenshots, one viewport per stop, for pinned/scrubbed pages (snapshot.py's full-page shot can't show them). `--contrast` measures text over images, gradients and video on real pixels.
- `scripts/story.mjs` — before → after video of a redesign (10 s, 1080², or 1920×1080): verify.js marks the before screen's problems with redlines, a wipe reveals the after screen, the issue count drops (`redesign.md` §6). Needs ffmpeg for the mp4; `story.html` plays without it. `scripts/cdp.mjs` is its shared Chrome/pixel code with scenes.mjs.
- `scripts/inventory.js` — the keeps check for redesigns: records a page's links, forms, fields, bindings, handlers and test ids before, and lists what the new page lost after (`redesign.md` §3).
- `scripts/stretch.js` — in the page: text 35 % longer, then right to left; lists what breaks before any translation exists.
- `scripts/compare.mjs` — two or more directions (URLs or files): are they different compositions or one layout in two skins, at 1440 and 375 (`direction-finding.md` §5). Run it before showing a board.
- `scripts/study.js` — measures a reference site (scenes, type scale, palette, motion stack, chrome) in the browser; step 2.
- `scripts/snapshot.py` — when there is no browser tool: headless Chrome screenshots (desktop, mobile) of a local HTML file plus the `verify.js` report.
- `scripts/learn.py` — the memory: `recall` at the start, `board` / `choice` / `feedback` / `issue` as they happen, `lesson` at the end, `share` (opt-in) to send anonymous lessons to the skill's repo. Stored in `~/.claude/premium-ui/`, outside the plugin.
- `scripts/check-fonts.py` — checks that Google Fonts families exist and contain the needed glyphs (default ğĞşŞıİçÇöÖüÜ). Run it on every face before it goes on a board. `--fallback` prints a size-matched fallback `@font-face`, so text doesn't jump when the web font arrives; `--save` downloads the files for a page without a build step.

## Workflow

Before anything else, run `python3 scripts/learn.py recall --project <name> --for "panel laravel stok"`
(kind, stack, topic of this job)
and apply what it returns (`references/learning.md` §1): lessons, faces and
metaphors to avoid, this project's earlier boards and the user's words.

### Scope first

Decide what was asked, and do only that:

| Request | Scope | Path |
| --- | --- | --- |
| "landing", "tanıtım sayfası" | whole page(s) | steps 0–7 |
| an existing page or panel: "yeniden tasarla", "toparla", "polish", "daha profesyonel" | depth decided by looking | `redesign.md` §1 first (rebuild / polish / sound), record the keeps (§3), then steps 0–7 or only the fixes |
| "panel", "dashboard" | app screens | steps 0–7, `panel-patterns.md` |
| "şu bölüm", "hero'yu" | one section | skip the board unless no direction exists; build that section only |
| "inputlar", "butonlar", "form alanları", "tablolar" | one component family | `component-craft.md` + component board; no sections, no footer, no layout changes |

Never add sections, a footer treatment or page chrome the scope didn't ask
for. Mention extra ideas in one line at the end instead.

### 0. Propose before you build

Unless the user has already fixed a direction (or says "just build it"),
start with proposals: study the project read-only, then show a **proposal
board** — two distinct directions (a third only if it is a different kind of
answer) as full-size first screens with the project's real logo, pictures and
numbers, a panel piece and the signature animation running, plus a list of
concrete, project-specific improvements ("Bu projede önerdiklerim"). Ask the
user to pick a direction and which improvements to include, then continue.
Find the directions with `references/direction-finding.md` (composition before
colour, §2a), then follow
`references/proposal-board.md`; its §0 says when to skip the board (also when nobody is there to answer) and §5 what
to do when one is rejected. Vague words ("kurumsal", "premium", "sade") are
decoded first, with `direction-finding.md` §1b.

### 1. Understand the product before designing anything

Detect the stack first (`package.json`, `composer.json`, framework config,
component library) and read the matching `references/stacks/*.md` file — and
only that one.

Read the project: README / overview docs, routes, models, config (prices,
limits, intervals). Write down 3–5 **product truths** — concrete things the
product does ("an order comes from the marketplace, goes through the engine,
lands in the store, stock goes back out"). Every major animation must show one
of these truths. If you cannot name the truth an animation shows, cut it.

Also find the real numbers: prices, plan limits, schedule intervals, supported
integrations and their status. **Never invent figures, testimonials, customer
counts or "live" claims** — and that includes offers hidden in button copy:
"Ücretsiz başla", "14 gün ücretsiz dene", "kredi kartı gerekmez", "%20
indirim" only if the config or the user says so. Read them from config/DB, or leave them out.

Multiply the brief's numbers once: 15 returns × 3 hours is 45 hours of work, which two
people can't do in a day. Such a gap changes the design; name it and state your assumption.

### 2. Handle the reference correctly

When the user gives a reference site: measure it with `scripts/study.js`
and screenshots (`high-end.md`, "Studying a reference"), then study its
*quality* (scene rhythm, scale jump, motion timing, restraint), not its
*costume*. First find out which they mean: the same layout or the same
level (`direction-finding.md` §1b). Layout: keep the structure
recognisable, with their brand, content and more depth. Level, or no answer:
do not copy its palette, fonts, shapes or layout; a re-skin of the
reference gets rejected ("yine çok benzer oldu"). Write one sentence describing what you take from it
and one describing how this product's look will differ, before coding.

### 3. Pick one direction and set tokens first

Choose a single direction and commit. When the user lets you choose ("sen
seç", "just build it"), still derive it with `direction-finding.md` §1–2 —
quickly, in your head — instead of reaching for a familiar look; say in one
sentence which part of the product's world it comes from. Then define tokens
before any component:

- Colours: background, raised surface, ink, muted text, a faint divider, a
  control border (3:1), one brand accent; a second colour only if the product has a second kind of event. Light and dark values.
- Type: one face for UI (from `type-library.md`), and one emphasis device chosen with the direction
  (weight contrast, colour, case/tracking, a second face, highlight…) used
  sparingly in headings. Tracking and line-height follow the face — tight
  for large grotesks, looser for condensed or mono. Wire the faces by
  `type-library.md` "Wiring the faces": exactly the weights used,
  `latin-ext` loaded, `font: inherit` on form controls, components use
  only the tokens.
- Shape: one shape language from the direction (soft, small radius, sharp,
  cut corners, heavy borders…). Apply it everywhere, including buttons and
  inputs.
- Motion: the choreography tokens from `motion-engine.md` §2 (durations,
  stagger, three easings) and one word for the personality (calm,
  mechanical, playful). `--ease` / `--spring` in the catalog are aliases.
- Scales: type, spacing and elevation from `craft-baseline.md` §1 — set them
  as tokens too, so no component invents its own sizes.

Check the colour pairs against WCAG AA before building (muted text on both
background and surface, light and dark); fixing a palette later touches
every screen.

In an existing app with a component library (Flux, shadcn, etc.), theme the
library centrally (tokens + a few global overrides) instead of editing every
page — see `panel-patterns.md`.

### 4. Build section by section

Landing page: there is no standard section order. Write the **scene
plan** from `high-end.md` §1 first (5–8 scenes, the visitor's question each
answers, composition, what moves, real data), with no two adjacent scenes
alike and nothing from `recall`'s recently used moves without a reason. When the user
named the sections, those are the scenes: make them stronger, don't add more.
Pricing, FAQ, logos, a carousel, a calculator or a big footer wordmark are
options for a specific need, never defaults. The footer is navigation,
contact and legal; see `high-end.md` "The footer is not a signature".
Log the plan with `learn.py build` once it's agreed (`learning.md` §2).

Panel: write the screen plan first (`panel-patterns.md` §1: who, which
decision, next action, real data) → frame → the overview in the shape that
decision needs → list and detail screens. A greeting, a row of equal stat
tiles, a chart and a "recent" list is the generic answer, not a start.

Phone: give every scene and screen its own phone form while planning
(`mobile.md` §1), not after the desktop version is finished.

For every component, design its loading, empty, error and limit states and
write real microcopy for them (`craft-baseline.md` §4–5, `copy.md` §6–8) — defaults are where
premium falls apart.

Show the user each meaningful step; ask for feedback on a section rather than
delivering everything at once. Feedback like "burası daha profesyonel olabilir"
is about that section only — redo it, keep what they liked.

### 5. Motion rules

Pick the engine with `motion-engine.md` §1 (IntersectionObserver for a few
reveals; GSAP + ScrollTrigger or CSS scroll timelines for scrubbed, pinned
scenes; View Transitions between states and pages). Ask before adding a
dependency. Build the signature moment from its three-frame storyboard.

- Animate only `transform`, `opacity`, `filter`, stroke-dash. Never layout
  properties — that includes the easy-to-miss ones: `grid-template-rows`
  (0fr → 1fr accordions), `max-height`, `width` on progress bars and slider
  thumbs. Before you tell the user "only transform/opacity", grep your CSS
  transitions/keyframes and JS style writes for them; `verify.js` also lists
  them under `layoutAnimations`.
- Reveal content only after JS confirms it can reveal it again (add an
  `armed` class from JS; hidden state lives under that class). A failed
  script must never leave a blank page. This covers *every* JS-driven hiding,
  not just scroll reveals: inactive carousel slides, collapsed story steps,
  dimmed screens — without JS they all show.
- Honour `prefers-reduced-motion`: disable loops and reveals, keep content.
  The CSS media query doesn't reach canvas, `requestAnimationFrame` or video:
  check `matchMedia` in the script and draw one still frame.
  Loops that wait with `setTimeout` must still use a real delay under
  reduced motion, or they spin.
- Pause/avoid work off-screen (IntersectionObserver), batch scroll work in
  `requestAnimationFrame`.
- Stagger lists 60–120ms. Durations: micro 200–400ms, reveals 700–1100ms.
- Every interactive control needs a ≥ 24px hit area, 44px for primary actions on touch.

### 6. Verify in a real browser — always

After each section: load it in the browser at desktop (1440×900) and mobile
(375×812). Before showing the result, run `node scripts/probe.mjs <url>` once
(1–3 minutes: in the background, output to a file; progress goes to stderr; several
URLs in one call, one per screen or state; `--panel` for app screens):
it covers the first bullet in every condition, the Tab walk and the no-JS
check. It judges nothing visual; a chart with missing bars passes it, so look
at the screenshots too. Check:

- Run `scripts/verify.js` in the page (read the file and pass its contents
  to the browser tool's JavaScript runner; the result is a JSON report) after
  animations settle, at both sizes, and in light and dark. It checks
  horizontal overflow, hit areas, text contrast, focus styles, infinite
  animations / missing reduced-motion support, animated layout properties,
  image alt/size, lazy hero images, font-display, document basics and the
  countable AI tells (`ai*`: eyebrows, dash separators, wrapping CTAs, nav
  height, hero length, scroll cues/badges, first screen, words per screen,
  unverifiable proof, emoji as icons, gradient headline text; `visual-critique.md` §2b) and the page shape (cards in
  cards, grid tracks that can't shrink, `overflow-x: hidden`), plus forms,
  controls without a name or out of the keyboard's reach, tables, equal stat tiles, chart names, Turkish capitals and copy, fixed
  bars and phone basics.
  Fix every `fail`; fix every `warn`, or answer it with a waiver in
  `.premium-ui/waivers.json` (`redesign.md` §5) — never silently; `unverified` means a
  cross-origin stylesheet hid the rules from the script, so check that item by
  hand. The tab must be in front (a hidden tab returns an `error`). If the
  browser can emulate `prefers-reduced-motion`, run it once more with it on —
  infinite loops must be 0.
- Text over a photo, gradient or video is skipped by `contrast`; `probe.mjs`
  reads the pixels behind it (`overPictures`; alone: `node scripts/scenes.mjs
  <url> --contrast`). Without Node, zoom into the screenshot and judge by eye, and say which.
- Redesign of an existing screen: run `inventory.js` against the before
  record (`redesign.md` §3); every `fail` is restored or reported. If the
  user wants to show the change, `story.mjs` makes the before → after video
  (§6): capture the before screen before the first edit.
- Press Tab through the new section once: focus is visible and in order.
- Screenshots after animations settle (reveals are mid-transition right after
  scroll — wait or force the revealed class before judging), then the
  visual critique in `visual-critique.md`: look at them and answer its six
  questions. Without a browser tool, `scripts/snapshot.py` takes the
  screenshots and runs `verify.js` for local HTML.
- Interactive pieces with **real pointer drags/clicks**, not only by setting
  values in JS (a JS `.value =` can pass while a real drag fails).
- Light and dark mode for panels.
- **The last pass** (`human-look.md`), on the finished page: the owner's odd facts in,
  everything a competitor could keep out. `aiWhole` must not warn.
- Score the level check that fits: `high-end.md` for pages,
  `panel-patterns.md` for panels, `mobile.md` for the phone version. Under
  12/16, fix the lowest rows before showing it; report the score in one line.
- Run the project's tests; add tests for any new logic (calculators, plan
  matching, dashboard queries scoped to the tenant/user).

Report what you checked and what you could not (e.g. "no local user to log in").

### 7. Learn from the session

Distil the session into at most three lessons with `learn.py lesson`
(`references/learning.md` §3) and tell the user in one line what was
remembered. If `recall` showed a "Sharing" section, offer once to
send the lessons to the skill's author (`learning.md` §4); send only on a
clear yes. Then the shared list:

`pitfalls.md` is made of mistakes that really happened. When this session
fixed a bug that the user had to point out, or one that cost more than one
attempt, and it isn't in `pitfalls.md` or the stack file yet, end your report
with a proposed row (Symptom | Cause | Fix) and the file it belongs in. Add it
only if the user agrees and the skill files are writable (they usually are
when the skill lives in the user's own repo; a plugin cache is overwritten on
update).
