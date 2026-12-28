# Proposal board: suggest directions before building

When the user has not fixed a direction, do not build yet. Study the
project, then show **two or three directions as full-size first screens**
on one page, filled with the project's own logo, pictures and numbers, and
let the user pick.

Why full size: a thumbnail shows palette and type but not scale, crop or
rhythm, which is what people judge. In this skill's log three narrow
columns were turned down as "not professional", and the full-width page
with the client's real images that followed was picked at once. (Other
small boards were accepted, so this is a strong default, not a law.)

## 0. Is a board needed?

Skip it and say so in one line when:

- the user names a place to see it ("şu yerel adreste göreyim", "direkt
  yap"): back up what exists, build header + first screen there, show it,
  then go on. The first screen is the proposal;
- the user hands you the choice ("sen seç", "öneri gösterme"): derive the
  direction with `direction-finding.md` §1–2 and name it in one sentence;
- the direction is already fixed by an approved page, a brand guide or a
  brief, e.g. inner pages of a site whose home is approved;
- the user hands over an example and says "do it like this": ask the
  reference question in `direction-finding.md` §1b, then build;
- nobody can answer (an unattended run): write two or three directions as text, each with
  its carrier and refusal, pick one, say why and what it costs, then build it. The
  others often return as scenes.

## 1. What to gather first (read-only)

- What the product does and for whom; 3–5 product truths (SKILL.md step 1).
- What exists: tokens, component library, fonts, dark mode, screens.
- **Assets, as a list with paths:** the real logo, photos, product or
  course images, documents, and counts from config or the DB. Look in
  `public/`, `storage/`, the live site, files the client sent. This decides
  what a direction can be: without usable pictures, plan one around data
  or type and name the photos you would need.
- **Who updates the first screen.** A shop, institution or agency with an
  admin panel usually wants to change the campaign itself. Then the hero
  must work as fields (image, title, link, dates) with any reasonable
  photo, not only with your one composition.
- Weak spots worth fixing (placeholder dashboard, untranslated strings,
  starter-kit leftovers, no empty states).
- Vague words in the request ("kurumsal", "premium"…): decode them with
  `direction-finding.md` §1b before choosing directions.

## 2. What each direction must contain

Find the directions with `direction-finding.md`. **Two by default**; add a
third only when it is a different *kind* of answer (§3 there), not to fill
a slot. Two finished screens beat three sketches.

| Part | Rule |
| --- | --- |
| Name + one-line idea | why it fits *this* product (swap test, `direction-finding.md` §5) |
| Hero, full width | real logo and nav, a benefit headline, one sentence, one or two actions, a real picture or real data, minus what the refusal leaves out. About one viewport tall |
| Refusal | one line: what the first screen leaves out and what does that job instead (`direction-finding.md` §2a) |
| Second scene | the next thing the visitor meets, with real records; it proves the look survives past the hero |
| Panel piece | shell stub, one real number, two real rows, in the same tokens |
| Signature animation | the one moving thing that shows a product truth; its still frame must be complete |
| Spec strip | palette (5 swatches), type sample with Turkish letters, who edits the hero, fit and cost |

- **Headline says what the visitor gets**, not how the machine works.
  Config values support it in small type; show the product finishing the
  job, not its internal rules or hand-overs.
- **Key numbers are on the board** when they exist (prices, limits,
  intervals), exactly as in config. A board without them looks generic.
- Copy, pictures and facts are the same across directions, so the user
  compares designs and not content.

For a landing page add, once for all directions, the **page plan** (the
5–8 scenes from `high-end.md` §1: question, composition, what moves, real
data; checked against `recall`'s recent moves) and the **signature moment**
as three drawn stills (`high-end.md` §1b).

End with **"Bu projede önerdiklerim"**: 4–8 concrete improvements that
don't depend on the direction ("Dashboard yer tutucu kutulardan oluşuyor →
gerçek verili genel bakış", "Ayarlar İngilizce → Türkçe"). Repeat the list
in the reply.

## 3. Render the board

Copy **`assets/proposal-board.html`** to the session scratchpad (not into
the project) and fill it. Keep everything in that one file: `learn.py
board` reads directions, faces and tone from its `data-dir` blocks, and
separate files per direction leave the memory empty.

The template is grey with system fonts: a skeleton, not a style.

- Write each `.dir[data-dir]` token block from scratch and **rebuild each
  `.screen`** for its direction. If blurring the two gives the same
  picture, it is one direction.
- Embed pictures so the file travels: resize to ≤ 1600 px, WebP or JPEG
  around 150–250 KB, then `data:image/webp;base64,…`. Look at every
  picture first (other brands, people, baked-in text). Never crop or
  overlay a poster that has its own lettering.
- Faces from `type-library.md`, confirmed with `python3
  scripts/check-fonts.py "Face A" "Face B"`.
- Replace the packet-on-a-path with each direction's own signature
  animation; they differ in kind, not only in colour.
- Delete unused placeholders. No picture? A drawn data visual or another
  composition, never a grey "photo here" box.

Then look at it before the user does: level check in `high-end.md` for the
page plan (12/16 or better), `visual-critique.md` on the board at desktop
and phone width (browser tool, or `python3 scripts/snapshot.py
<board.html>`), fix, log it (`learn.py board <board.html> --project
<name>`, plus an `issue` per problem). Show it as a private Artifact if
that tool exists, otherwise as a file path with desktop screenshots.

## 4. Ask, then build

Ask which direction (multiple choice if the tool exists: the names, your
recommendation first, plus "karıştır") and which improvements to include.
Expect a mix ("A olsun ama B'nin ayrımı"): ask which part they liked if it
isn't clear. Only after the answer continue with SKILL.md step 3.

"Sen seç": pick, say why in one sentence, proceed. Log the answer either
way (`learn.py choice`, plus `feedback` with their words). "B, but more
premium" is a pick with a condition: raise scale, imagery and finish on B
before building the rest.

## 5. When the board is rejected

A second set of clever ideas usually misses the same way the first did.

1. **After the first rejection**, find what *kind* failed before drawing:
   too playful or conceptual, too bare, too small, too close to or too far
   from a reference. If the words don't say, ask that one question. Then
   change the kind: concept → the client's real content at full size; bare
   → same structure, more real material. Swapping one metaphor for another
   is not a change.
2. **After the second, stop guessing.** Offer 3–4 concrete screen types in
   plain words with a small ASCII sketch each, tied to what they have, e.g.
   "full-width campaign slider you edit in the panel", "moving rows of
   course images with the title on its own band", "search box plus
   categories with counts", "one large photo and one sentence". Build only
   the chosen one, at full size.
3. **If that misses too,** the options were still yours. Ask the user to
   describe the screen or send one they like, then build that description
   literally before improving it. In the log, step 2 settled one case;
   in another only the user's own description ended the loop.

Keep what was praised, even from a rejected board.
