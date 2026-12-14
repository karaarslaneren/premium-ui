# High-end: what separates a top-tier site from a tidy one

A tidy page has good tokens, clean cards and a few reveals. A top-tier page
(the level of a studio-built site for a real place or product) feels
**directed**: every screen is a composed scene, the brand's own shape runs
through everything, and the product's real facts are shown as bespoke
visuals you can play with. This file is the bar. Read it before planning a
landing page or reviewing one.

Reference studied: a technology-park site built this way. It uses one
typeface (Montserrat), so the level does not come from fonts. Its level
comes from the eight things below. Don't copy that site's look; copy *how*
it is made.

## Studying a reference

When the user gives a site ("bu seviyede", "bu tarzda"), measure it before
describing it. Open it at 1440×900, scroll to the bottom once (pinned and
lazy parts mount), back to the top, then run `scripts/study.js` in the page
(read the file, pass it to the browser tool's JS runner). It returns the
scene list with heights, pins and surfaces, the type scale (display px,
scale jump, eyebrow labels), palette by area, motion stack (GSAP /
ScrollTrigger / Lenis / CSS scroll timelines / view transitions), hover and
focus rule counts, and chrome. Screenshot each scene too.

Write down what it teaches, row by row of the level check below ("8 sahne,
3'ü sabitlenmiş; ölçek sıçraması 5×; Lenis + ScrollTrigger; 155 hover
kuralı"), and what you will *not* take (palette, fonts, layout, its
metaphors). Without a browser tool, fetch the HTML and its CSS and read
them for the same facts; say the study was partial.

## 1. Scenes, not sections

Plan the page as 5–8 **scenes**. A scene fills the viewport and says one
thing. Write the plan before any code, one line per scene:

`scene | the visitor's question it answers | composition | what moves | real data used`

- Every scene answers a question a visitor really has, in the order they
  have it (What is this? Is it for me? Where / how does it work? What does
  it cost? How do I start?). A scene with no question is cut.
- **No two adjacent scenes share a composition** — unless they are a
  declared *series*: 3–5 chapters of one story (the product's modules, the
  stages of a workflow) may share one frame (heading left, claim right, a
  wide live visual below) when each chapter's visual is different and the
  series is labelled ("FIG 0.1 … 0.4", a chapter index). The repeat then
  reads as an edited system, not a template. Compositions to choose
  from: full-bleed image with type over it · centred statement on a plain
  field · split (sticky text / moving visual) · index list + large preview ·
  bespoke diagram or map · card grid · single big number · stacked cards ·
  timeline. A page that is "heading + 3 cards" five times is the tidy level.
- Long stories become **pinned sequences**: the scene stays, its content
  steps through 3–6 states driven by scroll (steps on a map, floors of a
  building, stages of an order, items in a gallery). Show progress (01/05,
  a filling bar, an active list item).
- Surfaces follow a planned rhythm: light → brand colour → light → dark → …
  Write the rhythm into the plan. Full-bleed colour changes are what make a
  page feel edited instead of stacked.
- There is **no standard section list**. Pricing, FAQ, logos, CTA, footer
  appear only when this product needs them, in the form this product needs.

## 1b. One signature moment

Award juries reward one unforgettable moment over many effects. Pick the
scene where the product's main truth is shown and make it *the* moment;
everything else stays quieter so it can land.

Storyboard it before code, in three frames, each strong as a still image
(screenshots, slow devices and reduced motion all see a still):

- **Frame 0** (scene enters): what is already on screen, never empty.
- **Frame 1** (middle of the scroll / interaction): the change that
  explains something (the order splits into three carriers, the floor lifts
  off the plan, the map draws the route).
- **Frame 2** (settled): the conclusion the visitor should remember, with
  the real number or fact.

Then say what drives it (scroll scrub, pointer, time) and how it reads on
a phone. Build it with `motion-engine.md`. If a frame looks weak as a
still, the moment is weak; fix the frame, not the easing.

## 2. The brand mark as a graphic system

Take one shape from the product's own identity (the logo's geometry, the
product's object: a chevron, a wave, a grid cell, a ticket edge, a plate
outline) and make it the system:

- image mask in the hero, background pattern on cards, divider, loader,
  active-state indicator, bullet, cursor or scroll cue;
- drawn with SVG so it scales and animates (stroke draw, morph, slide).

One motif used ten times reads as a brand. Ten unrelated effects read as a
template. If the logo gives nothing, take the shape from the product's
metaphor (`direction-finding.md`).

## 3. Art direction: real pictures of the real thing

- Photographs of the actual place, product, people or work, cropped with
  intent (subject off-centre, room for type, consistent colour grade).
  Look for them in the project (`public/`, `storage/`, `assets/`, the
  current site) and use them.
- No photos? Then bespoke visuals built from the product: the real UI in a
  frame (best built as live DOM with the product's own components and
  realistic content, not a screenshot: it stays sharp, themable and can
  play a scripted micro-demo, e.g. a message being typed and turned into a
  task), an isometric or flat SVG diagram of the real thing, a map with the
  real locations. Never stock-photo filler or emoji icons.
- If images are needed and missing, say which ones (subject, crop, ratio)
  in the reply and leave a clearly marked, well-proportioned placeholder.
  Don't generate fake people or fake places.

## 4. Real facts as bespoke, interactive visuals

The strongest scenes turn the product's real numbers into something you can
explore, instead of a stat card:

- a floor plan with a legend of room types and counts, tabs per floor;
- a map with routes drawn to real destinations and distance chips;
- an order travelling through the real stages with real durations;
- a price that recalculates from the visitor's own numbers;
- **one component cycling through the product's range**: the same
  checkout in three currencies and languages shows "global" better than a
  map of flags;
- **a live figure with honest precision**: a number from the real API
  that keeps ticking ("1.75828238 %" of something), labelled with what it
  measures. It must come from real data. A ticking counter fed by a
  `setInterval` guess is an invented claim.

One or two of these per page. Each must use real data from the project and
work with keyboard and touch.

## 5. Interface chrome that shows care

Small persistent details carry the "expensive" feel:

- a nav that changes state on scroll (compact, glass, active section marked);
- a section index or progress (01/07, rail of icons, thin bar);
- eyebrow labels above headings (short, tracked caps, sometimes a number),
  or the quieter form: the chapter name as a real `h2` in sentence case at
  ≈ 28 px, with the big line under it as the `h3`;
- on a product page, a sticky sub-nav (≤ 52 px) with the product name,
  its sections and one Buy/Contact action that never leaves; the site nav
  scrolls away;
- units set properly: `m²`, `₺`, `%` smaller and raised, tabular figures;
- every card has a hover answer (arrow slides, surface shifts, image zooms
  1.03), every link a visible focus;
- a first screen that crops the top of the next scene (better than a
  "Kaydır" cue, which reads as a tell), a "back to top" that works.

Chrome must stay quiet: one accent colour, small type, never competing with
the scene. On content-heavy sites (libraries, docs, catalogues) a ⌘K search
in the nav is chrome that shows care; nav links grouped into a few pills
(search · sections · the product · integrations) read calmer than one long
row.

The first screen has **one** floating layer at most besides the nav. A
promo bar + cookie banner + onboarding popup + chat launcher on load is
four things shouting over the hero; delay the popup until scroll or a
second visit, and keep the chat launcher small.

Interaction details that separate the levels:

- **Cursor** (fine pointers only, `(hover: hover) and (pointer: fine)`):
  a small follower that grows over links and shows a verb ("Aç", "Sürükle")
  over draggable or media items. Never hide the system cursor without a
  follower; never on forms or panels.
- **Menu**: the mobile/overlay menu is a scene of its own: items rise in
  sequence, the current page is marked, focus is trapped and `Esc` closes.
- **Touch**: hover effects get a deliberate touch answer (a visible
  arrow, a tap state, an always-on caption), not a shrunken hover.
- **Section handover**: the outgoing scene leaves while the next arrives
  (overlap, shared element, colour wipe) instead of a hard edge; see
  `motion-engine.md` §3 and §6.
- **Magnetic / tilt / glow** effects: one family per site, on the elements
  that deserve attention, never on everything.

## 6. Typographic restraint and contrast

- One family is enough when weight, size and colour do the work. Two-line
  headings where the second line changes weight or colour are a device,
  not a default; pick the device per direction.
- Big jumps: display 64–120 px against 16–18 px body. Timid 36 px headings
  are the tidy level. Exception: when the product's own imagery is the
  spectacle (a gallery, a template library, a portfolio), a quieter headline
  (≈ 48 px, light weight, tight tracking) lets the pictures lead; the jump
  then lives between the images and the UI text, not in the headline.
- Tight leading on display (0.95–1.05), generous on body (1.5–1.65), a
  measure of 55–70 characters.
- Display lines are **set by hand per breakpoint**: wrap each desktop line
  in a span (`display: block`), give mobile its own breaks, and keep the
  readable text once (the visual copy `aria-hidden`, or one heading whose
  spans switch). `text-wrap: balance` is the fallback, not the design.
- With a variable face, use the in-between weights (≈ 510 for display,
  ≈ 590 for small labels) instead of jumping 400 → 600; tracking tightens
  with size (≈ −0.022em at 64–72 px, −0.01em at 24 px, 0 at body).
- A **statement paragraph** (≈ 48 px, one or two sentences) in the muted
  colour with only its first sentence in full ink is a strong scene of its
  own, and an emphasis device that needs no second face. It can also be the
  page's *heading system*: every section opens with one paragraph, made of
  a short claim in ink followed by its explanation in a muted tint of the
  brand colour at the same size. This replaces the eyebrow + h2 + lead
  stack. Linear and Stripe both do this.
- A **chapter ladder** for long product pages (Apple). Each chapter is
  one of these blocks, repeated:
  - a sentence-case label of ≈ 28 px (the `h2`);
  - a short, witty display line of ≈ 96 px (the `h3`);
  - a lead of ≈ 24 px, semibold and muted, at most ≈ 40 words in a
    ≈ 735 px measure;
  - 17 px feature headings.

  The sizes stay fixed while the pictures change, so a 20-viewport page
  still reads as one system.
- A monospace face as the product's *technical voice* (figure captions,
  code tokens, logo-wall caption, version and IDs) gives a second register
  without a second display face. Small, muted, uppercase.

## 7. Choreographed motion

- Motion is tied to scroll progress (scrubbed), not only fired once:
  images converge, lines draw, cards stack, numbers settle as you scroll.
- Within a scene, elements move in sequence with overlapping timing (title,
  then visual, then details; 80–150 ms apart), on one easing family.
- Smooth scrolling (Lenis or similar) is optional; if used, it must respect
  reduced motion and not break anchor links or keyboard scrolling.
- An intro/preloader only when the first screen loads heavy media, and
  under 1.5 s. Never on every visit (store a flag). Its progress is real
  (bytes loaded), and the DOM headline is already there underneath.

## 8. Finish

- No layout shift: images have sizes, fonts use `swap` with matched
  fallbacks.
- Images: modern formats, lazy below the fold, a blur-up or colour
  placeholder.
- Mobile is composed, not collapsed: pinned sequences become stacked steps
  or swipeable cards, maps get a list view, nothing needs hover.

## The footer is not a signature

The footer's job is navigation, contact, legal and a way back to the top.
A giant brand wordmark is one possible device, and it has been overused by
this skill. Use it only when the brand name itself is the direction's idea,
the user hasn't seen one in this project or recently (`learn.py recall`),
and you can say why in one sentence. Otherwise: a well-organised, quiet
footer.

## Level check (score before showing)

Score the board's page plan, or a built page, 0–2 on each:

| # | Question | 0 | 2 |
| --- | --- | --- | --- |
| 1 | Scenes | stacked sections, repeated layout | 5–8 scenes, no two adjacent alike |
| 2 | Motif | unrelated effects | one product shape used across the page |
| 3 | Pictures | stock, emoji, empty boxes | real photos or bespoke visuals of the real thing |
| 4 | Facts | stat cards | at least one explorable visual from real data |
| 5 | Chrome | default nav and links | stateful nav, index/progress, units, hovers |
| 6 | Type | timid scale | clear display/body jump, one emphasis device |
| 7 | Motion | one-shot fades only | scrubbed, sequenced, explains something; one signature moment storyboarded in 3 strong frames |
| 8 | Fresh | reuses this skill's recent moves | nothing from `recall`'s recent moves without a reason |

Under 12 of 16: improve the lowest rows before showing. Report the score in
one line ("Seviye kontrolü: 13/16, en zayıf: görseller, proje fotoğrafı
yok").


## Studied references

Method notes from sites measured with `scripts/study.js`. Take the *how*,
never the look.

- **getlayers.ai** (template library, Nov 2026; Next.js, no GSAP/Lenis).
  - The product is the content. The main scene is a grid of 113 live video
    previews of the real templates, not a description of them.
  - Media discipline makes that affordable: every video is
    `muted playsinline preload="none"`; the `src` is attached only near the
    viewport; only the 3–4 on screen play. The recipe is in
    `art-direction.md` §5.
  - A framed hero: an inset rounded card (≈ 16 px margin, 20 px radius) over
    a soft WebGL smoke gradient. The gradient canvas is drawn at low
    resolution (≈ 700×170) and scaled up, which is cheap and stays soft.
  - The dark theme uses 6–8 near-black steps (#060606 … #1e1e1e) instead of
    one black. Edges are inset hairlines, not drop shadows (see
    `component-craft.md`, "lit dark surfaces").
  - Proof shown as facts: real PageSpeed scores as chips (Mobile 98 /
    Desktop 100), with a "check the numbers yourself" link.
  - Not worth taking:
    - em-dash copy;
    - four floating layers on the first screen;
    - a giant footer wordmark.

- **linear.app** (SaaS, Nov 2026; Inter Variable + Berkeley Mono, no
  GSAP, no video, no canvas).
  - The hero visual is the real app rendered as DOM, full width, cropped at
    the bottom edge so it runs off the screen. It reads as "this is the
    product", and the crop invites scrolling without any scroll cue.
  - The four chapters share one frame (the series exception in §1). Each
    has a different live UI demo and a "FIG 0.x" mono caption.
  - UI transitions are very fast (100–160 ms) and use one curve family.
    Scene reveals are separate and slower.
  - Weak point: 82 infinite loops (animated grid dots, border sweeps) keep
    running off screen. Pause loops with an IntersectionObserver
    (`craft-baseline.md` §3); a top site skipping this doesn't make it OK.

- **stripe.com** (fintech, Nov 2026; Söhne variable at weight 300,
  Source Code Pro).
  - Every section heading is a statement paragraph: claim in ink,
    explanation in a muted brand tint (§6).
  - Proof is live and precise: "Global GDP running on Stripe: 1.758282…%"
    keeps ticking in the hero.
  - Product truths are shown with real-looking UI: one checkout cycles
    through USD/EUR/JPY and three languages, a POS terminal, a usage meter,
    a code editor with a terminal line.
  - The integration diagram carries a full text description for screen
    readers.
  - Stats row: light-weight big numbers with hairline dividers. Legal
    qualifiers are superscript footnotes.
  - Shapes: small radii (4–6 px), matching the precise financial direction.
  - Shadows: dual, navy-tinted, with negative spread (`craft-baseline.md`
    §1).
  - Motion: WebGL is limited to the hero wave, a globe, a data-viz canvas
    and thin animated dividers.
  - Weak point: 9 infinite loops keep running off screen.

- **lusion.co** (3D/interactive studio, Nov 2026; Aeonik 400/500, three.js,
  57 viewports of page).
  - Quiet first screen: a 36 px h1 next to the logo, and the 3D field in an
    inset rounded panel with page-colour margin around it (framed, not full
    bleed). The scale arrives in scene two: a 144 px statement ("Bold Ideas,
    Brought to Life"), a 4× jump. The h1 states the offer; the display
    type carries the voice.
  - One fixed full-viewport canvas (DPR capped at 1.5) draws every scene:
    hero objects, a curved reel ribbon, work thumbnails as textures. DOM
    text sits on top. Pattern kept in `motion-engine.md` §9.
  - The hero objects react to the cursor: the signature moment is touchable,
    not just watchable. Hover effects sit behind `(hover: hover)`.
  - Chrome: logo left; "Let's talk" + Menu right; a sound toggle. Nothing
    else floats.
  - Work grid: two columns of large rounded cards, a tag line ("WEB • DESIGN
    • 3D") above a big title. The page ends on a full scene question + CTA
    ("Is your big idea ready to go wild? Let's work together").
  - Weak points, each now measured by `verify.js`:
    - Virtual scroll: body `overflow: hidden`, the page moved by
      `transform`. PgDn/Space do nothing, find-in-page breaks
      (`nativeScroll`).
    - Split letters without hidden text: work titles read as "O O O O r r r
      r" (`splitText`).
    - Closed menu is only `pointer-events: none`, so its links stay
      tabbable (`craft-baseline.md` §2).
    - No `prefers-reduced-motion` rule at all.
    - Zero `<img>`: the work exists only as GL textures.
    - ~12 s until load ends, hidden behind a counter preloader.
    - A "SCROLL TO EXPLORE" cue: the hero fills the screen, so nothing of
      scene two shows. Crop the next scene in instead (§1).

- **apple.com/airpods-pro** (product page, Nov 2026; SF Pro Display/Text,
  32 viewports, 12 videos, no canvas).
  - Hero:
    - The product name is the `h1` at 28 px. The claim is a 64 px `h2`
      ("The world's best in-ear Active Noise Cancellation.").
    - One proof line with a number and a footnote ("Up to 2x more than
      AirPods Pro 2.¹").
    - Price and Buy sit right there. The name, the claim, the proof and
      the action make four text elements, no more.
  - Chapters: the ladder from §6, eight times over. The display lines are
    puns ("For your ears only.", "They're workin' 9 to 5."), each over one
    picture or film that proves the feature.
  - Chrome: the global nav scrolls away. A 52 px sticky sub-nav keeps
    Overview, Hearing Health, Tech Specs, Compare and Buy.
  - Video: none use `autoplay` or `loop`, and all have `preload="none"`.
    Each film plays once in view and rests on its last frame. Each has a
    pause/play button whose label describes the film. The highlights
    gallery auto-advances with progress dots and a pause button
    (`art-direction.md` §5).
  - Care:
    - 27 `prefers-reduced-motion` rules.
    - 71 superscript footnotes (`copy.md` §3b).
    - Surfaces alternate #fff and #f5f5f7.
    - Ink is #1d1d1f, not black; muted text is #6e6e73.
    - Cards have a 28 px radius.
  - Weak point: the locale banner, the promo ribbon, the global nav and
    the sub-nav stack up above the hero. They push the claim to the bottom
    of the first screen, so the "one floating layer" rule (§5) holds even
    for Apple.

- **hyro.uzem.tv** (electrolyte drink, Dec 2026; one family, Montserrat
  900; GSAP + ScrollTrigger + Lenis + three.js; 22 viewports).
  - Hero: a WebGL bottle rises from the bottom edge between the two lines
    of a 261 px uppercase headline (16× the body size, line-height 0.8),
    so the product sits in the type, not beside it. The product's facts
    float around it as labelled spheres (K⁺, Mg²⁺, B6, B12, %10) and drift
    a little with the pointer: the particles are product truths, not
    decoration.
  - The signature: one scroll value drives every layer. The variant scene
    is a 6.6-viewport track with a sticky stage, and each flavour is a
    state. A diagonal colour band wipes across, the bottle turns to show
    its label, the headline swaps behind a mask, the floating garnish
    becomes that fruit, the product card (price, pack size, add to cart)
    updates, and the nav's centre logo tab takes the flavour's colour.
    The flavour buttons along the bottom are both the progress indicator
    and a way to jump. Take the method: list the product's variants, make
    them states, and let one value change colour, object, type and
    chrome together.
  - Ingredients: a pinned card where each fact adds a folder tab, in the
    next flavour's colour, above the previous one, and the large number
    counts up (%10, 702,5 mg, 132,5 mg…). The growing stack is the list.
    Bottles drift around it, with depth-of-field blur on the near ones.
  - "Gün boyu": a pinned horizontal track of moments (07:00, 12:30,
    18:00, 21:00) with a progress line along the bottom. Each moment is a
    tilted card holding the flavour for that time of day: a use-case
    section shown as a timeline of the user's day, not as a feature grid.
  - The shop keeps the scene's colour system (one card per flavour, each
    in its flavour colour), so buying continues the story instead of
    switching to a catalogue look.
  - The preloader (stripes in the four flavour colours plus the logo) has
    a "Geç" button. If an intro is unavoidable, it must be skippable.
  - Weak points (measured with `verify.js` and `scenes.mjs --contrast`):
    - No `prefers-reduced-motion` rule, and only 2 focus rules.
    - `body { overflow-x: hidden }` and `width: 100vw` slides
      (`overflowClip`).
    - 12 px accent text (#00aeef on #eef4f8) is about 2.3:1, and the
      moment numbers over the cards are 2.2 to 2.9:1. Only the pixel probe
      found these: the CSS contrast check skips text over images and
      cards it can't read.
    - 38 tracked uppercase labels, all in the one display family down to
      12 px.
    - A giant particle wordmark in the footer (see "The footer is not a
      signature").
    - The intro covers the page for several seconds. In headless Chrome it
      did not finish within 9 s.
    - 127 words on one screen of the ingredients scene.
