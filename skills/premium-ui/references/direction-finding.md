# Finding design directions

A direction is premium when it could only belong to this product. The
failure mode is the opposite: every project gets the same three looks
(warm paper + italic serif, dark "control room", yellow-black poster) and
every site starts to resemble every other. This file is how to avoid that.
Do it before filling the proposal board.

## 1. Gather raw material (from the project, not from taste)

Write these down in a few words each:

- **The product's world.** Physical objects, places, documents, sounds and
  rituals of the domain. Shipping: labels, barcodes, routes, stamps, depots,
  pallets, tracking numbers. Accounting: ledgers, receipts, stamps, columns.
  Food: menus, tickets, chalkboards, steam, plates. Aim for 8–12 nouns,
  and split them in two: the **obvious** ones (the product's main output,
  the thing its marketing already says) and the **less obvious** ones (a
  ritual, a sound, a tool of the trade, a time of day, a place in the
  audience's own day). For a dental clinic booking app: obvious is the
  appointment calendar and the tooth; less obvious is the waiting-room
  number screen and its chime, the paper bib and its clip, the 8:00 first
  patient, the X-ray lightbox.
- **The audience and the moment of use.** Who opens this, where, and in what
  mood? A small seller checking orders on a phone between packages is not a
  finance team on a 27" monitor.
- **What already exists.** Logo colours and shapes, an existing palette,
  fonts, illustration, the product's name (sound, length, letterforms),
  screenshots. Directions should grow from these unless the user wants a
  clean break.
- **What the neighbours look like.** If you know the category's usual look
  (e.g. every competitor is blue-and-white), note it: that is what to stand
  apart from. If `references/sectors/` has a file for the domain, read it
  here: it lists the category's default looks, the patterns that worked
  and the domain's less obvious nouns, all measured on real sites. No file for
  it: `node scripts/neighbours.mjs <8–20 competitors' addresses>` puts their first
  screens on one sheet and counts what they show. Look at the sheet, then write three
  lines: the look they share, the question none of them answers, and what this
  business can put there instead.
- **Constraints.** Panels are used for hours (calmer, denser, readable);
  landing pages get seconds (more contrast and character). Accessibility
  (AA contrast) applies to every direction.

## 1b. Decode vague words before designing

These words name a feeling, and people mean opposite things by them. Turn
each into a check, or ask one question with two concrete answers. The
readings below come from one team's projects: signals to test, not laws.

| They say | Often means | Easy misreading | Check or ask |
| --- | --- | --- | --- |
| kurumsal | recognisable as *that institution*: official logo lockup, utility bar, quick links, code/date/credit columns, numbered process, small radius, hairlines | first a playful concept, then a bare table layout ("çok basit") | Sober structure **and** filled: their photos, posters, document samples and counts on the first screen? |
| profesyonel, etkileyici | finish and scale: real pictures, large type, complete states | going quieter and greyer | Shown full size with real assets? Ask which site they find professional |
| premium | depth and care on the same idea | gold, glow, glass, more effects | Name the three places where picture, spacing or states get better |
| modern | unclear on its own | a trend look | Ask what feels old on the current page |
| sade | few devices, easy to scan | little content | Remove ornament, keep pictures and data |
| çok basit, çok boş | content is missing | adding decoration | Add real records, images, requirements; not shapes |
| yapay zekâ gibi | defaults from §4: tinted page, glow, gradient cards, pills, icon boxes, one coloured headline word, 01/02 ornaments | changing only the palette | Remove each tell by name |
| referansa benzesin / bu tarzda | either its *structure* or its *level* | assuming one of them | Ask: "Aynı yerleşim mi, aynı kalite mi?" Structure → keep the layout recognisable, with their brand, content and more depth. Level → `high-end.md`, own look |

## 2. Turn material into candidates

From the nouns, pick 5–6 metaphors that could carry a whole visual system
(e.g. "the shipping label", "the route map", "the depot at night",
"the receipt roll"). For each, place it on these axes:

| Axis | Range |
| --- | --- |
| Value | light · mid · dark |
| Colour | muted / earthy · clean neutral + one accent · saturated / multi |
| Temperature | warm · neutral · cool |
| Type character | geometric · grotesk · humanist · serif (old-style, modern, slab) · mono · display / condensed |
| Emphasis device | weight contrast · colour · case / tracking · second face · underline / highlight · size jump |
| Shape | pill / soft · small radius · sharp · cut corners (`craft-baseline.md` §2) · heavy borders · organic |
| Density | airy · balanced · dense |
| Material | flat · print (grain, halftone, registration) · paper / card · glass / depth · technical lines / grid |
| Motion personality | calm glide · snappy / mechanical · bouncy / playful · stamped / step-wise |

The emphasis device is a real choice: an italic serif word is one option of
six, not the default. Whatever it is, use the same one in every heading; a
serif word in the hero and coloured semibold words below read as a font
mistake.

**A metaphor has to carry content.** The ones that worked held real
data: a trade's measuring tool as a calculator, a shelf whose spine widths
were real quotas, a floor plan with the real steps.
The ones rejected were scenery around the content (a sign, a globe, a
gate, a paper folder), even when taken from the client's logo. Strike the first three that come to mind (every model lands on them,
`human-look.md` §2) unless one carries the number the customer pays for. Test:
remove the metaphor. If no information is lost, use it as a small detail
(divider, progress line) and let the content be the hero.

## 2a. Composition first, skin second

The table above is mostly skin. Two directions with new colours and faces on one
layout are one direction, so fix the composition before any colour:

| Axis | Positions |
| --- | --- |
| Carrier: what holds most of the screen | one object · a place · a set of records · one sentence · an instrument the visitor sets · a time or state |
| Reading path | down · across rows · along a line · wander · fill in and get an answer |
| Words on the first screen | ≤ 40 · 41–90 · 90+ |
| Type and picture | type only · picture only · type inside the picture · type *is* the picture · side by side (the default) |
| Colour sits on | the field · the objects · one state · nothing |
| Time or place enters as | today changes the layout (`interaction.md` §6) · a process · true scale · a map · not at all |
| Edge | contained · bleeds · cut off and continuing · empty, content held at one edge |

**The facts choose the carrier.** Sort what you know by kind and take two directions
from two *different* kinds; two metaphors from one kind land in one layout:
countable things → records · a thing with parts, a before and after → object · a
duration or a round → time · the question people phone with → instrument · a real
room → place · a claim only this business can make → sentence. Check: take the fact
away. If the layout still stands, the fact didn't choose it.

A carpet washer gives three first screens a stranger wouldn't link: the page *is* the
kilim, half still dusty (object); a neighbourhood × day table where today's column is
wide (time); one editable sentence that ends in a price and two days (instrument).

**Write the refusal.** One line per direction: what its first screen leaves out (no
claim, no picture, no nav bar, no price) and what does that job instead. Strong pages
are remembered by an omission; pages with the full kit look alike.

The axes don't rank ideas: a valid position can still be generic, so the swap test
(§5) stays.

## 2b. From a metaphor to tokens

These are the rules behind theme catalogues that work, learnt from studying
them. The catalogues themselves stay out: the point is to derive a new
palette and pairing from *this* product's world every time.

**Write the material sentence first.** One line, in this order: the stock
(what the page is printed or lit on), the ink, the faces, the rules and
corners, the photo treatment, the one signal. "Soğuk arduvaz zemin üstünde
açık bir baskı sayfası, mavi-siyah mürekkep, yapıyı kuran bir grotesk,
rakamlar için mono, iki çizgi kalınlığı ve keskin köşeler, fotoğraflar
soluk, tek sinyal olarak bir grafik çizgisi." If you can't write it, the
direction isn't decided yet.

**Posture: how much of the screen is colour.** Decide it before any hex:

| Posture | Footprint |
| --- | --- |
| Restrained | the accent is a signal under ~5% of any screen: active nav, focus, the primary control, one chart series |
| Committed | one colour carries 30–60% of the surface as a field or a paper family; the accent stays a signal |
| Full palette | 3–4 named colours, each with one job (e.g. orders, stock, returns) and its own footprint |
| Drenched | the surface itself is the colour; ink and lines are derived from it |

Panels used all day are almost always restrained. Two colour bands per
page at most.

**Paper (the stock).** Its lightness comes from the world's light: dark
(OKLCH L 12–18) for night, print rooms, instruments; light (L 92–98.5) for
daylight, paper, stationery; mid (L 35–85) only for one coloured sheet or a
slate. Its chroma comes from the material: 0.005–0.012 for cool or neutral
stock, 0.028–0.032 for cream, buff, manila, kraft; about 0.10 only when
drenched. Its hue is the anchor every other neutral tints toward. A tinted
page needs a source you can point to (brand sheet, photo, material); a
cream or pale blue-grey page without one gets read as machine-made.

**Surface steps.** Three paper steps plus one raised sheet where needed.
Light: a card is ~2 L lighter than the page, a well 2.5–4 L darker, a deep
well 5.5–9 L darker. Dark: each step ~3.5–4.5 L lighter, and a raised
surface is never darker than what it sits on. Small steps are what make
dark mode read as surfaces instead of one black.

**Ink and text roles.** Never pure black or white. On light paper, ink at
L 16–23; on dark paper, L 92–97; chroma 0.01–0.03, hue from the paper's
family (warm ink on warm stock, cool on cool). Three text roles: primary,
secondary (~7:1), muted pinned at ~4.5:1 and used only for meta.
Hairlines at L 73–90 on light paper and L 27–36 on dark, or the ink at
~8% alpha when one line must work on every surface. One heavier rule
(2–5px) can be the firm line of the page.

**Accent.** Its lightness mirrors the paper: L 45–54 with near-white text
on light paper (≤ 49 for teal and cyan, hues 150–230: at this chroma the text
falls to about 4:1 at 54); L 73–80 with near-black text on dark paper; chroma
0.15–0.21 for a signal; a "deep" variant 8–10 L darker at the same hue for
hover and pressed. Two ways to find its hue: lift the paper's own hue
(amber on a brown-black, terracotta on cream), or go 90–130° away from it
(magenta on slate, brass on violet). Never the hue the category expects
(see §1 "neighbours"). A real brand colour beats both.

**Faces from the object.** Pick the display face from the object the page
imitates, not from a mood word: a printed bill wants wood-type capitals, a
tin label a fat slab, a lab notebook a quiet lowercase serif, a drafting
sheet squared capitals, a card-stock toy a rounded heavy sans. Then
`type-library.md` gives the face.

**Pair by role.** Display sets structure and voice; body sets reading; an
optional outlier (usually mono) sets only measured values: figures, units,
code, timecodes, never labels. At most two families plus that outlier. A
second display voice (a serif word, a script) appears once per page as a
moment, or not at all.

**Display by class.** Use weight extremes on headlines (200 or 400 for a
hairline face, 700–800 for a heavy one), never a middle weight. Tracking
and leading follow the class:

| Display class | Tracking | Line-height |
| --- | --- | --- |
| regular grotesk, 500–700 | −0.02 to −0.035em | 1.02–1.08 |
| condensed or very heavy | 0 to −0.015em | 1.0 |
| slab | about +0.005em | 1.08 |
| fitted uppercase on one line (never wraps) | +0.02em | down to 0.88 |
| thin or lowercase serif | about −0.015em | 0.95–1.02, one scale step larger |

**One photo treatment per page,** written as CSS on every image, the
user's own included: natural (saturation −6 to −15 to let the page lead),
muted, mono (contrast 30–45 for documentary or gritty voices), warm (lamp
or low-sun worlds), duotone into the page's own ink and paper (when the
page is "printed in one ink"), or tinted to the accent (loud poster pages
only). Photos are few and large, a caption under each carries a fact, and
text never sits on a photo without a 40–70% scrim.

**Three non-photo compositions.** For each direction, name 3–4 sections
built only from its material: a table set like a printed page, one chart
set large, a timeline, a diagram, one figure set as a numeral. When the
page has no pictures, the data is the picture (`high-end.md` §4).

**Motion follows the material.** Print is still (state changes only);
keys have press travel; card stock may have one spring on the primary
control; glass and light may glide. One reveal style per page.

**A short do-not list.** Each direction ends with 4–6 specific do-nots
drawn from its material ("never a second ink", "never a rounded corner",
"never a drawn ornament", "a fact not yet known prints as a muted fill,
not an invented number"). They keep the build from drifting back to
defaults.

## 3. Choose two or three that are actually different

Different in *kind* first, then in look:

- **One content-led direction:** the client's strongest real material
  (catalogue images, photos, posters, records) at full size in a clean
  frame. Skip it only when there is no material.
- **One that takes the audience's familiar format seriously** when the
  category has one: an editable campaign slider for a general shop, large
  product shots and a loud wordmark for fashion, a catalogue with codes and
  credits for a university unit. Users picked these over invented concepts
  several times. Stand apart through content, type and finish. It may be
  the content-led direction.
- **One bolder reading of the domain,** from the less obvious half of the
  noun list, if it passes "a metaphor has to carry content" (§2). The
  obvious nouns give the same board every time.
- Every pair differs in **carrier, reading path and type–picture relation** (§2a),
  then in value or type character. Side by side is allowed once per board.
- At least one grows straight from existing assets (logo, brand guide).
- Name a direction after what makes it this product's ("Teslim Fişi",
  "Rota Haritası"), not a generic style ("Minimal", "Modern").

## 4. Overused defaults — allowed only with a product reason

These looks appear whenever a model designs without looking at the product.
Use one only if you can name what in *this* product calls for it, and write
that reason on the board:

- warm off-white "paper" background + italic serif emphasis word
- its usual replacements: pale blue-grey page, or white + faint square grid
  + hairline cards (chosen once as "clean", later called too basic)
- near-black background + teal/mint accent + mono numbers ("control room")
- near-black or navy + condensed uppercase headings (Barlow Condensed and
  kin) + amber/yellow accent ("night shift", "ops", "kitchen rail")
- yellow + black heavy-border poster / brutalism
- kraft / manila beige + slab or stamp ("parcel", "envelope", "receipt")
- monospace everywhere + uppercase + 2px black borders on near-white
  ("thermal label", "receipt", "spreadsheet") — a strong idea once, a
  default when it shows up on every board
- purple-to-blue gradient SaaS with glassy cards
- Inter or Instrument Sans for everything, pill buttons, 24–28px cards

**This skill's own hand.** Six sites by six readers of these guides, side by side (Dec 2026): the ideas were far apart, the handwriting was
one. A flat, saturated colour over the whole first screen (6 of 6), a sans headline in weight 800 (5), words or drawing left and the tool right (5),
yellow as the second colour (3), a serif **0**. A signature is fine; five alike in one page is a uniform. Break at least two, each with a reason from
this trade: a serif or a written face where the trade has one (binder, notary, winery), 400 at 140 px instead of 800 at 70, white with one loud thing
on it, a surface with a grain, the tool as the whole screen or under the sentence.

At most one direction on a board may use an overused default. A board also
doesn't need "one light, one mid, one dark": include a dark direction only
when the moment of use calls for it, and say why.

**Faces.** Models reach for the same "characterful but safe" faces: Inter,
Instrument Sans/Serif, Space Grotesk, JetBrains Mono, IBM Plex Sans/Mono,
Barlow / Barlow Condensed, Bricolage Grotesque, Fraunces, Nunito, Rubik,
Sora, Schibsted Grotesk. Use at most one of these per board, and no face
in more than one direction on the same board. For each direction, open the
genre it needs in `type-library.md`, shortlist the faces whose notes match
the metaphor, then pick — the first face that comes to mind is usually on
the list above. Run `scripts/check-fonts.py` on the chosen faces. The list is a symptom,
not a ban list: whatever face you find yourself reaching for on every
project is the next one to add.

**Asked again.** If a board was already shown in this conversation or the
project (the user asks for "başka seçenekler"), the new board reuses none of
its metaphors, faces or background values. If it was *rejected*, change the
kind of direction too: `proposal-board.md` §5.

## 5. Two tests before the board

- **Swap test.** Read each direction's one-line reason and imagine it on a
  different product (a bank, a recipe app). If it still fits, it is generic:
  make it more specific or replace it. A content-led direction passes when
  the first screen couldn't exist without this client's material.
- **Compare them.** `node scripts/compare.mjs <A> <B>` measures how much of the first
  screen holds a different *kind* of thing: under 0.35 is one direction in two skins,
  over 0.5 is two. Read the phone number too, where directions converge.
- **Hand test.** Put button, link style, corners, footer line and drawing technique side
  by side. If three of five match, they share an author, however different the layout.

## 6. Recommending one

Recommend the direction that best fits the audience and moment of use, and
say in one sentence what it costs (e.g. "dense, needs careful mobile
layout", "strong yellow wears in a panel used all day; panel uses a calmer
variant"). The recommendation is never "the safest-looking one" by default.
