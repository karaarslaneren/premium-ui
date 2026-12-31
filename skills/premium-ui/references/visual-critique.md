# Visual critique

Writing CSS is not seeing the page. In evals, boards that "passed" by
reading the code still shipped ghost buttons at 1.1:1 contrast and phone
mock-ups that were empty in every still frame. Look at the result before
the user does.

Run this after filling the proposal board (before showing it) and after
each built section (SKILL.md step 6).

## 1. Capture

With Node 22+, `node scripts/probe.mjs <url>` covers all sizes, dark, reduced
motion, the Tab key and no-JS in one run and saves a first-screen PNG of each.
It can't tell a good picture from an empty one: look at the PNGs.

- **Browser tool available:** screenshot at 1440×900 and at 375 wide
  after animations settle, and run `scripts/verify.js` at both sizes.
- **Scroll-driven pages** (pinned or scrubbed scenes), or a hidden browser
  pane: `node scripts/scenes.mjs <url> --out DIR` scrolls in real time and
  captures one 1440×900 frame per screen (`--width 375 --height 812` for
  mobile). Serve local files over http first.
- **No browser tool:** `python3 scripts/snapshot.py <page.html>`. It uses
  the Chrome / Chromium / Edge already on the machine (headless), writes
  `snapshots/desktop.png`, `desktop-top.png` and `mobile.png` next to the
  page, and prints the `verify.js` report for both widths. Then open the
  PNGs with your file-reading tool and look at them. Local files only; for
  a running dev server use a browser tool.
- **Neither works** (no browser on the machine): say so in the reply. Never
  write that the page was checked visually when it wasn't.

## 2. Look, and answer in writing

Read the screenshots as a stranger would, not as the author who knows what
each element is meant to be. One line per question, per direction or
section:

1. **Legible?** Every button, label and number. Check secondary / ghost
   buttons and text on coloured or dark surfaces first: that is the most
   repeated miss.
2. **Finished?** No empty frames, blank phone or screen mock-ups, grey
   placeholder boxes, leftover `[brackets]`. If a signature animation starts
   empty, give its first frame content so a still image still tells the
   story (screenshots, reduced motion and slow devices all see that frame).
3. **Broken?** Clipping, overlap, content running off the right edge,
   one-word lines, important text cut with "…", Turkish letters (ğ ş ı İ)
   in a different font from the rest of the word.
4. **Squint.** At a glance, do the directions differ in value and layout?
   Does each hero have one focal point, not three competing ones?
5. **Swap.** Is the product's metaphor visible in the picture itself, or
   does it only live in the description text?
6. **Mobile.** Is it a phone composition or the desktop one stacked? The
   headline fits, the action is on the first screen, nothing scrolls
   sideways (`mobile.md`, level check).
7. **Level.** For a landing page or its plan: the level check in
   `high-end.md`; for a panel, the one in `panel-patterns.md` (8 rows, 0–2 each). Under 12 of 16 → fix the lowest rows
   first. For a component: is every state in the matrix designed, in light
   and dark (`component-craft.md`)?

## 2b. Three critics (landing pages and boards)

After the seven questions, read the same screenshots three more times, each
time as one person, and write their single harshest note:

- **Art director:** Does it have a point of view? Is there one idea,
  carried by the motif, the pictures and the type, or a collection of
  tasteful parts? Which element would they cut?
- **Motion designer:** Which scene is the signature moment, and are its
  three frames (`high-end.md` §1b) strong as stills? Does anything move
  without explaining something? Do scenes hand over or hard-cut?
- **Accessibility reviewer:** Reduced motion, keyboard path through pinned
  scenes and menus, text over images, focus on custom controls.

Then the **AI tell test**: would a designer looking at this guess within
five seconds that a model made it? Common tells: centred hero + three
cards, purple/blue gradient, glassmorphism on everything, emoji icons,
generic "Geleceği…" headlines, a giant footer wordmark, stock-like illustrations.
Name each tell you find and remove it. Then do the **last pass** in
`human-look.md`: the measured tells (`aiWhole`) and eight steps that put the
owner back into the page.

Then the **countable tells**: this list is the only place they are written out. Plan with
it; `verify.js` then measures the ones marked with a check name (warn only: a listed item
means look at it, not that it is wrong).

| Where | Limit |
| --- | --- |
| First screen | headline, one sentence and the primary action visible at 1280×800 and 1440×900 (`aiFold`); ≤ 4 text elements, headline ≤ 2 lines (3 for long Turkish words), sub-text ≤ 20 words (`aiHero`); a shelf of priced, linked goods counts as the action, not as text. These limits are for a slogan with helpers: where the first screen **is** the carrier (`direction-finding.md` §2a: one sentence of five lines, a record, a tool), ask instead whether one look finds the answer; nav ≤ 120px, its links on one line (`aiNav`) |
| Floating layers | one at most besides the nav: promo bar, cookie banner, popup or chat launcher |
| Copy | ~80 words a screen (`aiWordBudget`), more is a table or a list; no em/en dash as separator, ≤ 1 middle dot a line (`aiDashSeparators`, `aiDotChains`) |
| Eyebrows | at most one per three scenes (`aiEyebrows`); numbered only for a real sequence, then it is an `<ol>` (`aiNumberedEyebrows`) |
| Buttons | one label per intent ("İletişime geç" and "Bize yaz" for one action is one too many), never wrapping at desktop width (`aiCtaLabels`, `aiCtaWrap`) |
| Proof | no customer counts, "trusted by", stars or scores without a source in config, the database or the user (`aiProof`); a logo wall is logos only |
| Decoration | no emoji icons, no gradient headline, no status dot unless something is live, no version, BETA or scroll-cue strips (`aiEmoji`, `aiGradientText`, `aiPhrases`) |
| Layout, by eye | ≤ 2 image + text zigzag rows in a row; no "split header" (big headline left, small paragraph floating right); mini product UI is a real component with real data, not grey bars |
| Boxes | no framed card in a framed card (`cardInCard`): space first, then a surface step, a hairline only inside a table |
| Panels | `panel-patterns.md` §1 and §3 instead: no equal stat tiles, one main region, every change says what it compares to |

`aiFold`, `aiNav` and `aiWordBudget` are our own targets: good established sites miss them often (7, 5
and 9 of 19). Don't thin out a dense, useful block to pass; the page that is thin everywhere is the
machine-made one.

For a build in a real browser, also scroll once at 4× CPU slowdown and
read `verify.js` → `performance`.

## 3. Fix, re-shoot, report

Fix every problem from step 2 and every `fail` from `verify.js`, then
capture again. At most two rounds; whatever is still open goes in the reply
by name. Tell the user what the check found and fixed in one line (e.g.
"Görsel kontrol: C yönündeki ikincil buton koyu zeminde okunmuyordu,
düzeltildi").
