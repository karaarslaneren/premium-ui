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
them for the same facts; say the study was partial. If a script says the server
answered 403 (`notThePage`), a bot wall was photographed: don't work around it,
study another page or ask the user for screenshots.

## 1. Scenes, not sections

Plan the page as 5–8 **scenes** (when the user named the sections, those are
the scenes, and fewer is right). A scene fills the viewport and says one
thing. Write the plan before any code, one line per scene:

`scene | the visitor's question it answers | composition | what moves | real data used`

Fill the composition column with where the heading stands and what is beside it ("heading right, map
left"). Two test builds skipped it, and both ended with heading left, text below, three times running.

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
- **Give the order a clock when the product has one.** Night → answer → job
  done → morning tells more than problem → solution → benefits, tells each
  scene which light and colour to use, and lets the last headline answer the
  first ("while you sleep, it works" … "give it tonight's shift").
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

**A mark with a face, or a mark that is an object, can play the lead:** give
its own logo shapes depth (extruded SVG, or layered SVG without WebGL) and let
it *do* the product's job, one different verb per scene (watches, answers,
books, learns, rests). The line-up is a cast of one, so scenes can change
colour and layout completely and still belong together. Without a verb it is a
mascot parked beside the text: leave it out.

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
work with keyboard and touch. How to build one, and the test that tells an
explanation from a trick: `interaction.md`.

## 5. Interface chrome that shows care

Small persistent details carry the "expensive" feel:

- a nav that changes state on scroll (compact, glass, active section marked);
- a section index or progress (01/07, rail of icons, thin bar);
- the chapter name as a real `h2` in sentence case at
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

One floating layer on the first screen (`visual-critique.md` §2b): delay a popup
until scroll or a second visit, and keep the chat launcher small.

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
  stack.
- A **chapter ladder** for long product pages. Each chapter is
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
  without a second display face. Small and only for measured values, not for labels.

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
and you can say why in one sentence.

The other default is as worn: dark band, slogan, two small columns, "Tüm hakları saklıdır". For a business with
one phone and one address, two that belong to somebody (drawn and read at 1280 and 375 px):

- **What the owner would say at the door,** as one sentence in the headline's size, its links inside: "Telefonu
  Hasan Bey açar: 0370 000 00 00, her gün 9'dan 19'a. Yerimiz Yenice yolu 4. km, değirmenin karşısı."
- **The way there, drawn:** the road, its kilometres, the landmark people really turn at, on its true side ("karşısı" is across the road), "Haritada açın".
  Ask where the kilometres are counted from. On a phone fewer labels, none under 12 px.

Page links and © stay one small line below. Numbers and e-mail addresses never break: `white-space: nowrap`.
Columns only for ten links or more, on the same grid lines as the section above. Its ground differs from that section's.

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

A written refusal (`direction-finding.md` §2a) that does the row's job another way
scores 2: a page without a nav bar or scrubbed scenes can be complete. The rows look for
care, not for the full kit.

Under 12 of 16: improve the lowest rows before showing. Report the score in
one line ("Seviye kontrolü: 13/16, en zayıf: görseller, proje fotoğrafı
yok").


## Lessons from measured pages

What a dozen strong live pages taught when measured with `scripts/study.js`
and `scripts/probe.mjs`. Sources are left out on purpose: the method travels,
the look must not. When you study a new page, add the lesson here, not the site.

**The product carries the picture**
- A product that *is* visual (templates, courses, rooms) shows itself: a grid
  of live previews beats a description. It stays affordable with `muted
  playsinline preload="none"`, `src` attached near the viewport, and only the
  3–4 clips on screen playing (`art-direction.md` §5).
- Software shows its real interface as DOM, full width, cropped by the bottom
  edge. The crop invites scrolling without a cue.
- One real component cycled through its range (a checkout in three currencies
  and languages) proves breadth better than a feature list.
- Facts can be the decoration: real values float around the object, real
  customer questions are the scenery. If they change state by the last scene
  (loose → answered and in order), that change *is* the benefit.
- Draw data one to one when the count allows: 111 people are 111 blocks,
  coloured by outcome, with the source and date beside it. Put each count next
  to its own colour; a paragraph the reader must match to colours isn't a key.

**Shops: list and product page**
- Every product stands on the same backdrop tone, lit and angled alike, with no
  frame, shadow or star row; the products are the only colour. Tile width
  follows the product: the main piece two columns, a cable one.
- The price line is also the state line. "Tükendi" or "yakında" takes the
  price's place and the add button goes with it, so nothing is stamped over
  the picture. Sold-out items sort last.
- The buy block reads name, price, stock, button, then description, and fits
  the first screen. On a phone the name moves to the top bar, and price and
  button share one row under the picture.
- Sold only by the pack, the metre or from two on: **the large price is what the smallest purchase costs,** "₺1.250, 2 tane (tanesi ₺625)",
  and the button repeats it. A good shop we measured shows the single price large and mentions the pack under the button.
- Accessories under a product are added in place ("+" beside the price, 48 px
  hit area), without leaving the page.

**Shops: many options, or made to measure**
- One question per axis (size, material, side), never one flat list of
  every combination: three short choices replace a dozen look-alike tiles.
  A combination you don't make stays visible with its reason ("Cam 180 cm'ye kadar").
- Each combination has its own URL, name, stock and price, so it can be sent to
  a partner or a carpenter. The option tile shows the whole product in that option.
- On a phone the choices can sit a full screen below the picture, so nobody
  sees what they changed. Keep one slim sticky row while choosing: small
  picture, the choice in words, the price.
- Made to measure still has a price: a short table by size band ("91–120 cm"),
  the largest size stated, tax stated, the visitor's band marked. "Fiyat için
  arayın" hides the one thing they came for. Bands never wrap (`white-space: nowrap`).
- Beside each part, a line drawing where only the dimension that sets the price
  changes (`drawing.md`).
- The request form asks for what the maker needs first: width, height, unit, a
  photo or rough sketch. Contact details come last. Say next to it what comes
  back, from whom, and that asking isn't ordering.

**A small cast instead of stock illustration**
- Four or five shapes cut from the logo, some with a face, play every part:
  a crowd around the headline, one guard in the security scene, two at rest by
  the footer. On a phone the crowd becomes a row of four above the headline,
  not a shrunken crowd.
- Each feature owns one hue, used only for its label, icons and ticks; page and
  buttons stay neutral, so colour says which feature you are reading.
- A row of device shots crops each one where its proof is (keypad, code, list):
  three different crops, not three full phones.
- "Details" scene: the title stays pinned while real interface states pass
  beside it at true size (a status pill, a stacked notification).

**Institutions (university, museum, clinic): official without boxes**
- Authority comes from restraint: one serif for lines, one sans for the rest, one
  institution colour used only on display lines and link underlines. No cards,
  shadows, icons or gradients. Presence comes from scale (100–128 px, light
  weight) and from pictures of real work in uneven sizes.
- The seal is a small stamp that stays in a corner, not a banner of logos.
- The first line states a fact only it can claim (founding year, what it has
  graduated or keeps), and quick links are a plain list of underlined routes under a statement, sorted by who you are.
- Programmes: a photo of what people make there, the name, the degree. Three
  facts, no description.
- A moving collage has a visible "Hareketi durdur" button.

**One value, or one lead, holds a long page together**
- List the product's variants, make them states, and let one scroll value
  change colour band, object, headline, card and nav tab together. The variant
  buttons are both progress and navigation, and the shop keeps that colour
  system, so buying continues the story.
- Or let the mark itself play the lead through every scene (§2). Film, live
  canvas, still fallbacks and flat SVG are built from the same parts.
- Headlines share one syntax: a plain claim, then its turn in the accent. On
  an accent-coloured scene the accent can't mark anything: underline instead.
- A story told as the user's day (07:00 … 21:00 on a pinned horizontal track)
  replaces a feature grid.
- A list can be the growth of a stack: each fact adds a folder tab above the
  last one while its number counts up.

**First screen**
- Quiet name, loud claim: the `h1` may be 28–36 px when the display line or
  scene two makes the 4× jump. Product pages need name, claim, one proof line
  with a footnote, and price with its action: four text elements, no more.
- A framed hero (inset card, page colour around it) is calmer than full bleed.
  A gradient canvas drawn at ~700×170 and scaled up is cheap and stays soft.
- Banner + ribbon + nav + sub-nav above the hero push the claim off the first
  screen. One floating layer (§5) holds for everyone.

**Motion**
- Scroll-scrubbed: the reader controls it. Clock-driven: a scene plays when it
  arrives (~1.6× film speed) and then idles, so nobody has to scroll at the
  right speed and a stopped reader still sees life. Choose per scene.
- A touchable signature is stronger than a watchable one: the object reacts to
  the pointer, a tap does the same on phones, and left alone it finds something
  to look at.
- Product films play once and rest on the last frame, each with a pause button
  whose label names the film. UI transitions take 100–160 ms on one curve;
  scene reveals are separate and slower.
- On phones refit a 3D scene to the area the text leaves; don't scale the
  desktop frame.

**Finish**
- Dark themes use 6–8 near-black steps and inset hairlines, not one black and
  drop shadows (`component-craft.md`, "lit dark surfaces").
- Proof is precise and checkable: a measured score with a "check it yourself"
  link, a legal qualifier as a superscript footnote (`copy.md` §3b).

**What even strong pages got wrong** (all found by our scripts)
- Loops running off screen (up to 82 at once); no `prefers-reduced-motion` rule.
- A blank page without JavaScript (all 201 texts); 13 `h1`; FAQ rows as `div`s
  the keyboard can't open; 15 MB on first load.
- Virtual scroll that kills PgDn, Space and find-in-page (`nativeScroll`);
  letter-split titles read out letter by letter (`splitText`).
- A closed menu whose links stay tabbable; work shown only as GL textures, with
  no `<img>` or text behind it.
- Intros of 9–12 s behind a counter. If one is unavoidable, it can be skipped.
- Accent text at 2.3:1 over pictures, which only `scenes.mjs --contrast` sees.
- A see-through header with `mix-blend-mode: exclusion` or `difference`: clear on white and black, gone over a
  mid-tone photo, and tangled with any text passing under it. Give it a surface once the page scrolls.
- A consent box hiding the last word of the headline and a fifth of every
  screen: make it a slim bar, and shoot the first screen with it open.
- On phones: the headline scrolled away before its data visual arrived, and a
  floating chat button covering card buttons.
