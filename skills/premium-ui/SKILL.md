---
name: premium-ui
description: Designs premium, product-specific interfaces with purposeful motion — landing pages AND app panels/dashboards — inside an existing project. Studies the codebase first (product, real prices and limits, stack), proposes 2–3 live first screens, builds the chosen one and audits it in a browser. Also handles one component family ("sadece inputlar", "tablo tasarımı") or one page piece (pricing, booking, sign-in, filters, panel chart, before/after, site e-mail). Use whenever a page, section, panel or component family should look or move better — "premium", "profesyonel", "şık", "modern", "animasyonlu", "yeniden tasarla", "yapay zekâ yapmış gibi duruyor", a tanıtım sayfası, a dashboard redesign, 3D or parallax, a reference site ("bu tarzda", "like this") — or a finished page goes live ("canlıya çıkmadan bak"), even if they don't say "design". Do NOT use it for a one-value tweak (one colour, one gap, a typo), pure backend work, logos or brand kits, slide decks, or a chart on its own — handle those directly.
---

# Premium UI

Premium is not "more effects". It is: one clear visual idea, type and spacing
that feel deliberate, and motion that **explains the product**. A reader should
understand what the product does by watching the page move.

Reference files: don't open them whole (over 400 KB). One command prints the sections a job needs before
the first line of code (10–30 KB), and names the ones to open later, at their step:

```bash
python3 scripts/guide.py landing          # or: panel, shop, redesign (first, for any existing screen)
python3 scripts/guide.py panel-patterns   # any guide below by its file name: its sections; then: guide.py panel-patterns 8b 12
python3 scripts/guide.py recipes Pricing  # or by words of the heading
python3 scripts/guide.py find iptal       # which sections speak of it: the brief's own words, a trade too (kuaför, lokanta), Turkish or English. Before building any piece by hand
```

Run the `.mjs` scripts from the project's folder, with the full path to them: pictures and waivers live in its `.premium-ui/`.
Where a step below names a guide or a `§`, read that section the same way, once. Without Python:
`awk -v s='8b.' '/^## /{p=index($0,"## " s)==1} p' references/panel-patterns.md`.

**Direction and design**
- `references/direction-finding.md` — directions from the product's world. Before any proposal or "you choose".
- `references/proposal-board.md` — when a board is needed, how to build it, what to do after a rejection.
- `references/high-end.md` — scenes, signature moment, real data, chrome, the level check. Before planning or reviewing a landing page.
- `references/type-library.md` — faces checked for Turkish, and how to wire them. Pick from here, not from memory.
- `references/art-direction.md` — photos: inventory, one treatment, shot lists. `references/drawing.md` — strong pictures without photos.
- `references/copy.md` — headlines, buttons, errors, empty states, Turkish grammar in templates.
- `references/human-look.md` — the last pass so a page doesn't look AI-made. Before showing any page.
- `references/visual-critique.md` — looking at your own screenshots; the only list of countable limits (§2b).
- `references/redesign.md` — before touching a screen that already works: depth, what may never change, keeps check, waivers.
- `references/sectors/<sector>.md` — a sector's default looks to stand apart from, conversion and legal limits. So far
  `womens-health.md` (also useful for any single-doctor site), `boutique-hotels.md` (pansiyon, bungalov, villa),
  `restaurants.md` (lokanta, kafe, fırın), `courses.md` (kurs, sertifika), `professions.md` (avukat, mali müşavir), `manufacturers.md` (makine, sanayi, üretici),
  `housing-projects.md` (inşaat, konut projesi, arsa).

**Motion and depth**
- `references/motion-engine.md` — choosing the engine, choreography tokens, scroll timelines, page transitions, budget.
- `references/motion-catalog.md` — single techniques with drop-in code.
- `references/interaction.md` — what a page does when touched. A product at its real size. Before a signature moment or any drag. Also a page
  whose first screen is today's answer (§6).
- `references/depth.md` — before any parallax or pinned scene. `references/webgl.md` — the optional 3D tier.

**Panels, components, phone**
- `references/panel-patterns.md` — before any panel work. `references/panel-shapes.md` — drawing a ledger, pipeline, monitor or switchboard.
- `references/component-craft.md` — one component family; also form flow, choosing the control, overlays.
- `references/recipes.md` — tested page pieces. Before writing one by hand: `guide.py find <word>`, then open that section.
  *Choosing:* pricing, what is inside a price, QR menu, filtered list, site search, does it fit, colour and size, which size, how much do I need, comparing products. *Deciding:* booking and cancelling it, when it is quiet,
  courses, waiting list, reporting a fault, basket, sending a present, quote, WhatsApp hand-over, sign-in, photo upload. *Afterwards:* the page after sending, which day it arrives, order status, returns, the device's own page, site e-mails.
  *Trust:* jobs done, customer reviews and crossed-out prices, before/after, gallery, contact, job opening. *The owner's side:* adding from
  the phone (drafts), Excel import, change history, a save that fails, holiday notice. *Every site:* menu with sub-menus, accordion, tabs,
  toast, dressing a recipe in the direction (first), consent bar, junk through a form, nearest branch, about us, asking how it went, checking a certificate, form closed by mistake, how long and how much (salon), renting out, timetable, instalments, event page, subscription, chat, article, languages, error pages, the card of a shared link, being found, the accessibility law, launch day.
- `references/mobile.md` — the phone version of any page or panel.
- `references/craft-baseline.md` — scales, accessibility, performance, states. `references/pitfalls.md` — before shipping.

**Working method**
- `references/stacks/<stack>.md` — **only** the project's own: `laravel-livewire.md` (also plain Blade), `react-next.md` (Next.js, shadcn/ui),
  `vue-nuxt.md` (also Inertia + Vue). Anything else: the generic rules.
- `references/learning.md` — the skill's memory. At the start of every session.
- `references/prompt-template.md` — the brief to ask for when the user gives too little.

Ready-made pieces, tested in a browser; the header of each file says how to use it, and
`assets/pieces.css` holds their starting styles in the project's tokens (dark and contrast themes included):

- `assets/proposal-board.html`, `assets/component-board.html` — board templates (step 0; component scope).
- one `<script type="module">` per file, or their names clash: `assets/combobox.js` (type-to-find on a `<select>`), `assets/tr-fields.js` (phone, IBAN, T.C. kimlik, vergi no, date, money),
  `assets/date-range.js` (nights, rental days), `assets/upload.js`, `assets/filter.js`, `assets/table.js` (sorting, bulk selection), `assets/palette.js` (Ctrl K), `assets/reorder.js`, `assets/price-change.js`, `assets/coupon.js`, `assets/sound.js` (new order, notes), `assets/count.js` (stock count), `assets/undo-log.js`, `assets/approval.js` (who has it, since when), `assets/chart.js` (line, bar),
  `assets/save-bar.js` (unsaved changes in settings),
  `assets/section-nav.js` (where am I in a long page), `assets/site-menu.js` (sub-menus of a wide menu), `assets/back-closes.js` (the phone's Back closes a menu or sheet first).
- `assets/before-after.html`, `assets/email.html`, `assets/ink.mjs` (engraving, halftone, woven grids, technical drawing).
- `assets/stage.js`, `assets/stage-boot.js` — three.js harness for one still-life scene (`webgl.md` §2); `assets/stills.js` — the same control on pictures shot from it.

Scripts (Node 22+ and Chrome for the `.mjs` ones):

- `scripts/guide.py` — prints only the guide sections a job needs.
- `scripts/verify.js` — the page audit, pasted into the page (step 6).
- `scripts/probe.mjs` — that audit in every condition at once: sizes, dark, reduced motion, Tab walk, hover, print, no JavaScript.
- `scripts/webkit.mjs` — on a Mac: the same page in Safari's engine, two pictures and the audit (with `webkit.swift`, installs nothing). Before shipping.
- `scripts/icons.mjs` — tab, bookmark and home-screen icons from one SVG or PNG, with a look at 16 px. Every public page needs them.
- `scripts/share.mjs` — the picture and tags for when the link is sent on WhatsApp. Every public page needs one.
- `scripts/scenes.mjs` — screenshots while scrolling, for pinned pages; `--contrast` measures text over pictures.
- `scripts/compare.mjs` — are two directions really different? Before showing a board.
- `scripts/check-fonts.py` — do the faces have Turkish letters? Before a face goes on a board. `--fallback` stops the text jump,
  `--save` downloads the files, `--lira` lends a right ₺.
- `scripts/neighbours.mjs` — a trade's first screens on one sheet, and what none of them says (`direction-finding.md` §1).
- `scripts/study.js` — measures a reference site (step 2). `scripts/stretch.js` — will the layout survive longer words and right to left?
- `scripts/inventory.js` (`inventory.mjs` for many pages) — what did the redesign lose, search titles and old addresses included (`redesign.md` §3, §3b)? `scripts/story.mjs` — before → after video (§6).
- `scripts/snapshot.py` — screenshots and audit when there is no browser tool. `scripts/cdp.mjs` — shared Chrome code.
- `scripts/learn.py` — `recall`, `board`, `choice`, `feedback`, `issue`, `lesson`, `share` (opt-in). Stored in `~/.claude/premium-ui/`.

## Workflow

Before anything else, run `python3 scripts/learn.py recall --project <name> --for "panel laravel stok"`
(kind, stack, topic of this job)
and apply what it returns (`references/learning.md` §1): lessons, faces and
metaphors to avoid, this project's earlier boards and the user's words.

### Scope first

Decide what was asked, and do only that:

| Request | Scope | Path |
| --- | --- | --- |
| "site lazım", "landing", "tanıtım sayfası" | whole page(s) | steps 0–7 |
| an existing page or panel: "yeniden tasarla", "toparla", "polish", "daha profesyonel" | depth decided by looking | `redesign.md` §1 first (rebuild / polish / sound), record the keeps (§3), then a rebuild takes steps 0–7 with its board; restyle, polish and sound get no board, only the fixes |
| "panel", "dashboard" | app screens | steps 0–7, `panel-patterns.md` |
| "mağaza", "e-ticaret", ürün ya da arama sayfası, katalog | shop screens | steps 0–7; `high-end.md` "Shops: …" (`grep -n Shops`), `recipes.md` "Filtered list" and "Does it fit mine?", `mobile.md` §4 (buy bar); a small shop: `recipes.md` "Colour and size", "Which size", "Basket", "It is a present", "Sending something back", in one shape of data ("Basket") |
| "şu bölüm", "hero'yu" | one section | skip the board unless no direction exists; build that section only |
| "yapay zekâ yapmış gibi", "her yerde gördüğüm gibi" | a finished page | `human-look.md` and `visual-critique.md` §2b first; if it needs another composition, `redesign.md` |
| one page piece: randevu, giriş, checkout, filtre, e-posta, dil seçimi, grafik | that piece, every state | no board: the section in `recipes.md` (checkout and forms: `component-craft.md` "Form flow"; chart, table: `panel-patterns.md` §7–8) plus the ready-made file, in the project's existing look |
| "yayına alıyoruz", "canlıya çıkmadan bak" | a finished page | no design changes: step 6, then `recipes.md` "Launch day", "When the link is shared", "A new site people can find" |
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

**A public page without photos? Ask in the first message, then go on without waiting.** In four of
four test builds the missing photo was the weakest point, and nothing done later replaced it. Ask
for things a phone can do today, named for this trade:

> Beklemeden başlıyorum. Şunları gönderirseniz sayfa sizin olur: 1) iş yaparken elleriniz, yakından;
> 2) dükkânın içi, sabah ışığında; 3) telefonu açan kişi. WhatsApp'tan "belge" olarak yollayın,
> küçülmesin. Bir de: müşteri telefonda en çok ne soruyor, bu yıl ne ters gitti?

Give each its place from the start (`art-direction.md` §3, `.slot`): the drawing stands there until the
photo file arrives, never stock. The first message only asks; the file names follow with the first draft. Nobody there to answer: put the same list first in the report, and leave
out what only the owner can know instead of filling it. A page that can't work without numbers (a calculator):
invent few, keep them in one settings file, print "Taslak: fiyatlar örnek veri" on every page, set `noindex`.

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

**After each section** (under 15 s): `node scripts/probe.mjs <url> --quick` runs `verify.js` at 1440
and 375, and in dark. Look at its screenshots too. Tab through the section once. Try interactive
pieces with real drags and clicks: setting `.value` in JS can pass while a real drag fails.

**Before showing the result,** once, in the background (one section, piece or component: 1, 2 and 4 on its
page are enough):

1. `node scripts/probe.mjs <url> [more urls]` (1–3 minutes a URL; `--panel` for app screens; `--size 1366x768,1024x768`: the screens the work is done on): every
   condition, the Tab walk, text over pictures, print, no JavaScript. One URL per screen or state; a full basket or a signed-in page: `--storage FILE`. It presses
   the menus at the top, nothing else: photograph every dialog and sheet on a phone yourself.
2. On a Mac `node scripts/webkit.mjs <url>` (`--panel` too): the same page in Safari's engine.
3. A redesign: the comparison with the before record (`redesign.md` §3). If a before → after video is
   wanted, the before screen is captured ahead of the first edit (§6).
4. Your own eyes: the screenshots and the seven questions of `visual-critique.md`. The tools judge nothing
   visual; a chart with missing bars passes them. Judge after animations have settled.
5. **The last pass** (`human-look.md`): the owner's odd facts in, everything a competitor could keep out.
   `aiWhole` must not warn.
6. The level check that fits: `high-end.md`, `panel-patterns.md` or `mobile.md`. Under 12/16, fix the
   lowest rows first; report the score in one line.
7. The project's own tests, and new ones for new logic (calculators, plan matching, queries scoped to the
   tenant or user).

Fix every `fail`. Fix every `warn`, or answer it with a waiver in `.premium-ui/waivers.json`, which the probe reads by itself
(`redesign.md` §5), never silently. `unverified`: a stylesheet from another host hid its rules; check that
item by hand.

Without Node: paste `verify.js` into the browser tool's JavaScript runner after animations settle, at both
sizes, with the tab in front (~100 KB: don't read it for any other reason). Without a browser tool:
`scripts/snapshot.py` for local HTML.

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
