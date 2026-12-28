# Redesigning an existing screen

Most work with this skill is on a screen that already exists and already
works. Two things go wrong there: a good screen is rebuilt from scratch
when it needed a few fixes, and a rebuild loses a link, a field or a click
handler that something depended on. This file prevents both.

Read it when the request is about an existing page or panel ("yeniden
tasarla", "daha profesyonel yap", "şunu toparla", "polish"), before the
proposal board.

## 1. Look first, then decide the depth

Screenshot the current screen at 1440×900 and 375×812 and run `verify.js`
on it. Then list what you see as one line per finding: what it is, where it
is, and the fix. Use the countable tells in `visual-critique.md` §2b and
the defaults in `direction-finding.md` §4 as the checklist. Then put the
screen in one of three classes:

| Class | What you see | Depth |
| --- | --- | --- |
| **Rebuild** | Tells across colour, type, icons and copy at once; no direction you could name | Full: steps 0–7 in SKILL.md, a new direction, the passes in §4 |
| **Polish** | It has a direction; a few tells, uneven spacing, weak states | Fix only what the list found. Keep the palette, faces and layout. Bigger ideas go in the reply as suggestions, not into the code |
| **Sound** | It already works and looks deliberate | Say so. Suggest at most 2–3 refinements with exact values, and change nothing until the user agrees |

Tell the user the class and the 3–5 worst findings in one short message
before you edit. The user's words can fix the depth up front: "keep the
layout", "sadece renkleri", "dokunma düzene" → restyle (colour, type,
radius, shadow, motion, controls; layout stays); "polish", "ufak
düzeltmeler" → polish. "Toparla", "daha profesyonel" fix nothing: decide by looking. Depths don't blend: if a polish shows that the
concept itself is wrong, recommend a rebuild and wait for an answer.

A "Sound" verdict is a real result, not a failure to find work. Rebuilding
a screen the user's customers already know has a cost the user pays.

## 2. Keeps: what a redesign may never change

Whatever the depth, carry these over as they are:

- Every fact, name, price, date, limit and quote on the page. If copy is
  rewritten, list each changed line as before → after in the reply.
- A chart without values: take the ratios from the marks, index the highest to 100, say so
  on the chart, and ask for the data. Never fill in plausible numbers.
- Every link, form, field, binding (`wire:model`, `v-model`, `x-model`,
  `name=`), handler (`wire:click`, `@click`, `onClick`, `hx-post`…),
  route, `id` that something points to, and `data-testid`.
- Terms, legal text, consent text, disclaimers: never reworded.
- The brand: a logo, colour or face the project names stays at every depth.
- No file deleted and no route removed without the user's yes. No test
  edited to make it pass; the project's own build, type check and tests
  pass after the change.

## 3. Record before, compare after

`scripts/inventory.js` turns §2 into a check: links by address *and* words, buttons, forms,
bindings, and facts (numbers and table cells). Reworded sentences it can't judge.

1. **Before any edit**, on each route you will touch, run
   `inventory.js` in the browser (like `verify.js`) and save the JSON as
   `.premium-ui/before/<route>.json` in the project. Open closed menus and
   dialogs first if they render on demand; otherwise they aren't in the
   record. Take the before screenshots in the same step; if a before → after
   video may be wanted (§6), run `story.mjs capture … --name before` now —
   the old screen is gone after the first edit.
2. **After the redesign**, prepend `window.__PUI_BEFORE = <that JSON>;` to
   `inventory.js` and run it on the same route. It returns `kept` (e.g.
   `links 14/14`) and what was lost:
   - `fail`: a link, button, form, field, binding, handler attribute, test id, or
     an id that a link or `aria-*` pointed to. Restore it, or write the
     reason in `.premium-ui/dropped.md` and name it in the reply.
   - `warn`: facts that are nowhere on the new page (restore them), renamed buttons, other ids, headings, images, scripts, and React/Vue handler
     counts that went down (those handlers live in JS, so the script can
     only count them). Confirm each.
3. Also `git diff` the templates for removed handler and binding
   attributes: a component that isn't rendered on this route isn't in the
   inventory.
4. In the reply: **Kept** (the `kept` counts), **Changed**, **Dropped**
   (with reasons), and the facts you carried over as found, for the user
   to verify.

Add `.premium-ui/before/` to the project's `.gitignore` unless the user
wants the record committed. `.premium-ui/waivers.json` (§5) is meant to be
committed.

## 4. The order of passes

For a rebuild or a restyle, fix in this order, and finish each pass across
the whole screen before starting the next:

1. **Spacing.** One scale (`craft-baseline.md` §1). The same thing gets the
   same size everywhere; space inside a group is smaller than between
   groups; one-off values (`mt-[13px]`) go.
2. **Colour.** The direction's tokens: one tinted neutral ramp for
   surfaces, lines and text; three text roles; the accent as a signal.
3. **Icons.** One set, one size, one stroke; emoji and decorative icons go.
4. **Copy.** Before type, because the headline's length decides its size.
   `copy.md`: say what it does for whom, changes say what they compare to
   ("+12% geçen aya göre"), no hype. A greeting may leave the headline,
   but a name it carried stays on the page.
5. **Type.** Faces, scale, weights, tabular figures.
6. **Layout.** Keep the sections and their order unless the depth is
   "rebuild"; then the order may follow the decision, the sections stay. Don't add a dark
   theme the page didn't have: suggest it. Panels keep real app proportions (sidebar 240–280px, content
   capped near 1440–1600px, never a narrow centred column).
7. **Details.** Nested radius, states (`craft-baseline.md` §5), focus,
   active rows as a surface step.
8. **Pictures.** Remove filler before adding anything.
9. **Motion.** Last: remove decorative loops first, then add the motion
   that explains something (`motion-engine.md`).

When nearly every line changes anyway, plan all nine and write the screen
in one go; the order still decides which choice wins when two collide.

## 5. Waivers: answering a warning on purpose

Some `verify.js` warnings are wrong for a given page: a data-heavy pricing
table goes over the word budget, a poster hero puts the button below the
fold on purpose. Don't ignore them silently and don't change the design to
please the script. Write a waiver in the project's
`.premium-ui/waivers.json`:

```json
[
  { "check": "aiWordBudget", "match": "screen 3", "reason": "Fiyat tablosu 4 planın 18 limitini yan yana göstermeli; kısaltmak karşılaştırmayı bozar" }
]
```

- `check` is the `verify.js` check name; `match` (optional) limits the
  waiver to items containing that text.
- `page` (optional): part of the URL. Use it when the reason holds on one
  page only; other pages then don't report the waiver as unused.
- `reason` names what on *this* page needs it, at least 24 characters.
  "kasıtlı", "tasarım gereği", "by design", "estetik" are rejected, and so
  is the same reason used twice.
- A `fail` can't be waived: contrast, overflow, hit areas and alt text are
  the floor.
- More than three waivers means the rule is a house style for this
  project: write it into the direction's tokens and rules instead.

`snapshot.py` reads the file by itself. With a browser tool, prepend
`window.__PUI_WAIVERS = <file contents>;` to `verify.js`. The report shows
waived checks as `waived`, with the reason, and lists rejected waivers.

## 6. Before → after video (optional)

For a demo, a client update or a pull request: a 10-second clip that shows
what changed and why, instead of two screenshots side by side.
`scripts/story.mjs` (Node 22+, Chrome; ffmpeg for the mp4).

```
node scripts/story.mjs capture <url> --name before   # before the first edit (§3)
node scripts/story.mjs capture <url> --name after    # same route, size and --y
node scripts/story.mjs render --title "Sipariş paneli" [--size 1920x1080] [--lang en]
```

- The redlines are not drawn by hand: `capture` runs `verify.js` with
  `__PUI_MARKS` and pixel contrast, and boxes only the problems a viewer
  can see (contrast, small targets, overflow, eyebrows, dash separators,
  unverifiable claims, emoji icons, gradient headlines, cards in cards, …).
  At most 12; one of each kind first.
- Timeline: the before screen settles, the marks appear one by one (~4 s),
  a wipe reveals the after screen while the visible-issue count runs down,
  the after screen holds. One ease-out curve, no bounce.
- Output in `.premium-ui/story/`: `before.png`, `after.png`, their JSON,
  `story.html` (plays in a browser) and `story.mp4`. Keep it out of git
  unless the user wants it.
- The count is what verify.js found, not a score. If the after page still
  has visible issues, the video shows that number: fix them or say so; don't
  crop the capture to hide them.
- Both captures need the same width, height and scroll position (`--y`).
  Long preloaders: raise `--wait`.
