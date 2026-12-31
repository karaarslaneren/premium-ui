# Panel patterns: dashboards, admin, work screens

A landing page is seen once, a panel two hundred times. A premium panel makes
the next decision obvious and tells the truth about its data. The generic one
is a greeting, four stat tiles with icon chips, a chart and a "recent" list in
rounded cards: it fits any product, so it helps none. Start from the job.

Read §1–6, then the sections your screens need. Component detail (inputs,
buttons, state matrix) is in `component-craft.md`.

## 1. The job decides the shape

One line per screen before drawing:

`screen | who, when, device | decision it supports | next action | real data | how fresh`

"Siparişler | depo sorumlusu, 08:30, tablet | hangisi önce paketlenecek |
etiketi bas | siparişler + kargo kesim saati | 1 dk". A screen with no decision
is a report: fold it into another one or cut it. Then pick the overview's shape:

| The operator asks | Shape | Wrong when |
| --- | --- | --- |
| What do I do next? | **Work queue**: by urgency, action on the row | nothing waits on a person |
| Is everything all right? | **Monitor**: exceptions large, healthy things small | states change weekly |
| What is on, can I turn it off? | **Switchboard** (`panel-shapes.md` §4b) | nothing obeys from here |
| Where did money or stock go? | **Ledger**: dated rows, running balance, totals that reconcile | nobody reconciles |
| What happens when, who is free? | **Schedule**: time axis, resources as lanes, "now" line | duration has no meaning |
| Will what I promised hold? | **Commitments as lanes** (§8b): each promise's chain up to its deadline | promises never depend on each other |
| Where is it? | **Map + list** (§8f), selection synced | place doesn't change the decision |
| How far along is each? | **Pipeline**: stages with counts and age in stage | no fixed stages |
| Are we on track? | **One hero metric**: figure, target, its drivers | nobody can move the number |
| Is each new price right? | **Rule + preview** (§8d) | one price changes |
| Who has it, since when? | **Chain** (§8g) | one person decides |
| Did it run by itself? | **Job rows** (§8h) | a person starts each one |
| Does the shelf match the record? | **Count** (§8e) | nothing is stored |
| What do I set up first? | **Setup path**: steps ticked from real state | setup is done; it then disappears |

How to draw the ledger, pipeline and monitor, and give a panel a face of its own:
`panel-shapes.md`. One shape leads; a second may support it, smaller. Roles with different
decisions get different first screens.

## 2. Theme and shell

**Theme the component library centrally**, never page by page: override the
tokens it paints with (neutrals, surfaces, text, border, primary, radius; light
and dark), then a component variant or its stable data attributes where tokens
can't reach. Inspect a rendered element (`outerHTML`) first. These are rungs
1–3 of the ladder in `component-craft.md`; recipes in `stacks/<your-stack>.md`.

| Frame | When |
| --- | --- |
| Sidebar, 240–280px | 7+ destinations |
| Icon rail, 56–64px, labelled | the work needs width: schedule, map, editor |
| Top bar | ≤ 6 destinations, wide tables, occasional users |
| No nav, only "back" | one-task devices: kiosk, scanner, kitchen (a screen on the wall: §15c) |

- How frame meets content (hairline, tonal step, edge to edge, raised sheet)
  follows the direction's material. The floating sheet with big radii costs
  16–32px of table width and is the default look, so it needs a reason.
- Group nav by job, not data model, ≤ 7 per group. A count badge means work is
  waiting, never a total. Remove starter-kit leftovers.
- Tables use the full width; forms and prose stop at 640–720px.
- Page header: title, primary action, and a useful fact ("14 sipariş 16:00'dan
  önce çıkmalı") instead of a sentence explaining the page.
- Staff/admin area: same system, clearly different frame colour.
- Auth: form ≤ 380px, carrying the signature (§6). Split layout is optional.
- Motion is state feedback, 100–200ms. No count-ups or replayed entrances on
  daily screens: the figure appears at its real value.

**Rows and cards answer to their own width, not the window's.** Folding the nav or
opening a detail pane changes the room without changing the viewport, so `@media` keeps
the wide form: at 1280px with a 420px pane open, a 4-column row stayed 750px in a 562px
slot and its button slid under the pane, with no overflow and no `verify.js` finding.
Keep `@media` for the frame; use a container for what sits inside it (Chrome 106,
Firefox 110, Safari 16):

```css
.jobs > li { container: job / inline-size; }              /* the slot */
.job { display: grid; gap: 4px 16px; }                    /* base = the narrow form */
@container job (min-width: 46rem) { .job { grid-template-columns: 2fr 1fr 130px 120px; } }
```

- The container is a wrapper: its query styles what is inside, never itself.
- It ignores its content's width. On a shrink-to-fit box (`fit-content`, an `auto` grid
  column, a flex item without `flex: 1`) it collapses to 0; put it on a block that fills its slot.
- The width compared is the content box, without the container's padding. `var()` in the
  condition never matches, and without a container above, the rule is silently off.
- Check at one window size: nav open, nav folded, pane open. Look at the right edge of the rows.

## 3. Hierarchy and density

- **One primary region** takes at least half of the content area at 1440×900.
  Blur the screenshot: one block should win.
- At most one figure at display size (32–48px); others 16–24px, in a line or
  definition list, with signs if they add up (§3b). ≤ 5 headline figures, each with unit, period and comparison
  ("₺48.200 · bugün · geçen salı ₺41.900"). Drop those that change no action.
- ≤ 3 framed boxes on the first screen; separate the rest with space
  first, hairlines only inside tables and lists.
- Strong colour is for exceptions, spent in one place: under ~0,5 % of pixels on a
  normal day, ~2 % on a bad one (`panel-shapes.md` §1).

- **Filled buttons are counted too.** One on the screen, two at most: the step due now. An action
  repeated in every row ("Öde", "Randevu") is outlined or a text link, and turns solid only on the
  row whose turn it is. Five filled ones in view (a clinic day screen built with this guide) and none
  is the main one. By eye, not measured on many panels.
- **Count the accent's jobs:** frame, button, "içeride" state, selected row, link. Over three, take
  one away: states get a shape or a word, the frame goes to ink.

| Density | Text | Row | Rows at 1440×900 | For |
| --- | --- | --- | --- | --- |
| Compact | 13/18 | 32–36px | ~20 | experts, all day, mouse and keyboard |
| Standard | 14/20 | 40–44px | ~15 | mixed use |
| Relaxed | 15–16/24 | 52–64px | ~12 | touch, standing, occasional use |

Set it as a token per screen. Density comes from row height, not tiny type:
nothing under 12px. With `(pointer: coarse)` interactive rows are ≥ 44px.

## 3b. Figures that add up

Opening + in − out = the till; sales − returns = net; working + idle = all machines. Print the
signs: equal tiles hide which figure explains the others.

```html
<dl class="sum"><div><dt>Açılış</dt><dd>₺1.500</dd></div><div><dt>Nakit giren</dt><dd>+ ₺8.240</dd></div>
<div><dt>Çıkan</dt><dd>− ₺620</dd></div><div><dt>Kasada olmalı</dt><dd>= ₺9.120</dd></div></dl>
```

```css
.sum { display: flex; gap: 32px; margin: 0; font-variant-numeric: tabular-nums; }
.sum dd { margin: 0; font-size: 20px; white-space: nowrap; }
.sum div:last-child { font-weight: 650; }
@media (width < 640px) { /* a sum on paper */
  .sum { display: grid; gap: 8px; } .sum div { display: flex; justify-content: space-between; align-items: baseline; }
  .sum div:last-child { border-top: 1px solid; padding-top: 8px; } }
```

```js
// signed numbers, rounded so that they make the printed total; a real 0 stays 0
function footed(terms, digits = 0) {
  const k = 10 ** digits, raw = terms.map((v) => v * k), out = raw.map((v) => Math.round(v) + 0), add = (a) => a.reduce((x, y) => x + y, 0); // + 0: no "-0"
  const total = Math.round(add(raw)) + 0, off = total - add(out), way = Math.sign(off);
  raw.map((_, i) => i).filter((i) => raw[i]).sort((a, b) => way * (raw[b] - out[b] - raw[a] + out[a])).slice(0, Math.abs(off)).forEach((i) => (out[i] += way));
  return { terms: out.map((v) => v / k), total: total / k };
}
```

- Rounded one by one, three figures miss their total one time in three (measured).
- The table below is grouped by the same terms; each subtotal *is* the term. Every period keeps the order.
- **What can go below zero** (transfers, an account both ways) stays in the list with a real `−`, its sparkline with a
  zero line. Never a slice: a stacked bar shows only the positive part and says so.
- Each term has a real `<button>` "Nasıl hesaplanıyor?": what counts, what doesn't, how often it is
  renewed. A strong live panel had `<span>`s no key could reach.

## 4. Real data and honest status

- Real queries, scoped on the server to the current tenant and user; never
  trust a tenant id from the client.
- Status is computed. "Senkron çalışıyor" needs a connected account *and* a
  recent successful run.
- Keep **zero**, **unknown** and **not applicable** apart: `0`, "Veri
  alınamadı", `–` with a label. A failed query never prints 0.
- Every figure opens the rows behind it, same filter, matching total. Define a
  metric once: two values for "bugünkü ciro" end trust in both.

**Tests:** a user with no tenant sees onboarding, not zeros; a fresh tenant
sees the setup path; a tenant sees its own rows and **never another
tenant's**, including in search, exports, counts and direct URLs.

## 5. Language, numbers and time

- Translate the framework's strings too: settings pages, validation, relative
  dates, page titles, table-library text. Where they live:
  `stacks/<your-stack>.md`. Update tests that assert English copy; tell the
  user if production needs a locale change.
- Use the user's locale and **timezone**. "Bugün" starts at the user's
  midnight, in queries as well as labels.
- Relative time for recent events, absolute after a day and in logs. Compact
  numbers (`1,2 B`) only in headline figures.
- Turkish: sort with a Turkish collation; test search with `I/ı` and `İ/i`; CSV
  for Turkish Excel needs `;` separators and a UTF-8 BOM. Reading one: `recipes.md` "Bring a list in from Excel".

## 6. The panel's signature

**One** element that could only belong to this product, and it carries data.
Look at how the trade already shows its state (`direction-finding.md` §1).

| Product | Generic | Signature |
| --- | --- | --- |
| Marketplace sync | "Bağlı" badge | the order's route with stops; a stuck order sits at its stop |
| Clinic | appointments tile | the day as a strip, rooms as lanes, gaps visibly free |
| Cold storage | gauge | each room's allowed band, the reading inside or outside it |

The strongest form is the main region itself drawn as the trade's record
(`panel-shapes.md` §1). It replaces a generic component, is large in one place and returns small at
most three times (status glyph, empty state). It moves only when data changes,
reads in greyscale and at phone width, and has a text equivalent. Swap test: if
a bank and a gym could both use it, keep looking.

## 7. Charts answer a question

Title the chart with the answer ("İadeler 3 haftadır artıyor"). If a sentence
or sorted table answers it, skip the chart. One main chart per screen, 240–360px
tall; a sparkline only in rows where comparing shapes helps. No chart library in the
project: `assets/chart.js` draws the line and the bar chart by the rules below.

| Question | Form |
| --- | --- |
| How does it change? | line, or bars for sums per period; ≤ 4 lines, else highlight one and grey the rest |
| Which is biggest? | sorted horizontal bars, top 8–10 + "Diğer" |
| What is it made of? | one stacked bar, ≤ 5 parts; no pie |
| Are we on target? | figure + bar with a target mark; no gauge |
| Same pattern in many places? | small multiples, shared y scale |
| How is it spread? | histogram or p50/p95; an average hides the late ones |
| When does it happen? | weekday × hour heatmap, one hue |
| Do two things relate? | scatter; never two y axes |

- **Check the drawing against the data.** No script can: pick two marks, read
  them off the axis in the screenshot, and compare with the rows. Axis labels
  come from the same scale function as the marks, never typed by hand.
- **Baseline:** bars start at 0. A line may start higher if the axis shows it.
- **Axis:** 3–5 hairline gridlines at round values, unit once, text ≥ 12px and
  never rotated (use horizontal bars).
- **Comparison:** like with like: Tuesday against last Tuesday, month to date
  against the same days. Every change names its base; small counts read
  "2 → 4", not "%100".
- **Colour:** a series keeps its colour on every screen; status colours only
  for status; marks ≥ 3:1. Up isn't good: more returns is up *and* bad. Label
  lines directly; a legend only when labels collide.
- **Partial data:** hatch the unfinished bar, show an unfinished day on a line as an open dot, and leave it out of the
  change, or every morning looks like a collapse. Missing readings are gaps,
  not zeros. Under ~4 points, show the numbers.
- **Accessible:** a `<figure>` with the takeaway in text and a "Tablo olarak
  göster" view. Hover adds detail, never the message; its target is the whole
  column, and it works with arrow keys and tap.

**Explore screens** (one period, many cuts: traffic, sales, usage):
- The headline figures *are* the chart's switch: one strip split by hairlines,
  the chosen figure tinted, the chart below showing it. Real buttons
  (`aria-pressed`), or keyboard users can't change the chart.
- Rankings are rows with the bar behind the label (tint ~8 %, full bar ≤ 75 % of
  the row) and the number right: chart and table in one. Sibling cuts share the
  block as tabs. Clicking a row filters the whole screen, shown as a chip.
- The bar with scope, period and filter stays sticky; on a phone the name shrinks to
  its mark and filter chips take a row of their own. In one shared row a single chip
  pushed the period off a 390 px screen, and every figure below depends on it.
- **While comparing, a ranking row says by how much** ("1.240, 310 az"), not only an
  arrow, and can be sorted by the change: that order answers "why".
- Today is compared up to the same clock time, a week earlier, and says so ("geçen salı, 11:20'ye kadar").
- One freak day flattens the other 27. Cap the axis just above the normal range,
  break the mark and label it with its value ("24 Ara: 140 B"). `assets/chart.js` does it by itself.
- **It also turns the headline around.** Measured: the total said 8 % up, yet 26 of 28 days were
  lower than before and the ordinary day was down 11 %. Two days had made the rise. Ask before
  printing an arrow; from two weeks of days on, whole weeks on both sides:

```js
// now, was: one number per day, null where unknown. Does the total tell the same story as an ordinary day?
function ordinary(now, was, flat = .03) {
  const known = (a) => a.filter((v) => v != null), sum = (a) => known(a).reduce((x, y) => x + y, 0);
  const mid = (a) => { const s = known(a).sort((x, y) => x - y), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
  const way = (n, w) => (Math.abs(n - w) <= w * flat ? 0 : Math.sign(n - w)), total = way(sum(now), sum(was)), day = way(mid(now), mid(was));
  const peaks = (a) => a.flatMap((v, i) => (v > 3 * mid(a) ? [i] : [])); // places in the list, to name the dates
  return { total, day, agree: total === day, now: peaks(now), was: peaks(was) };
}
```

  `agree: false`: the sentence carries both, no green arrow: "Toplam %8 arttı, ama artış 12-13 Mart'tan.
  Sıradan bir gün %11 daha düşük." Few, large jobs (most days 0) have no ordinary day: §7b.
- A world map tinted by count needs half a screen to say what five sorted rows
  say. Default to the list.

Unusual data: UI UX Pro Max `--domain chart` (path in `type-library.md`).

## 7b. The month, read on a phone

The owner doesn't open the dashboard. One page, by link or mail on a fixed day, answers three things in this order: how was
it, why, what do I do tomorrow. It fits one and a half screens; everything on it opens the rows behind it.

```js
// The month so far against the same days of the last one: { now: [from, to], was: [from, to] }, both days included
function sameDays(today) {
  const [y, m, d] = today.split('-').map(Number), iso = (yy, mm, dd) => new Date(Date.UTC(yy, mm - 1, dd)).toISOString().slice(0, 10), length = (yy, mm) => new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  const last = length(y, m - 1), whole = d === length(y, m); // a finished month against a whole one; 30 March against all of February
  return { now: [iso(y, m, 1), today], was: [iso(y, m - 1, 1), iso(y, m - 1, whole ? last : Math.min(d, last))] };
}
// now, was: { part: amount }. What moved the total, largest first, until most of it is told
function because(now, was, { flat = .03, most = .7 } = {}) {
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), total = sum(now), before = sum(was), diff = total - before;
  if (!before) return { total, before, diff, state: 'first', parts: [] };
  const moved = [...new Set([...Object.keys(now), ...Object.keys(was)])].map((k) => ({ part: k, diff: (now[k] ?? 0) - (was[k] ?? 0) })).filter((p) => p.diff).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
  if (Math.abs(diff) < before * flat) return { total, before, diff, state: 'same', parts: moved.filter((p) => Math.abs(p.diff) >= before * flat) }; // the same total can hide two large moves
  const same = moved.filter((p) => Math.sign(p.diff) === Math.sign(diff)), parts = []; let told = 0;
  for (const p of same) { if (told >= Math.abs(diff) * most) break; parts.push(p); told += Math.abs(p.diff); }
  return { total, before, diff, state: diff > 0 ? 'up' : 'down', parts, against: moved.find((p) => Math.sign(p.diff) !== Math.sign(diff) && Math.abs(p.diff) >= before * flat) ?? null };
}
```

- **The headline is the answer with its reason:** "₺387.000 iş yaptınız, ₺84.000 daha az. Mutfak düştü, kapı bir kısmını
  kapattı." Built from `parts` and `against`; "neredeyse hepsi mutfaktan" would be wrong here, kitchens fell by more than the total.
- Under it which days: "1-29 Aralık, geçen ayın aynı 29 günüyle". Where the days can't match (30 March against
  February) both lengths are said. A holiday that moved (Ramazan, Kurban) is named, not corrected in silence.
- **Few, large jobs: count them.** "4 iş yerine 2 iş" is the news, a percentage isn't. One kitchen more or less isn't a trend;
  put the last three months or the same month last year beside it before anyone worries.
- `state: 'same'` says "Geçen ayla aynı" and still names two large moves that cancelled each other out.
- Two bars at most. No cards, no gauge, no arrows in red and green: less isn't always bad (returns, waste).
- **Tomorrow:** two or three rows with a name and an amount, the ones that get worse by waiting. Nothing to do: say that.
- No sentence a rule can't prove. "Müşteriler fiyatı yüksek buldu" is a guess, and has no place here.

## 7c. Every row on one time axis

Debts, contracts to renew, machines due for service, papers that expire: a list with a date column makes everybody subtract. One line "bugün" through all rows shows who is long overdue and who only just.

```js
// rows: [{ id, marks: [{ on: '2026-12-03', size: 1850, kind?: 'late' | 'next' | 'word' }] }]. One scale for every row, or the rows can't be compared
function axis(rows, today, { back = 75, ahead = 45 } = {}) { // days shown on both sides of today
  const day = (d) => Math.round((Date.parse(d) - Date.parse(today)) / 864e5), top = Math.max(1, ...rows.flatMap((r) => r.marks.map((m) => m.size ?? 0)));
  const x = (n) => (Math.min(ahead, Math.max(-back, n)) + back) / (back + ahead) * 100; // older than the window: an arrow at its edge
  return { now: x(0), rows: rows.map((r) => ({ id: r.id, marks: r.marks.map((m) => { const n = day(m.on);
    return { ...m, x: +x(n).toFixed(2), h: m.size ? Math.max(8, Math.round(Math.sqrt(m.size / top) * 28)) : 0, kind: m.kind ?? (n < 0 ? 'late' : 'next'), far: n < -back ? 'once' : n > ahead ? 'sonra' : '' }; }) })) }; // square root: a small debt beside a large one still shows
}
const strip = (r, now) => `<span class="eksen" aria-hidden="true" style="--now:${now}%">${r.marks.map((m) => `<i class="${m.far || m.kind}" style="left:${m.x}%;height:${m.h}px"></i>`).join('')}</span>`; // hidden from a screen reader: the row says it in words
```
```css
.eksen { position: relative; display: block; height: 100%; min-height: 44px; margin-inline: 8px; border-bottom: 1px solid var(--line); } /* all of it drawn with borders: paper and forced colours leave backgrounds out */
.eksen::before { content: ""; position: absolute; inset: -1px auto -1px var(--now); margin-left: -1px; border-left: 2px solid var(--accent); } /* rows without a gap: the pieces join into one line */
.eksen i { position: absolute; bottom: 0; width: 8px; margin-left: -4px; box-sizing: border-box; border: 4px solid var(--ink); }
.eksen .next { border-width: 2px; }
.eksen .word { width: 12px; height: 6px !important; bottom: auto; top: 10px; margin-left: -6px; border-width: 3px 6px; clip-path: polygon(0 0, 100% 0, 50% 100%); }
.eksen .once, .eksen .sonra { width: 9px; height: 12px !important; border-width: 6px 4.5px; clip-path: polygon(100% 0, 0 50%, 100% 100%); } /* further away than the window */
.eksen .sonra { scale: -1 1; }
```

- One axis for the whole list, its three words under the last row: "75 gün önce", "bugün", "45 gün sonra". Filled: past its day. Hollow: still to come. Triangle: a day somebody promised.
  Arrow at the edge: further away than the window. A line of legend the first time, no colour needed.
- The row stays complete without it: "48 gün önce bitti", the amount, the button. The drawing is for the eye that runs down, the words for the one that stops.
- Height from the amount, by square root, and only where the amount matters. Otherwise all the same.
- Rows without a gap, or the line breaks into dashes; the strip's column equally wide in all, also where the button is gone, or the days no longer stand under each other. On a phone the strip goes under the words, across the whole width; there the pieces stay apart, and it still reads.
- Not for lengths of time (jobs, stays, shifts): those are lanes, §8b.

## 8. Tables are the product

Without a table library, `assets/table.js` gives a real `<table>` the sorting and the
bulk selection described here (tested; `data-remote` for sorting on the server).

**Columns.** Identity, the deciding fact, state, the rest, actions. Numbers
right with `tabular-nums` and equal decimals; headers aligned like their cells.
A left-aligned column after a right-aligned one needs ≥ 24px between them, or
"38 kg Merkez" reads as one value.
5–8 by default, others in a column picker. **A column has to differ:** if every row says the same, say it once above
the table ("312 açık iş") and drop it; if nearly all do, print only the rest ("atanmadı" is an empty cell, a name is
news). Measured on a live list: 3 of 9 columns said the same in all 17 rows on screen, and over 500 rows one never
changed. Decide it from the filtered rows, not once: under "Açık" the state column repeats the filter. `verify.js`
lists them (`sameColumn`).

**Labels** on a row: at most two, those that change what you do next; the rest in the detail and the filter. One that half
the rows carry says nothing. Measured: 7 a row made rows 86 px instead of 62.

**Long names.** Look at real records before choosing where to cut: product, file and
branch names often differ only at the *end* ("… cıvata M8 x 40" / "… M8 x 50"), so an end
cut prints the same row twice and the wrong one gets picked. In order: let the name take two
lines; move the differing part to its own column; or keep it as a tail that never shrinks.
Codes are cut in the middle (`TR48…7731`). A `title` tooltip doesn't count: no touch, no
keyboard. `verify.js` lists names that read alike once cut (`cutAlike`); it needs real-length data.

```css
.name { display: flex; min-width: 0; white-space: pre; } /* <span class="name"><span>Paslanmaz imbus cıvata</span><span> M8 x 40</span></span> */
.name > :first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.name > :last-child { flex: none; } /* short: the size, the year, the file ending */
```

**Sticky.** Header beyond one screen, identity column when it scrolls sideways.
An `overflow-x: auto` wrapper silently breaks a page-sticky header (it now
sticks to the wrapper), so let the wrapper scroll both ways:

```css
.table-wrap { overflow: auto; max-height: calc(100dvh - var(--chrome)); scroll-padding: 44px 0 0 200px; }
thead th { position: sticky; top: 0; z-index: 2; background: var(--surface); }
tbody th { position: sticky; left: 0; z-index: 1; background: inherit; } /* tr needs an opaque background */
thead th:first-child { left: 0; z-index: 3; }
```

`scroll-padding` keeps focused cells out from under the sticky parts. Give the
wrapper `tabindex="0"`, `role="region"` and a label.

**Rows.** The identity cell is a real link (new tab works). Show the most
frequent action, the rest in "⋯"; hover-only actions also appear on focus and
touch.

**Selection.** The header checkbox takes this page, then offers "Filtreye uyan
1.240 kaydın tümünü seç". Keep it by id across sorting and paging, always
counted. The bulk bar overlays the toolbar so rows don't jump. Report mixed
results: "38 etiket basıldı, 2'sinde adres hatası", linked to the two.

**Inline edit** for one short field: Enter saves, Esc restores, errors stay in
the cell. Dependent fields open the detail.

**Sort and page.** The default sort serves the decision (cut-off time, not id).
Sort with a `<button>` in `<th aria-sort>`; break ties by id. Pages (25/50/100)
with a total are the default; infinite scroll with virtual rows only for logs
and feeds, with a jump to date. Live lists page by cursor: with offset, a new row
makes the last one appear again on the next page.

**Narrow screens.** Columns compared: sideways scroll with sticky identity, and a word cut in half at the edge: a phone shows no scrollbar, a table that ends cleanly looks complete (`quietScroll`). Rows
opened one by one: two-line rows. Never a label–value card per row: the same list was 270 px a row on a phone,
three rows a screen and 167 screens long (`cardRows`).

## 8b. Schedules: lanes on a time axis

- **A lane is the thing that can fail,** not always the resource. 140 machines as lanes
  show nothing; tomorrow's 18 promises, each with what it waits for (at the customer →
  queue → workshop → ready) and its deadline mark, show the 3 that will break. Sort
  those first and put the way out beside them, with its result ("110 kVA ver, avluda hazır").
- **Time is the first signal.** Past blocks go flat and muted, the running one
  fills up to "now", later ones are outlined, the one that misses its deadline
  gets the alert edge. Don't colour by type when the lane already names it.
- **Lines pass under the blocks.** "Now" and deadlines (a van leaving, a shift
  ending) cross the empty lane only; over a block they cut the name in half.
- **Labels in the axis:** deadlines on their own row above the hours, "now" as a
  filled chip. Drop an hour label closer than its own width to either (in px, so it holds
  for a day and for a week), and align the first and last ones inward.
- **Fold the hours nobody works** into one narrow band ("gece"); work pauses inside it.
- **Unknown end** (overdue, no news): a dashed line and "belirsiz", never a guessed block.
- Position and width come from one time → % function, blocks and lines alike.
  Name first, detail second; a block too narrow for its name shows it on
  hover *and* focus. Free lanes stay visibly empty.
- **Which way does time run?** The shortest usual job × px per minute must hold its name. Under
  ~110 px (20-minute appointments), turn the axis: time down, people as columns (up to ~5), 72 px an
  hour or more.
- **Next step on the block,** one button by state (Geldi → İçeri al → Bitti → Öde), shown only when it
  can be done.
- **Moving:** while held, the block itself says the result ("13:40, Gece ile çakışıyor"); a refused
  drop goes back and says why. The same move exists as a form, for keyboard, touch and other days.
- **Booking opens a side sheet, not a centred dialog:** the lanes stay visible, the chosen time is
  outlined in them.
- State the conflict in words above the chart ("1 yük 16:00 seferine
  yetişmiyor").
- Phone: not the chart shrunk, but one row per lane: what it does now or next,
  and until when ("Yıkama 1 · Koru Otel · 14:30 biter", "Boş").

## 8c. "Can you give me one, Thursday to Sunday?"

The phone question of rental, transport and workshops. It must be answered while the
customer waits.

- A grid of kind × day with the number free; click the first and the last day, or type it
  ("60 per paz") in the search box of any screen.
- **Free on each day isn't free for the range:** four free on every single day can still be
  no unit free on all of them. Count units, not days, and say so under the grid.
- The answer is a sentence: "Var, 3 tane. Hiçbiri henüz hazır değil." Then the units, those
  standing ready apart from those that depend on a return, each with its slack.
- **No is never the end:** a larger kind, a day later, the one that comes back an hour too late.
- The booking form is on the same screen, and its button names the unit.

## 8d. Bulk price change ("hepsine yüzde 12 zam")

- One line of rule (which products, percent, rounding), and under it every row as it will be: now,
  new, real rise, margin over cost. Nothing is saved until "15 fiyatı değiştir"; the button carries the count.
- **Rounding changes the rise.** To 50 kuruş, +12 % on a 1,25 item is +20 %. Show the real rise per
  row, flag the odd ones, and never let a rise round down below the old price.
- Rows to look at come first, with the reason: "Alışın altında", "Yuvarlama oranı bozdu",
  "Kampanyada, dokunulmadı". Skipped rows stay in the list.
- The new price is a field: Enter and ↓ go to the next, ↑ back. A price typed by hand survives a
  change of the rule.
- **The shelf is half the job.** Afterwards: "15 etiketi yazdır", changed ones only, in shelf order.
  In Turkey, when shelf and till differ the customer pays the lower one.
- Undo restores only prices still equal to what was applied, and names the ones somebody changed
  since. The server refuses rows whose old price moved since the preview.

The arithmetic, in whole kuruş: `assets/price-change.js`.

## 8e. Counting stock on a phone or tablet

- One product at a time: name, one large field, "Hiç yok", "Kaydet, sıradaki"; the shelf's list
  below. **Not counted and zero are different**: "sayılmadı" is never 0.
- **Don't show the recorded stock,** people copy it. If the entry is far off, say so without the
  number: "Bu sayı kayıttan çok farklı, bir daha sayın"; accept the same number the second time.
  Counting the till at closing works the same way.
- **The shop stays open:** remember the stock on record when each product was counted and write the
  difference, not the count. Counted 22, two sold meanwhile: the record becomes 20.
- Same product on a second shelf: "Üstüne ekle". If one was sold in between, ask for a recount.
- One field takes quantity and barcode: a scanner types into whatever has focus, so 8-14 digits
  are a product, never a quantity. Unknown code: "Ürünü kenara ayırın", and go on.
- Every entry is kept on the phone at once; a reload continues at the first uncounted product.
- End: differences by money at cost, "Yeniden say" on each. Uncounted products: "Stoklarına
  dokunma" (default) or "Rafta yoklar, sıfırla".

The arithmetic: `assets/count.js`.

## 8f. Map + list

The list decides, the map says where. The list is ordered by urgency and does every job alone; the
pin carries the row's number, so the eye goes across without a click.

- **Pins never cover each other.** Drop one per record and the late job sits under two calm ones.
  Merge by the pin's *box*, not by distance: "×12" is wider than "3". A merged pin changes shape and
  takes the worst state inside it.

```js
// pts in screen px, sorted: the selected one, then the late ones. Run again after every zoom and resize.
function groupPins(pts, w = 44, h = 32) { // the widest pin's size + a gap
  const out = [];
  for (const p of pts) {
    const g = out.find((g) => Math.abs(g.x - p.x) < w && Math.abs(g.y - p.y) < h);
    if (g) g.of.push(p); else out.push({ x: p.x, y: p.y, of: [p] });
  }
  return out;
}
```

- **Selected is a ring, not another fill,** or choosing a late job hides that it is late. What it would
  cover joins it ("18 +1").
- **What left the frame is said:** "6 iş haritanın dışında (1 geç) · Hepsini göster". Without it a
  zoomed map looks like a finished day.
- Row click: centre the map only when the pin is outside or at the edge. Pin click: scroll the
  row into view (`block: 'nearest'`). A group zooms in; same address never comes apart, so there
  each click takes the next one in it.
- Pins stay out of the Tab order (`tabindex="-1"`) since the rows do the same. Zoom has
  buttons, 44px.
- Phone: map on top, 40svh, sticky; rows get `scroll-margin-top` of that height. Where the page scrolls past
  a map, one finger must scroll the page: `cooperativeGestures: true` (MapLibre), `gestureHandling: 'cooperative'` (Google).
- Check: pins plus "dışında" equals the list's count at every zoom.

## 8g. Approvals: who has it, since when

Not a table with a status pill. **Group the list by the person who has it**, the reader's own first,
oldest on top: "Sizde 5 talep", "Haluk Tan 2 talep". Code, tested: `assets/approval.js`.

- **Draw the chain as the paper form's signature boxes:** signed (name, time), waiting (name, age), not needed
  ("50.000 TL üstünde imzalar"). Small in each row, live in the request form.
- **The log is the record;** holder and age are computed from it. Undo adds a line and gives the
  old age back; it ends when the next person acts.
- **Sending back needs one sentence** on what to do. Same items: returns to whoever sent it back. Items or
  amount changed: all signatures fall.
- **Away:** a stand-in until a date, logged "Okan, Selin yerine". Nobody signs their own request, or
  twice; then it goes one up. The top one's own request is marked as such. The stand-in's screen must show those requests.
- **Limits invite splitting:** warn when one branch's open requests to one firm pass the limit together.
  Say if VAT counts, and who gets exactly 50.000.
- **Several at once** only below the limit and without a warning (price up 10 %, split). The button
  carries count and sum; undo covers all, and names those it couldn't.
- **Approve what was seen:** send the version; if it changed, show it again. The button says the amount.
- **Phone:** both buttons in the bottom bar. "Hatırlat" may open WhatsApp with the request's link.

## 8h. Jobs that run by themselves (sync, import, invoices, backup)

A log of runs hides the answer: in three live ones success was as loud as failure and no duration
said what is usual. **One row per job, not per run**, trouble first; the log is one click behind.

- **Lead with what it means for the data:** "Stoklar 09:44'te kaldı", then cause and the button that fixes it.
- **Silent faults count too:** never started, still running, finished with 0 records. None of them
  raises an error, so compute them from the plan. `running` with `fails` > 0 is still trouble:

```js
// runs newest first: { start, end, ok, count }; every, usual (the median run) and now in ms
const jobState = ({ runs, every, usual }, now) => {
  const [last] = runs, done = runs.filter((r) => r.end), good = done.findIndex((r) => r.ok);
  const fails = good < 0 ? done.length : good, since = done[good]?.end ?? null, before = done.slice(1, 6);
  const is = !last ? 'never'
    : !last.end ? (now - last.start > 3 * usual ? 'stuck' : 'running')
    : now - last.start > every + 3 * usual ? 'missed' // nothing failed, because nothing ran
    : fails ? 'failing'
    : last.count === 0 && before.length > 2 && before.every((r) => r.count > 0) ? 'empty' : 'ok';
  return { is, fails, since }; // since: data last right
};
```

- **Last ~15 runs as a strip** ending at now: height = duration ÷ usual (capped), failed = filled alarm
  colour, 0 records = outline, missed = a dash. Healthy ones stay grey.
- **"Tekrar dene" must not do it twice.** Invoices, messages: show what did go out, then send the rest.
- **Phone:** name and strip on one line, the sentence under it (five jobs a screen; label–value cards: one).
- Check: stop one job for two periods; the headline count must rise.

## 8i. The same customer twice

Every list that was typed by hand has them: "Yılmaz İnşaat Ltd. Şti." and "YILMAZ INSAAT". The debt sits on one card, the
new order on the other, and nobody sees it.

```js
const plain = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const phone = (s) => { const d = String(s ?? '').replace(/\D/g, '').replace(/^(00)?90(?=\d{10}$)|^0(?=\d{10}$)/, ''); return d.length === 10 ? d : ''; }; // 0532…, +90 532…, 532… are one number
// How sure is it that two records are one customer? 'same' may be offered for merging, 'maybe' only shown side by side
function alike(a, b) {
  const words = (r) => plain(r.name).split(' ').filter((w) => !/^(ltd|sti|as|a|s|san|tic|ve|limited|sirketi|anonim|bay|bayan|bey|hanim)$/.test(w)), [x, y] = [words(a), words(b)];
  const shared = x.filter((w) => y.includes(w)).length, name = shared && shared === Math.min(x.length, y.length) ? (x.length === y.length ? 2 : 1) : 0; // 2: the same words, 1: one has a word more
  const tel = phone(a.phone) && phone(a.phone) === phone(b.phone), mail = a.mail && plain(a.mail) === plain(b.mail), tax = a.tax && b.tax ? (a.tax === b.tax ? 1 : -1) : 0;
  if (tax === -1) return null; // two tax numbers are two customers, whatever the name says
  if (tax === 1) return { sure: 'same', why: 'Vergi numarası aynı' };
  if ((tel || mail) && name) return { sure: 'same', why: tel ? 'Telefon ve ad aynı' : 'E-posta ve ad aynı' };
  if (tel || mail) return { sure: 'maybe', why: tel ? 'Telefon aynı, ad farklı' : 'E-posta aynı, ad farklı' }; // a family, or a firm and its owner
  return name === 2 && x.length > 1 ? { sure: 'maybe', why: 'Ad aynı, telefon farklı' } : null;
}
```

- **Best before it happens:** while a new customer is typed, the phone number finds the old card ("Bu numara Yılmaz
  İnşaat'ta kayıtlı, onu aç"). It never blocks: two people share a phone.
- One pair at a time, the reason as the title ("Telefon ve ad aynı"), the surest first. No percentages.
- **Only what really differs is a choice.** One number written in two ways is one line. What both can keep, both keep: two
  addresses, two phones. Empty against filled: the filled one. Mostly the name alone is left to choose.
- Above the button what will be true: "14 iş emri ve ₺8.400 borç tek kartta. Eski numarayla arayınca da bulunur."
- "Aynı kişi değil" is remembered; the pair never comes back.
- It can be taken apart again for a while, so both originals are kept, and the merge stands in the history (§12). Invoices that
  were issued keep the name they were issued with.
- `maybe` is only shown side by side, never merged in bulk: father and son, a firm and its owner.
- On a phone the row's name stands above its two values, or "yok" says nothing.

## 8j. The day on the road (technician, courier, home care)

One hand on the phone, gloves, sun on the glass. The office sees a table; the person driving needs one name, one address
and what to bring.

```js
// visits in driving order: { id, name, place, from: '10:00', to: '12:00' (what the customer was told), work: minutes, drive: minutes from the one before, done?: '10:55' }
const min = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, clock = (m) => { const r = Math.round(m); return `${String(Math.floor(r / 60) % 24).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`; };
function dayPlan(visits, now, here = null) { // here: id of the visit they are working at, with since: '11:05'
  let t = min(now); const out = [];
  for (const v of visits) {
    if (v.done) { out.push({ ...v, state: 'done' }); continue; }
    if (here?.id === v.id) { t = Math.max(t, min(here.since) + v.work); out.push({ ...v, state: 'here', until: clock(t) }); continue; }
    const arrive = t + v.drive, start = Math.max(arrive, min(v.from)), late = Math.max(0, start - min(v.to)); // too early is waiting, not a win
    out.push({ ...v, state: 'ahead', at: clock(start), wait: start - arrive, late }); t = start + v.work;
  }
  const ahead = out.filter((v) => v.state === 'ahead');
  return { list: out, next: ahead[0] ?? null, tell: ahead.filter((v) => v.late >= 10), home: clock(t) }; // tell: call these now, not when they are already waiting
}
```

- **The next one fills the top:** hour, name, place, the job and the part ("parça arabada"), then two buttons a glove can hit (56 px):
  "Yola çık", "Ara". At the door the same place turns into "Başladım", then "Bitti".
- **Lateness is worked out ahead.** One job runs over and `tell` names who has to hear it now: "Hasan Demir 12:00'ye kadar
  bekliyordu, 12:10 olur", one tap sends the message. Called before the hour it is service, after it an excuse.
- If two visits changed places and nobody were late, offer it; don't do it silently, the van is loaded in that order.
- Gaps are shown too ("50 dk boşluk"): lunch, or one more job from the waiting list.
- What the last one learned stands with the address: "çocuklar uyurken girilmez", "zil çalışmıyor". The customer may read it one day, so write it that way.
- No signal in the basement: the whole day is on the phone in the morning, what is done is sent later, and it says so ("2 kayıt bekliyor").
- Large text, dark on white, no thin grey: check it outside at noon.
- Their position is followed only while they are on a job, and they can see that it is.

## 8k. Closing the till

Ten at night, tired, the money on the counter. The screen counts along, and doesn't accuse anybody.

```js
// notes: { 200: 14, 100: 6, … } as counted, in lira; day: { opening, cashSales, refunds, out: [{ what, amount }] } from the panel, all in kuruş
const inDrawer = (notes) => Object.entries(notes).reduce((t, [value, n]) => t + Math.round(value * 100) * (n || 0), 0);
function closing(notes, day, { fine = 2000 } = {}) { // fine: a difference that is normal here (₺20), decided by the owner once, not by whoever counts
  const counted = inDrawer(notes), should = day.opening + day.cashSales - day.refunds - day.out.reduce((t, o) => t + o.amount, 0), off = counted - should;
  const hints = []; if (off) { // slips people really make; a hint, never an explanation
    for (const o of day.out) if (o.amount === Math.abs(off)) hints.push(off > 0 ? `"${o.what}" kasadan çıkmamış olabilir` : `"${o.what}" iki kez ödenmiş olabilir`);
    if (Math.abs(off) % 900 === 0) hints.push('bir tutarda iki rakam yer değiştirmiş olabilir (540 yerine 450)');
    if (Math.abs(off) === day.opening) hints.push(off > 0 ? 'açılış parası sayılmış ama yazılmamış olabilir' : 'açılış parası sayılmamış olabilir');
    for (const v of Object.keys(notes)) if (Math.round(v * 100) * 10 === Math.abs(off)) hints.push(`onluk bir ₺${v} destesi eksik ya da fazla sayılmış olabilir`); }
  return { counted, should, off, state: !off ? 'exact' : Math.abs(off) <= fine ? 'fine' : 'look', hints };
}
```

- **Count first, the expected sum after.** While counting nothing says what it should be, or it is counted until it fits. "Saydım, göster" turns the page.
- Rows are notes and coins, not amounts: how many, the product beside it. One big number field each (`inputmode="numeric"`), Enter goes to the next.
- The result in the title: "₺763 eksik", "Kuruşu kuruşuna". Under it the way there (opening, cash sales, returns, what was taken out), each line opening its slips.
- **The main button follows the difference:** within `fine` "Kapat", beyond it "Yeniden say", with "Böyle kapat" beside it. It can always be closed; people go home.
- `hints` name a place to look, only when the number fits exactly. Never a person, and "olabilir".
- A note is offered, not demanded. Red is for a till that was not closed, not for ₺12.
- Closed is closed: a later correction is a new line with name and time (§12). The owner sees thirty evenings in a row, where a habit shows and one evening doesn't matter.
- Card totals are compared with the terminal's slip on the same page, on their own line.

## 8l. A day off, asked and answered

A calendar full of coloured bars shows who is away. The person who has to say yes or no asks something else: who is left on Thursday?

```js
// staff: [{ id, name, job }]; away: [{ who, from, to, state: 'yes' | 'asked' }], both days included; need: { kasa: 2, mutfak: 3 }; works: weekdays the shop is open, 0 = Pazar
const eachDay = (from, to) => { const out = []; for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };
function weigh(ask, staff, away, need, works = [1, 2, 3, 4, 5, 6], holidays = []) { // what would be true if this request got a yes
  const me = staff.find((s) => s.id === ask.who), team = staff.filter((s) => s.job === me.job), open = (d) => works.includes(new Date(d).getUTCDay()) && !holidays.includes(d);
  const days = eachDay(ask.from, ask.to).filter(open).map((day) => { const off = [...new Set(away.filter((a) => a.who !== ask.who && a.state === 'yes' && a.from <= day && day <= a.to && team.some((s) => s.id === a.who)).map((a) => a.who))], here = team.length - off.length - 1; return { day, here, off, short: Math.max(0, (need[me.job] ?? 0) - here) }; });
  const rivals = away.filter((a) => a.state === 'asked' && a.who !== ask.who && a.from <= ask.to && a.to >= ask.from && team.some((s) => s.id === a.who)).map((a) => a.who); // nobody gets a yes just for being read first
  return { cost: days.length, days, short: days.filter((d) => d.short), rivals: [...new Set(rivals)] };
}
```

- **The request as a sentence, the days as numbers:** "11-16 Ocak, 6 iş günü", and under each day how many of that job are still there. The
  day that falls short is marked, with who else is away: "14 Ocak Perşembe kasada 1 kişi kalıyor. Ali ve Mert de izinli."
- **The main button is the best honest answer,** which often lies between yes and no: "11-13 Ocak'ı ver, 14'ü için sor". "Hepsini ver" stays, the owner may know better.
- `rivals`: somebody else wants the same days and has no answer yet. First read is not first served; show both together.
- A no needs a sentence, written to a person, and another day if there is one. The one who asked sees at once that it was seen ("Dün istedi, Selin bugün bakacak").
- What is left of the yearly days before and after. What counts as a day (Saturday, holidays) is the law's and the contract's: a setting, asked once.
- Sick is not a request: it is told, not approved, and the reason is seen by nobody who doesn't need it.
- Asking takes two taps on the phone: first day, last day. The free days show before asking, without names: "14 Ocak dolu".

## 8m. Who owes us, and whom do I call today? (veresiye, open invoices)

A table sorted by amount is read once and closed: calling is unpleasant. The screen makes it three calls, and says whom to leave alone.

```js
// lines: [{ on: '2026-11-03', what, amount (kuruş; + they took something, − they paid), due?: '2026-12-03', hold?: they dispute it, off?: written by mistake }], of one customer
const DAY = 864e5, after = (d, n) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10), since = (d, today) => Math.round((Date.parse(today) - Date.parse(d)) / DAY);
function account(lines, today, { term = 30 } = {}) { // term: days until a debt with no agreed day counts as late, or it would never come up
  const by = lines.filter((l) => !l.off).sort((a, b) => a.on.localeCompare(b.on) || b.amount - a.amount), paid = by.filter((l) => l.amount < 0); let credit = -paid.reduce((t, l) => t + l.amount, 0);
  const open = by.filter((l) => l.amount > 0).map((l) => ({ ...l, left: l.amount, by: l.due ?? after(l.on, term) }));
  for (const d of [...open].sort((a, b) => !!a.hold - !!b.hold)) { const p = Math.min(credit, d.left); d.left -= p; credit -= p; } // the oldest first, a disputed one last
  const left = open.filter((d) => d.left), late = left.filter((d) => !d.hold && d.by < today), sum = (list) => list.reduce((t, d) => t + d.left, 0);
  return { owes: sum(left), credit, left, late: sum(late), oldest: Math.max(0, ...late.map((d) => since(d.by, today))), paid: paid.at(-1) ?? null };
}
function whoToCall(people, today, { calm = 7 } = {}) { // people: [{ name, lines, call?: the last one, { on, how: 'söz' | 'açmadı' | 'konuştuk', promise?: '2026-12-28' } }]
  return people.map((p) => ({ ...p, ...account(p.lines, today) })).filter((p) => p.late > 0).map((p) => {
    const c = p.call, word = c?.promise && p.left.some((d) => !d.hold && d.by <= c.on); // a promise holds for what was late that day; once that is paid it is over
    const [why, now] = word ? (c.promise < today ? ['söz verdi, geçti', true] : ['söz verdi, bekleniyor', false])
      : [p.oldest > 60 ? 'iki aydan eski' : 'günü geçti', !c || !!c.promise || since(c.on, today) >= (c.how === 'açmadı' ? 1 : calm)]; // not reached: tomorrow again
    return { ...p, why, now };
  }).sort((a, b) => b.now - a.now || b.oldest - a.oldest);
}
```

- **The title is today's work:** "Bugün 3 kişi aranacak, ₺28.850". Under it what is owed in all and how much of that is late, both from the sum: "çoğunun günü
  gelmedi" was wrong in the first draft of this very screen.
- One line of what to say: "27 Aralık için söz vermişti", "77 gün geçti, son ödeme 1 Aralık", "hiç ödeme yok".
- **"Şimdilik aramayın"** below, with the reason: a promise still running, called two days ago. It keeps a good customer from being asked twice by two people.
- After the call three buttons: "Söz verdi" (a day), "Açmadı" (tomorrow again), "İtiraz var" (`hold`: that line leaves the calls until somebody has looked at it).
- **One time axis for all rows** (§7c), wide enough for it: each open debt a small bar on its day, one line "bugün" through every row. Who is long overdue and who only just, seen without reading. The number stays in words beside it.
- "Hesabı gönder" sends the page with every line, not only a sum: most questions are "neyin parası bu?". A payment closes the oldest line first, and the page shows it.
- Words the shop would say across the counter. No red list, no "kötü müşteri" mark; what stands here may be read by the customer one day.
- What is owed is seen by those who collect, not by everybody at the till. How often and when somebody may be called, interest and legal steps: ask their accountant.

## 8n. What to order today, and how much

"Kritik stok: 27 ürün" is a list to worry about. Who stands in the storeroom wants to know: from whom today, what, how many boxes, before what time.

```js
// item: { name, unit, have, coming?: ordered, not here yet, sold: [last weeks, newest first; a week with an empty shelf as null], pack?: the supplier's box, cost: kuruş each, keeps?: days it stays good once here }
// supplier: { name, days: until it is here, every: days between two orders, least?: smallest order in kuruş }
function restock(item, supplier, { spare = 3, today, busy = [] } = {}) { // spare: days of stock that should still lie there when the next delivery comes
  // busy: [{ from: '2027-02-08', to: '2027-03-09', by: 1.6 }]: what the owner knows and an average can't. by 0: closed. item.busy: for this article instead
  const known = item.sold.filter((n) => n !== null), a = known.length ? known.reduce((t, n) => t + n, 0) / known.length / 7 : 0; // a day. An empty shelf sold nothing: that is no lack of buyers
  const times = (n) => { const d = today && new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10); return d ? (item.busy ?? busy).reduce((f, b) => d >= b.from && d <= b.to ? f * b.by : f, 1) : 1; };
  const sells = (from, to) => { let t = 0; for (let n = from; n < to; n++) t += a * times(n); return t; }; // between two days from now
  const there = item.have + (item.coming ?? 0), pack = item.pack ?? 1; let lasts = 0, left = item.have; if (a) while (lasts < 400 && (left -= a * times(lasts)) >= -1e-6) lasts++; else lasts = Infinity; // 1e-6: sums of thirds are never quite whole
  const need = sells(0, supplier.days + supplier.every + spare) - there, wish = a && need > 1e-6 ? Math.ceil(need / pack - 1e-6) : 0; // enough until the delivery after this one
  const fresh = item.keeps ? Math.max(0, Math.floor((sells(supplier.days, supplier.days + item.keeps) - Math.max(0, there - sells(0, supplier.days))) / pack + 1e-6)) : Infinity, packs = Math.min(wish, fresh); // never more than is sold before it spoils
  const plain = (item.busy ?? busy).length ? restock({ ...item, busy: [] }, supplier, { spare, today }).packs : packs;
  return { ...item, week: a * 7, spoils: packs < wish, lasts, packs, more: packs - plain, order: packs * pack, cost: packs * pack * (item.cost ?? 0), empty: item.coming ? 0 : Math.max(0, Math.min(supplier.days, supplier.days - lasts)),
    why: !known.length ? 'satış bilgisi yok' : !a ? 'satılmıyor' : packs ? 'sipariş' : wish ? 'koli bozulmadan bitmez' : 'yeter' };
}
function orderFor(items, supplier, o) {
  const all = items.map((i) => restock(i, supplier, o)), list = all.filter((i) => i.packs).sort((a, b) => a.lasts - b.lasts), sum = list.reduce((t, i) => t + i.cost, 0);
  return { list, rest: all.filter((i) => !i.packs), sum, short: list.length ? Math.max(0, (supplier.least ?? 0) - sum) : 0 };
}
```

- **One supplier, one order, one screen:** "Bugün 3 kalem sipariş edin", under it "bugün 17.00'ye kadar, cuma gelir". The order is ready, in the supplier's boxes; a person changes numbers, not makes them.
- Each line says why: "3 paket var, 1 gün yeter, haftada 15". If it runs out before the delivery, the consequence in words: "perşembe boş kalır". Those stand first.
- A week in which the shelf was empty is no week without buyers: store it as `null`, or the page orders less and less of what sells best.
- `keeps` for milk, bread, flowers. If `spoils`, say it: "bozulmadan satılacak kadarı; pazartesi biter", and suggest a second delivery day instead of a bigger box.
- At the bottom the sum, and "En az siparişe ₺520 kaldı" while it is too small. Don't fill it up unasked: waiting two days may be cheaper.
- Then the message to the supplier in their words (boxes, their article number), opened, not sent. Afterwards the lines are `coming`, with the day, or somebody orders twice.
- An average can't know Ramadan, a holiday or the school year; the owner does. Three fields, "8 Şubat'tan 9 Mart'a kadar, yüzde 60 fazla", go into `busy`, and each line says what they did: "4 koli, 1'i Ramazan için".
  No clever forecast nobody trusts. Last year's same weeks beside the field, if there are any: "Geçen yıl bu dört haftada yüzde 55 fazlaydı". The dates move every year, so they are typed, not repeated.

## 8o. Who is here? (attendance: course, kindergarten, shuttle, crew)

Taken standing, one hand free, while people talk. A table with four radio buttons per person takes a minute; naming only who is missing takes five seconds.

```js
// people: [{ id, name, was: ['+', '-', 'i', …] }]: the lessons before, newest first ('+' there, '-' away, 'i' excused); marks: { id: '-' | 'g' (late) | 'i' }. Who isn't marked is there
function roll(people, marks, { warn = 3, limit } = {}) { // warn: away so many times running; limit: absences allowed in the whole course
  const rows = people.map((p) => { const now = marks[p.id] ?? '+', all = [now, ...p.was]; let run = 0; while (all[run] === '-') run++;
    const away = all.filter((x) => x === '-').length, left = limit === undefined ? null : limit - away;
    return { ...p, now, run, away, left, note: now === '-' && run >= warn ? `${run} derstir gelmiyor` : left !== null && left < 0 ? 'devamsızlık hakkı doldu' : left === 0 ? 'devamsızlık hakkı kalmadı' : '' }; });
  const n = (k) => rows.filter((r) => r.now === k).length, gone = n('-') + n('i');
  return { rows, here: rows.length - gone, late: n('g'), away: rows.filter((r) => r.now === '-'), excused: n('i'), says: !rows.length ? 'Listede kimse yok' : gone ? `${rows.length} kişiden ${rows.length - gone} kişi burada` : `${rows.length} kişinin hepsi burada` };
}
const next = (now) => ({ '+': '-', '-': 'g', g: 'i', i: '+' })[now]; // one button, one tap for the common case
```

- One pupil, one lesson (music, driving, therapy): "Geldi" and "Gelmedi" on the lesson itself; the ones left open are gathered: "Eksik 5 derse geldi yaz". The list below is for groups.
- **Everybody starts as "burada"; "Gelmeyene dokunun".** The whole row is the button, 56 px, with the state in words at its end: yok, geç, izinli. Filled, framed, dashed: told apart without colour.
- The button says what it saves: "Kaydet, 1 kişi yok"; over it "8 kişiden 6 kişi burada", to count heads against.
- **Not taken is not "all here".** Until it is saved the lesson says "yoklama alınmadı", in the list of lessons too, and nobody gets a message because of it.
- Under the name only what matters now: "3 derstir gelmiyor". No percentages, no red.
- No signal in the basement: saved on the phone first, "Gönderilecek" beside it (`recipes.md`, "When a save doesn't go through").
- Corrected later with who and when ("16:20, geç yazıldı"). A message to the parents goes out after ten minutes, not at the tap: the child is often still in the corridor.

## 8p. The phone rings: an order in twenty seconds (water, pide, gas)

One hand holds the phone. Most want the usual, and say only "Ben Fatma, iki tane".

```js
// people: [{ id, name, address, phone, last: '2026-12-28' }]; orders of one person, oldest first: [{ items: { damacana: 2 }, pay: 'nakit' }]
const flat = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
function callers(q, people, max = 6) { // every word begins one of the name or address ("fat ova"), or the digits end the number ("0017")
  const digits = q.replace(/\D/g, ''), words = flat(q).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const fits = (p) => /^[\d\s()+]+$/.test(q) && digits.length > 1 && p.phone.replace(/\D/g, '').endsWith(digits.replace(/^0/, '')) || words.every((w) => flat(`${p.name} ${p.address}`).split(/[\s,/.]+/).some((x) => x.startsWith(w)));
  return people.filter(fits).sort((a, b) => b.last.localeCompare(a.last)).slice(0, max);
}
function usual(orders, of = 5) { // sure: at least three of the last five were the same
  const key = (o) => JSON.stringify([Object.entries(o.items).filter(([, n]) => n).sort(), o.pay]), last = orders.slice(-of), n = {}; for (const o of last) n[key(o)] = (n[key(o)] ?? 0) + 1;
  const best = last.findLast((o) => n[key(o)] === Math.max(...Object.values(n))); return best && (n[key(best)] >= 3 ? { ...best, sure: true } : { ...last.at(-1), sure: false });
}
```

- **Enter opens the caller, Enter writes the usual order.** It stands there filled in; a digit changes the count, one letter the payment. Not `sure`: the last
  order, called "Geçen sefer". In a test 2 keys, 6 with a change, 24 for a new customer.
- One sentence to read back: "İki damacana, Ova Caddesi 40/6, nakit." The customer hears the mistake.
- **One name, eleven records** ("Pamuk" at a vet's): what tells them apart goes bold instead (owner, street), the line says what to add
  ("11 Pamuk var. Sahibinin adını ekleyin"), and while more than one is left Enter first asks: "Ayşe Kaya ise bir daha Enter". An unknown number is already in the new form.
- A second call: the half order stays as a tab ("Yarım: Fatma Yıldız"). What was written shows for 10 s, with "Geri al".

## 8q. Ours, but at their place (empty bottles, gas cylinders, crates, trays)

"Sizde dokuz boşumuz var" starts a quarrel unless every one has a day beside it.

```js
// moves of one customer, oldest first: [{ on: '2026-12-01', out: 2, back: 1, paid: 1 }]; paid: deposits taken (given back: minus)
function held(moves) {
  const there = []; let over = 0, paid = 0; // there: the day of each one still out; the oldest goes back first
  for (const m of moves) { for (let i = 0; i < (m.back || 0); i++) if (there.length) there.shift(); else over++; for (let i = 0; i < (m.out || 0); i++) there.push(m.on); paid += m.paid || 0; }
  const outs = moves.map((m) => m.out || 0).filter(Boolean).slice(-5).sort((a, b) => a - b), normal = outs[Math.floor((outs.length - 1) / 2)] ?? 0; // what stands there between two visits
  return { at: there.length, normal, extra: Math.max(0, there.length - normal), since: there[0] ?? null, over, paid, bare: Math.max(0, there.length - paid) };
}
// evening, when the yard's count is not what was written: the doors to ask about
const doors = (stops, counted) => { const off = counted - stops.reduce((t, s) => t + s.back, 0); return { off, ask: !off ? [] : stops.filter((s) => off < 0 ? s.back > 0 : s.back < s.out).sort((a, b) => off < 0 ? b.back - b.out - (a.back - a.out) : a.back - a.out - (b.back - b.out)) }; };
```

- Sorted by `extra`, not `at`: a café with six in use owes nothing. Drawn as circles, normal ones hollow, extra ones filled, with `since`.
- **At the door both numbers stand ready:** "3 dolu bırak, 3 boş al", − and +, one button. He counts there, not in the evening.
- Fewer in the yard than written: the slip is at a door written **full**, not at a short one.
- `over`: they gave back more than they had, so one was never written, or it is another dealer's.
- A deposit is their money: its own line in the till (8k), never in the sales. `bare`: those without one.
- To the customer in one sentence, with the day: "Sizde 9 boşumuz var, en eskisi 3 Ekim'den. Yarın gelince alalım mı?"

## 8r. Which van takes it? (fifty doors, two vans)

Each district has its driver, so an order falls into place by itself. The office only looks at what doesn't fit.

```js
// orders in the order they came: { id, area, n, van?: 'murat' (moved by hand), at?: 1 (kept for a later trip) }; vans: { id, areas, fits: 48, out: true, spare: 23 (full ones on board nobody has ordered) }
function load(orders, vans) {
  const nobody = [], plan = new Map(vans.map((v) => [v.id, { id: v.id, now: [], trips: [], spare: v.out ? v.spare ?? 0 : 0 }]));
  for (const o of orders) {
    const v = vans.find((x) => x.id === o.van) ?? vans.find((x) => x.areas.includes(o.area)); if (!v || o.n > v.fits) { nobody.push(o); continue; } // no such district, or more than a whole van: a person decides
    const p = plan.get(v.id); if (!o.at && o.n <= p.spare) { p.spare -= o.n; p.now.push(o); continue; } // on the road and it is on board
    let t = o.at ?? 0; while (sum(p.trips[t] ?? []) + o.n > v.fits) t++; // never split between two trips; a small one may still fill an earlier gap
    while (p.trips.length <= t) p.trips.push([]); p.trips[t].push(o);
  }
  return { vans: [...plan.values()].map((p) => ({ ...p, trips: p.trips.filter((t) => t.length).map((list) => ({ list, n: sum(list) })) })), nobody };
}
const sum = (list) => list.reduce((t, o) => t + o.n, 0);
```

- **Draw the van from above with its real number of places:** ordered, spare, empties, free. The four add up to `fits`; "38 / 48 dolu" beside it. One look answers "sığar mı?".
- One column a van, under it the doors in driving order. `nobody` stands above both, in words: "Kemerdere kimsenin bölgesi değil".
- Moving by hand: "Murat'a ver", "sonraki tura", also by keyboard, with "Geri al". The driver's phone says what was added ("+2, Ova Cd."), a door never vanishes silently.
- "2. tura çıkar" is the one button. Pressed, that load is fixed; later orders go into the spare ones or the next trip.
- One van has three trips, the other one: offer a district, don't move it.

## 8s. The sheet on the wall (opening, cleaning, fridge, yearly checks)

A shop's tasks come back: not a project board but the sheet by the door, with initials.

```js
// jobs: { id, name, place, days: [1, 2, 3], by?: "10:00" } (0 = Pazar), or { …, each: 90, from: "2026-10-01" } days after the last time
// log: [{ job, on: '2026-12-31', at: '09:40', who: 'NK', value? }]
function sheet(jobs, log, day, hour) {
  const plus = (d, n) => new Date(Date.parse(`${d}T00:00Z`) + n * 864e5).toISOString().slice(0, 10), dow = (d) => new Date(`${d}T00:00Z`).getUTCDay(), was = (j, d) => log.find((l) => l.job === j.id && l.on === d);
  const open = [], done = [], missed = [];
  for (const j of jobs) {
    if (j.each) { const last = log.filter((l) => l.job === j.id && l.on <= day).map((l) => l.on).sort().at(-1), due = last ? plus(last, j.each) : j.from;
      if (last === day) done.push({ ...j, ...was(j, day) }); else if (due <= day) open.push({ ...j, late: Math.round((Date.parse(day) - Date.parse(due)) / 864e5) }); continue; } // stays until done
    for (let i = 1, d; i < 8; i++) if (j.days.includes(dow(d = plus(day, -i)))) { if (log.some((l) => l.job === j.id && l.on < d) && !was(j, d)) missed.push({ ...j, on: d }); break; } // said once, never piled up
    if (j.days.includes(dow(day))) was(j, day) ? done.push({ ...j, ...was(j, day) }) : open.push({ ...j, late: 0, now: !!j.by && hour >= j.by });
  }
  return { open: open.sort((a, b) => b.late - a.late || !!b.now - !!a.now || (a.by ?? '99').localeCompare(b.by ?? '99')), done, missed };
}
```

- One tap writes initials and hour. No "all".
- **What was missed stays missed:** "Dün dolap derecesi yazılmadı". A sheet filled in afterwards proves nothing.
- A job with a number asks for it: "Dolap 1: __ °C". Out of range, it says what to do: "Ürünleri öbür dolaba alın".
- In walking order: kapı, salon, mutfak, depo.
- No percentage, no streak. All done: "Bugünlük bu kadar, 21:40".
- The month prints as that sheet: days across, jobs down, initials in the boxes.

## 8t. Arranging a room (tables, stalls, beds, chairs)

```js
// All in cm: item { id, name, x, y, w, h }, room { w, h }. A neighbour's edge or middle pulls first, then the grid
function put(item, x, y, others, room, { near = 12, grid = 10, gap = 60 } = {}) { // gap: the passage the owner wants
  const pull = (v, at, size) => {
    const line = others.flatMap((o) => [0, 1, 2].map((k) => Math.round(o[at] + (o[size] - item[size]) * k / 2))).filter((l) => Math.abs(l - v) <= near).sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
    return Math.max(0, Math.min(line ?? Math.round(v / grid) * grid, room[size] - item[size]));
  };
  const me = { ...item, x: pull(x, 'x', 'w'), y: pull(y, 'y', 'h') };
  const [first] = others.map((o) => { const dx = Math.max(o.x - me.x - me.w, me.x - o.x - o.w), dy = Math.max(o.y - me.y - me.h, me.y - o.y - o.h);
    return { o, on: dx < 0 && dy < 0, cm: Math.round(Math.hypot(Math.max(dx, 0), Math.max(dy, 0))) }; }).filter((n) => n.on || n.cm < gap).sort((a, b) => b.on - a.on || a.cm - b.cm);
  return { ...me, problem: !first ? '' : first.on ? `${first.o.name} ile üst üste` : `${first.o.name} ile arası ${first.cm} cm` };
}
```

- **Store centimetres, draw percent:** the same plan fits phone and print. Never store pixels.
- Arrow keys move one grid step with `near: 0`; with the pull on, a table never leaves its neighbour's line.
- Each item is a `<button>` whose name says the problem. On a bare canvas a screen reader hears nothing.
- The side box belongs to the selected item: its name, its problem, its few settings. Nothing selected: the room's sum.
- A tight passage warns, it doesn't refuse. One drag is one undo (§12).
- Phone: an 8 m room makes an 80 cm table 34 px. Tap selects, four 44 px arrows under the plan move it.

## 8u. The one in the room: a visit noted in two taps (vet, clinic, service counter)

Gloves on, tablet at arm's length, the next one waits.

- **Left, what must be known before touching:** the warning in words ("ısırır", "penisiline alerjisi var"), the last note as it was written,
  the measure that matters as a line with today's empty place on it; the point lands while the number is typed.
- **Right, what was done:** 6 to 9 sentences the owner of the job uses, as buttons of at least 64 px. A tap writes the sentence, a second takes it out; own words below.
- **One button saves and calls:** "Kaydet, sıradaki: Minnoş". Two taps for the ordinary visit, and the name says who comes in.
- A number starts from the last one with − and +, and a jump is asked about ("3,6 idi, 36 mı?"). The screen shows what the doctor wrote and never suggests a diagnosis or a drug.

## 8v. One dress, two weddings (a piece that exists once, for a fixed day)

The fear is the same dress promised twice.

```js
// events: this piece's weddings. gap: the owner's rule, in days. fit: last fitting before a wedding; back: working days until it returns; clean: days
const at = (d) => Date.parse(`${d}T00:00Z`) / 864e5, on = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
function goes(events, day, today, { gap = 7, fit = 4, back = 2, clean = 3 } = {}) {
  const ready = (d) => { let n = at(d); for (let k = back; k > 0;) if ((++n + 4) % 7 % 6) k--; return n + clean; }, hits = (n) => events.filter((x) => Math.abs(at(x) - n) < gap); // (n + 4) % 7: 0 = Sunday
  const n = at(day), stands = hits(n).sort((a, b) => Math.abs(at(a) - n) - Math.abs(at(b) - n))[0], near = [];
  if (stands) for (const way of [-1, 1]) for (let k = 1; k < 60; k++) if (n + way * k > at(today) && !hits(n + way * k).length) { near.push(on(n + way * k)); break; }
  const all = [...events, day].sort(), tight = stands ? [] : all.slice(1).map((next, i) => [all[i], next]).filter((p) => p.includes(day) && ready(p[0]) > at(p[1]) - fit).map(([, next]) => ({ ready: on(ready(all[all.indexOf(next) - 1])), needed: on(at(next) - fit) }));
  return { ok: !stands, stands, near, tight }; // tight: allowed, but clean only after the next last fitting
}
```

- **Every piece where it hangs, in its own place on the rail.** Fits and free: seen from the front, with its code. Fits but promised: dashed, with the wedding that
  stands in the way. The rest from the side. Tap one: a tape with the wedding in the middle and its neighbours, or the two nearest days as buttons.
- **Check the owner's rule against her own steps.** Seven days sounded safe, but with return and cleaning the next fitting was over. Say it, don't forbid it.
- Saving asks `goes()` again, on the server. The tailor gets one rail a day, each piece on its last fitting.
- Not back: an empty hanger, the next wedding soonest on top. Not out for a year: all of them, "Satılığa ayır".

## 9. Finding things

- **State in the URL:** filters, sort, page, tab, open record, so refresh, Back
  and shared links work. Push history per filter, replace while typing. Keep
  personal data (names, phones) out.
- **Filters:** the 2–4 used daily visible, the rest behind "Filtre" with a
  count; active ones as removable chips. Default filters are
  chips too, never hidden.
- **Saved views:** ship 2–4 from real jobs ("Bugün çıkacaklar", "Hatalı").
- **Search** says what it covers ("Sipariş no, müşteri, barkod"), debounces
  200–300ms and drops stale responses. An exact id opens the record.
- **Command palette** (`⌘K` / `Ctrl K`) from ~10 destinations: recents, records,
  pages, actions, limited to the role; never the only path. Code: `assets/palette.js`
  (Turkish letters, words in any order, late answers dropped).

## 10. List → detail

| Pattern | When | Size |
| --- | --- | --- |
| Drawer | glance and act, keep the list position | 480–640px; full screen on phones |
| Split | working through many: inbox, review | list 320–400px; from 1100px |
| Page | many sections, long edits | full |

- **The detail fills its pane.** Cap the width of sentences (~65 characters), not of the pane: a test
  panel stopped at 680 px and left the last 240 of 1440 empty. The free side holds what the decision is
  checked against (the last three purchases, the price before, the customer's open jobs), beside the
  facts and not under them. Nothing to check against: give the width to the list. Under 1100px it
  goes below.
- Drawer and split details have their own URL and previous/next.
- On return, restore scroll and mark the row just left. In a queue, finishing
  an item opens the next and reports the last ("#4821 kargoya verildi. Geri al").
- One overlay level: if a drawer needs a modal (beyond a short
  confirm), it should be a page.

**The record's own page** (order, repair, ticket, patient). Three live ones measured, then a repair record drawn:
- **Under the title: state, since when, whose turn, the next step.** "4 gündür cevap yok · Müşteriyi ara". A side
  column that drops below the text on a phone took state and owner with it: 973 px down on an 812 px
  screen. Phone order: that line, the request, the facts, the history.
- **That line stays while scrolling,** one row of at most 64 px, with the record's name in it: without the
  name nobody knows whose button they press.
- **An unset field gets no row.** Nine empty ones took almost 700 px. Name them in one line, each a button that opens
  the field: "Boş: Garanti, Seri no". Only the one that blocks the next step keeps its row and says so
  ("Teslim günü: yok, söz verilemez").
- **A folded group shows its values:** "Kişiler (Sahibi: Selin, getiren: Ege)", so most never need opening.
- **History: what people wrote is a block, what a field did is one quiet line** ("fiyat ₺4.200 → ₺6.400").
  With the same frame and avatar for both, a run of edits pushes the one sentence that explains them off the
  screen. Merging and wording: `recipes.md` "Who changed it?".

## 10b. Handing over a shift

Hotel desk, clinic, factory, security: what one shift knows and the next one doesn't. It lives in a notebook, a chat group
and somebody's head; the screen has to be quicker than all three, for people who read it standing up.

```js
// notes: [{ id, text, by, at (ISO), kind: 'open' | 'watch' | 'done', seen: ['ege'], due?: ISO, closed?: { by, at } }]; last: when this person's own last shift ended
function handover(notes, me, last) {
  const t = (d) => Date.parse(d), open = notes.filter((n) => n.kind !== 'done' && !n.closed), age = (n) => t(n.at);
  const fresh = (n) => !n.seen?.includes(me) && n.by !== me; // new to this person, not new in the system
  return {
    todo: open.filter((n) => n.kind === 'open').sort((a, b) => (a.due ? t(a.due) : 9e15) - (b.due ? t(b.due) : 9e15) || age(a) - age(b)), // an hour to keep first, then the one that waits longest
    watch: open.filter((n) => n.kind === 'watch').sort((a, b) => age(b) - age(a)),
    settled: notes.filter((n) => (n.closed ? t(n.closed.at) : n.kind === 'done' ? t(n.at) : 0) > t(last)), // what was closed while they were away, so nobody does it twice
    unread: open.filter(fresh).map((n) => n.id) };
}
const shifts = (n, ends) => ends.filter((e) => Date.parse(e) > Date.parse(n.at)).length; // handed on this many times: from three it needs a name, not a note
function fixDays(text, at) { // "yarın" is wrong tomorrow: the day is written in when the note is saved
  const day = (n) => new Intl.DateTimeFormat('tr', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(Date.parse(at) + n * 864e5));
  return text.replace(/(?<!\p{L})(bugün|yarın|dün|bu akşam|bu sabah)(?!\p{L})/giu, (w) => { const k = w.toLocaleLowerCase('tr'); return `${w} (${day({ yarın: 1, dün: -1 }[k] ?? 0)})`; });
}
```

- **The title counts what is theirs now:** "2 iş sizde, 1 şeye dikkat". Three groups and no more: to do, to keep an eye on, and what was
  settled while they were away, so that nobody does it twice.
- First what has an hour to keep ("312, 18:00"), then what waits longest.
- **"Yarın" goes stale overnight.** A note travels through shifts: `fixDays` writes the date in when it is saved.
- "5 vardiyadır bekliyor" from the third handover on. A note that is only passed along belongs to nobody: ask for a name and a day.
- Writing takes ten seconds, during the shift and not at its end: one line, one tap for which group, a photo if it helps. No title, no category.
- "Okudum, devraldım" is one button for the whole list, with name and time for both sides. Unread ones are marked until then.
- What concerns a guest's or patient's health is seen only by those who need it, and leaves the list when they do.
- On paper it fits one sheet: the day the network is down is the day it is needed.

## 11. Settings and long forms

| Save model | For | Shows |
| --- | --- | --- |
| Immediate | easily reversed switches | "Kaydedildi" beside it; reverts with a reason |
| Explicit | text, dependent fields, money | save bar |
| Draft autosave | long content | "Taslak · 14:02", separate "Yayınla" |

- One model per group. The save bar appears on the first change, names what
  changed ("3 değişiklik: Adres, KDV ve 1 alan daha": on a long form it is off
  screen) and clears when values return to the original. Discard can itself be
  undone. What is typed while a save is on its way stays unsaved.
  `assets/save-bar.js` does this for a plain form, and asks before leaving; a
  router that swaps pages without a load (`wire:navigate`, React) never fires
  that question, so ask in its own navigation event.
  Never lose input to an error or expired session (code: `recipes.md` "When a save doesn't go through"). Save stays clickable and leads to the first invalid field.
- Over ~12 fields: named sections with an index, saved separately.
- State the effect: "Stok 5'in altına düşünce e-posta gider."
- **Danger zone:** last, apart. Real counts of what goes ("3 mağaza, 1.204
  sipariş silinir") and what stays. Typed confirmation only for the
  irreversible; the button repeats the verb ("Mağazayı sil").
- Limits before they block: "3 bağlantıdan 1'i kullanımda", next to "Ekle".

## 12. Live data, optimistic updates, undo, two tabs

- **Freshness follows the decision:** ~30s polling suits most operations, only
  for parts that move. Pause in a hidden tab, refresh on return.
- **Show age** ("14:02'de güncellendi"). After 2–3 missed updates say it is
  stale and keep the last values.
- **No data is not "fine" and not an alarm:** its own look, the last value with its
  time, left out of the healthy count.
- **Never move a row under the pointer.** Cells update in place with one ≤ 1s
  tint; new rows wait behind "12 yeni sipariş". Put `aria-live` on
  that summary, not on cells.
- **Optimistic** only when refusal is rare and reversal easy (tag, assign,
  reorder). Payments, stock and customer messages wait, pending on the row. On
  failure put the value back *and* say why.
- **Undo beats a confirm** when reversible. Panel toasts stay ≥ 10s, pause on
  hover and focus, and cover the whole bulk action; keep a second way back
  (Arşiv). On a phone they stand at the top: below, one hid the next stop's buttons for 12 s in a test.
- **Undo one action, not the state.** Putting back a copy of everything also erases what was done
  since. Keep the touched records before and after; undo only if they still look like "after" ("Bu
  kayıt sonradan değişti.") and the old place is free ("Geri alınamadı: 12:10 artık dolu (Gece).").
  Code: `assets/undo-log.js`; keep the history outside the record it puts back. `undoKey()` answers Ctrl Z and ⌘ Z, which people
  press without looking for a button. **The toast keeps a place of its own**, on a tablet too, never over the main button: in a test
  the "Geri al" came up on top of "Kaydet, sıradaki", and the next tap threw away the last patient's note. **Then show what came back:** scroll to the row (`block: 'nearest'`), mark it for a moment, and take away the old toast: its "Geri al" is spent. Undone out of sight looks like nothing happened, and they press again.
- **Money is never un-written.** Undoing a payment adds a cancellation: the line stays, struck
  through, with its time ("11:20 iptal"), and the debt opens again. The card terminal's refund is a
  separate job; say so.
- "Bunu kim değiştirdi?" is answered on the record: `recipes.md` "Who changed it?".
- On an edit conflict show both values and who saved; never let the last save
  win silently.
- **The same person in two tabs** is the everyday conflict: the price changes in one, the order is written from the old
  one in the other. Tell the other tabs; what is being typed is never replaced. The server's version check stays, for other people:

```js
const sameRecord = ({ key, dirty, refresh, say, out }) => { // key: 'urun/7' on a record, 'urun/' on its list
  const tabs = new BroadcastChannel('panel'); let behind = false; // same browser, same address; the sender doesn't hear itself
  const catchUp = () => { if (behind && !document.hidden) { behind = false; refresh(); } };
  tabs.onmessage = ({ data }) => {
    if (data.out) return out(); // location.replace('/giris'): a shared computer keeps no open customer list
    if (data.key !== key && !(key.endsWith('/') && data.key.startsWith(key))) return;
    if (dirty()) return say(`Bu kaydı öbür sekmede değiştirdiniz (${data.at}). Yazdıklarınız burada duruyor.`);
    behind = true; catchUp();
  };
  document.addEventListener('visibilitychange', catchUp);
  return { saved: () => tabs.postMessage({ key, at: new Date().toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }) }), leave: () => tabs.postMessage({ out: true }) };
};
```

  Call `saved()` after the server's yes. Changing the branch or firm in one tab must not move the other: each form carries its own (§13).
- Work over ~10s runs in the background with real progress.

## 12b. Notifications

Sort every event by what it asks, before drawing a bell:

| The event | Where it shows |
| --- | --- |
| Someone must act now, and waiting costs money or safety | a bar on every screen until handled, plus phone or SMS for whoever is on duty |
| Someone must act today | the overview and the queue it belongs to, with a count in the nav |
| Good to know | the list behind the bell |
| The user's own action worked | a toast, never the list |
| Routine and expected ("Yedek alındı") | the log only; its *absence* is the event |

- **The count is work, not news:** it falls when the job is done, not when the list is opened. An
  item another colleague handled leaves everyone's list, or says who took it.
- One line says who, what and which record, and the click opens that record at the right place:
  "Ece, 4821'in adresini değiştirdi". Never "Yeni bir güncelleme var".
- **Merge repeats:** "Stok 38 üründe eşitlenemedi, 14:02'den beri", not 38 lines; it closes itself
  when the cause is gone ("14:20'de düzeldi").
- Settings per event and channel, in the words above, with sane defaults by role. The first row
  can't be switched off, only handed to someone.
- Ask for browser permission after the user turns something on, never on load.
- Check: replay one real busy day. Over ~10 interruptions for one person means the sorting is wrong.

## 12c. One message to many customers

The most expensive button in a panel: four hundred people read what was typed in a hurry, and it can't be taken back.

```js
const GSM = new Set('@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'), TWO = new Set('^{}\\[~]|€');
function sms(text, turkish = false) { // what the network counts: one ş, ğ, ı, İ or ç turns the whole message into the short kind; turkish: the provider sends with the Turkish table (ask, then try it on two phones)
  const odd = [...new Set([...text].filter((c) => !GSM.has(c) && !TWO.has(c)))], mild = turkish && odd.every((c) => 'şŞğĞıİç'.includes(c)), wide = odd.length > 0 && !mild, size = wide ? text.length : [...text].reduce((t, c) => t + (TWO.has(c) || (mild && 'şŞğĞıİç'.includes(c)) ? 2 : 1), 0);
  const [one, many] = wide ? [70, 67] : mild && odd.length ? [155, 149] : [160, 153], parts = size <= one ? (size ? 1 : 0) : Math.ceil(size / many);
  return { size, parts, left: parts < 2 ? one - size : parts * many - size, odd };
}
// people: [{ id, name, phone, said: 'yes' | 'no' | undefined, last?: date of the last message }]; ad: is it an offer, or does it concern something they ordered
function whoGets(people, { ad = true, now = new Date(), rest = 7 } = {}) {
  const digits = (p) => p.phone.replace(/\D/g, '').slice(-10), never = new Set(people.filter((p) => p.said === 'no').map(digits)); // a no on one card counts for the number, whatever another card says
  const seen = new Set(), out = { to: [], no: [], unasked: [], recent: [], double: [] };
  for (const p of people) { const tel = digits(p);
    if (seen.has(tel)) out.double.push(p); else if (never.has(tel) && ad) out.no.push(p); else if (p.said !== 'yes' && ad) out.unasked.push(p); else if (ad && p.last && now - new Date(p.last) < rest * 864e5) out.recent.push(p); else out.to.push(p); seen.add(tel); }
  return out;
}
```

- **The title says what will happen:** "412 kişiye, kişi başı 3 SMS", with the cost beside it. The button repeats the number: "412 kişiye gönder", never "Gönder".
- **Who doesn't get it stands on the page,** in rows that open: said no, never asked, had one this week, the same number twice.
  Leaving people out in silence looks like a fault; sending to them in silence is one.
- Letters cost money: one "ş" cuts a message at 70 instead of 160. Show it, don't strip the letters by yourself: "ayın" and "ayin", "sık"
  and "sik" are different words. A shorter text is the better answer.
- The message as it arrives, with the real name of one customer in it, and the sender's name in its real spelling.
- "Önce bana gönder" stands first and is a full test: same path, same sender, on a phone.
- It leaves in ten minutes or at a chosen hour, and can be stopped until then. Not at night, not on Sunday morning.
- An offer and a notice about an order are two kinds (`ad`): "Siparişiniz hazır" goes to those who wanted no offers too, so nobody may put an offer into it.
- After: how many arrived, how many asked for no more, how many numbers are dead, each opening its list. Not opened / clicked in bright colours.
- In Turkey offers need consent on record in İYS and a way to refuse in every message: `recipes.md` "A letter now and then".

## 13. Roles and tenant scope

| Case | Show |
| --- | --- |
| Module this role never uses | nothing in nav; the direct URL explains |
| Action not allowed on a visible record, or not now | disabled with the reason ("Kuyrukta · 2 dk") |
| Plan limit reached | the count and the upgrade path |
| Another tenant's record | 404, as if missing: a 403 confirms it exists |

- The server enforces; the UI only explains. Use `aria-disabled` and block the
  action when the reason must be reachable: `disabled` can't take focus.
- With several tenants, name the current one in the frame, the URL (two tabs,
  two tenants) and destructive confirmations. Switching clears cached rows and
  selection.
- View each screen once as the least privileged role: no gaps or empty menus.

## 13b. The screen where permissions are given

Sixty checkboxes named after routes ("orders.update") get ticked until it works, and then everyone can do
everything. The owner asks one thing: "Ayşe neyi görür, neyi değiştirebilir?"

- **Start from the person, in a sentence,** not from a matrix: "Siparişleri düzenler, fiyatları görür. Kasayı ve
  personeli görmez." It is made from the settings, so it can't drift from them. In the list of people only what
  they can do (`sentence(can, areas, true)`): with "görmez" in every row all rows look alike. The whole one stands over the switches.
- One line per area of the business (5-9), three steps each as radios: Görmez, Görür, Düzenler. What is dangerous
  stands apart with its own switch: para iadesi, silme, dışa aktarma, yetki verme.
- Roles are starting points with the shop's names (Kasa, Depo, Muhasebe). A person who differs from theirs shows it:
  "Depo, 1 fark: fiyatları da görür".
- **"Ayşe gibi gör"** opens the panel as they see it, read-only, with a bar that says so.
- Beside "Kaydet", while they click, what changes (`difference`): "Artık fiyatları düzenleyebilecek, kasayı göremeyecek."
  Otherwise the owner compares two sentences from memory. It works at the next request, not after they sign in again.
- An invitation is a row in the same list: who, which role, "3 gün önce gönderildi", Yeniden gönder, Geri al.
- Someone leaves: "Erişimi kapat", not delete. Their name stays on the records, their open work gets a new owner on the same screen.
- Last seen beside each name; whoever hasn't come for 90 days is worth a question.

```js
const STEPS = ['görmez', 'görür', 'düzenler'];
const joined = (names) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ve ${names.at(-1)}`;
function sentence(can, areas, short = false) { // can: { orders: 2, prices: 1 }; areas: { orders: 'siparişleri', … }; anything not set is 0
  const parts = [2, 1, 0].map((step) => [step, Object.keys(areas).filter((a) => (can[a] ?? 0) === step).map((a) => areas[a])]).filter(([, names]) => names.length);
  if (parts.length === 1) return parts[0][0] ? `Her şeyi ${STEPS[parts[0][0]]}.` : 'Hiçbir şey görmez.'; // "her şeyi görmez" would mean: sees some
  return parts.filter(([step]) => step || !short).map(([step, names]) => { const s = `${joined(names)} ${STEPS[step]}.`; return s[0].toLocaleUpperCase('tr') + s.slice(1); }).join(' ');
}
function difference(was, now, areas) { // '' when nothing changed: then there is nothing to save either
  const to = {}; for (const a of Object.keys(areas)) { const x = was[a] ?? 0, y = now[a] ?? 0; if (x !== y) (to[y === 2 ? 'düzenleyebilecek' : !y ? 'göremeyecek' : x ? 'yalnızca görebilecek' : 'görebilecek'] ??= []).push(areas[a]); }
  const said = Object.entries(to).map(([verb, names]) => `${joined(names)} ${verb}`);
  return said.length ? `Artık ${said.join(', ')}.` : '';
}
function refuse(people, me, id, next) { // next: { owner?, off?, can? }. The reason, or null. The server asks the same
  const who = people.find((p) => p.id === id), mine = people.find((p) => p.id === me), owners = people.filter((p) => p.owner && !p.off);
  if (who.owner && !who.off && owners.length === 1 && (next.owner === false || next.off)) return 'Tek yönetici bu kişi. Önce başka birini yönetici yapın.';
  if (id === me && next.off) return 'Kendi erişiminizi kapatamazsınız.';
  if (!mine.owner && who.owner) return 'Yöneticinin yetkisini yalnızca bir yönetici değiştirir.';
  if (!mine.owner && (next.owner || Object.entries(next.can ?? {}).some(([a, s]) => s > (mine.can?.[a] ?? 0)))) return 'Sizde olmayan bir yetkiyi veremezsiniz.';
  return null;
}
```

## 14. Dark mode has its own ladder

Don't invert the light theme. Build steps from `direction-finding.md` §2b: page
< region < row hover < selected < popover, each distinguishable.

- Selected differs from hover by more than lightness (accent edge, check).
- Sticky cells are opaque; popovers get a hairline, since shadows vanish
  (`component-craft.md`, "lit dark surfaces").
- Status and chart colours get their own dark values, checked on *each* step.
- Set `color-scheme`; apply the theme before first paint.
- Judge it on the densest table with hovered, selected and failed rows.

## 15. States of the whole panel

Basics are in `craft-baseline.md` §5. At panel level:

- **Empty has four texts:** never had data (what will appear + one action; the whole panel new: §15a),
  filter found nothing ("Temizle"), queue finished ("Bugünlük tamam"), no
  permission.
- **First load:** skeleton after ~200ms. **Refetch:** keep the old rows, dimmed.
- **Partial failure:** each region fails and retries alone; totals say what is
  missing ("Trendyol hariç").
- Design with 0, 1, 7 and 10.000 rows, a 60-character name, a nine-digit amount.

## 15a. The first day

A new customer opens the panel and meets ten screens of zeros, or a tour with eleven bubbles. Both answer
nothing. The first screen leads to the first real piece of work, and is gone once that exists.

```js
// steps: [{ id, name, minutes, done: (shop) => boolean, needs?: [ids], later?: 'what works without it' }]: done is read from the data, never ticked by hand
function setup(steps, shop) {
  const ok = new Set(steps.filter((s) => s.done(shop)).map((s) => s.id)), must = steps.filter((s) => !s.later), open = must.filter((s) => !ok.has(s.id));
  const next = open.find((s) => (s.needs ?? []).every((n) => ok.has(n))) ?? null;
  return { next, ready: !open.length, left: open.length, minutes: open.reduce((t, s) => t + s.minutes, 0),
    list: steps.map((s) => ({ id: s.id, name: s.name, state: ok.has(s.id) ? 'done' : s === next ? 'next' : s.later ? 'later' : (s.needs ?? []).some((n) => !ok.has(n)) ? 'waits' : 'open' })) };
}
```

- **The title is the goal and the time:** "İlk iş emrine 8 dakika". Not "Hoş geldiniz", no percentage ring. Time it
  once with somebody new; until then leave the minutes out.
- **Shorten the way before drawing it.** Is a list of customers really needed first, or can the first job's form take a new
  customer's name? A step that can happen inside the next one is no step.
- One step open with its own button, the others as a short list. What can wait says what works without it
  ("e-Fatura: sonra da olur, fişi elle kesersiniz").
- A step is done because the data is there, also when it was done elsewhere or by a colleague. Nobody ticks it.
- **One example record,** marked as one, not counted in any total, gone with the first real one. It shows what the screen
  will look like better than a drawing of an empty box.
- The menu stays whole and open: some people start by looking round. No overlay, no forced order.
- Stuck for a day on one step: somebody on your side sees where, and calls. That is worth more than a reminder mail.
- After that "Bugün" is an ordinary screen; what is left moves to one quiet line, and to settings.

## 15b. Print

Daily lists, slips and invoices end up on paper. An app shell (`100vh`, inner
scroll) prints one screen: in a test, 14 of 60 rows, in pale grey from the dark
theme, with the save bar on top. Give such a screen a print style; a slip or
invoice can be its own route.

```css
@media print {
  @page { size: A4; margin: 14mm 12mm 16mm;
    @bottom-right { content: counter(page) " / " counter(pages); } }  /* Chrome 131+; others skip it */
  :root { color-scheme: light; --bg: #fff; --surface: #fff; --ink: #111; --muted: #444; --line: #bbb; }
  .shell, main { display: block; height: auto; overflow: visible; }   /* every scrolling parent */
  nav, .save-bar, .row-actions, button { display: none; }             /* fixed bars repeat on every sheet */
  .armed .reveal { opacity: 1; transform: none; }                     /* totals nobody scrolled to */
  tr, .total { break-inside: avoid; }
  .badge { background: none; color: inherit; border: 1px solid; }     /* backgrounds are dropped */
  .bar, .dot, .cell { -webkit-print-color-adjust: exact; print-color-adjust: exact; }  /* the colour is the data */
}
```

- If the dark theme sets its tokens on `.dark`, repeat that selector here.
- By default the browser drops every CSS background: a bar chart of `div`s prints as names beside blank
  space, a status dot as nothing. SVG fills, borders, `<progress>` and `<meter>` do print. Put `exact` only on marks that carry data, never
  on `body` (ink, and a dark sheet). Many office printers are black and white, so each mark also has
  its number or word beside it.
- Column names in a real `<thead>` repeat on each sheet. Paged or virtual lists
  print only the loaded rows: load all first, or offer a PDF.
- Print the list's name, filter and time: paper can't be refreshed.
- `probe.mjs` `print` lists what gets cut or vanishes; then look at the print preview.

## 15c. A screen on the wall (kitchen, workshop, waiting room)

Read from metres away, by people with full hands, with nobody touching it. Not the panel enlarged.

**The distance sets the type.** Capitals need about 22 minutes of arc: 6,4 mm for every metre. Then 1rem
is the smallest text allowed, and the room follows: a 43" screen at 5 m holds eight lines. With a header,
one large row and "ve 6 sipariş daha", that is five jobs, not twelve. More needs a bigger screen.

```js
// /duvar?metre=5&inc=43 — farthest reader, and the diagonal of a 16:9 screen
const q = new URLSearchParams(location.search), mm = (+q.get('inc') || 43) * 25.4 * .8716 / innerWidth; // one CSS px in mm
document.documentElement.style.fontSize = `${((+q.get('metre') || 5) * 6.4 / mm / .7).toFixed(1)}px`;  // capitals are ~.7 of the size
let last = Date.now(); const fresh = () => { last = Date.now(); }; // call after every good answer
setInterval(() => { const old = Date.now() - last > 120e3; document.body.toggleAttribute('data-old', old);
  if (old) document.getElementById('durum').textContent = `Bağlantı yok. ${new Date(last).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })} hali`; }, 5000);
```

- **One question per screen:** "Sırada ne var?" The next one first and larger. What
  doesn't fit is a number ("ve 6 sipariş daha"), never a scroll, a carousel or a second page.
- A row is what, for whom, by when. The time left counts, and lateness changes the row's shape as well as
  its colour (a filled bar, "3 dk geç"): one man in twelve doesn't see red against green.
- **A frozen screen lies.** Show the clock, and after two minutes without news say so across the
  screen. Come back by itself after a power cut.
- **It must not fall asleep or die at night.** The first lines below hold the screen awake, the rest load the
  new version at 04:00. Chrome takes the lock on load; Safari refuses until the page is touched, and again after
  every reload, so on an iPad the device's own setting (sleep: never) is the real answer and this the spare. Do
  both anywhere: a low battery can refuse it too. Needs https. The same lock suits a recipe or a count sheet
  read with full hands, never an ordinary page.

```js
let lock; const awake = async () => { if (!document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen').catch(() => {}); };
for (const e of ['visibilitychange', 'click']) document.addEventListener(e, awake); awake(); // the browser drops the lock whenever the tab is hidden
const night = new Date(); night.setHours(28, 0, 0, 0); // 04:00 tomorrow
setTimeout(async function again() { // reload only once the server answers: offline, reload() ends on the browser's own error page
  try { if ((await fetch(location.href, { cache: 'no-store', redirect: 'error' })).ok) return location.reload(); } catch {}
  setTimeout(again, 60e3); }, night - Date.now());
```

- Waiting rooms: number or first name with an initial, never the reason for the visit or a full name.
- New work makes one short sound, chosen with the people who hear it all day, and again every 25 s until somebody takes it: `assets/sound.js` (`bell`).
  **A screen that reloaded by itself is mute until it is touched.** It says so across its whole width ("Ses kapalı, dokunun"), or orders pile up in silence.
- Dark ground in a dim room, light by a window. Move the layout by a few pixels every hour on OLED.
- Check on the spot: stand at the farthest place and read the last row aloud.

## 15d. Shelf labels from the panel

Prices changed on forty rows, and now forty labels. The sheet in the printer already has nine missing.

```js
// Label paper as sold: { cols, rows, w, h (mm), left, top (mm, printed on the pack), gapX, gapY }; skip: labels already used on the first sheet
function sheets(labels, paper, skip = 0) {
  const per = paper.cols * paper.rows, cells = [...Array(skip % per).fill(null), ...labels], out = [];
  for (let i = 0; i < cells.length; i += per) out.push(cells.slice(i, i + per).map((l, k) => l && { ...l, x: paper.left + (k % paper.cols) * (paper.w + (paper.gapX ?? 0)), y: paper.top + Math.floor(k / paper.cols) * (paper.h + (paper.gapY ?? 0)) }).filter(Boolean));
  return out;
}
const PER = { kg: ['kg', 1], g: ['kg', 1000], l: ['L', 1], ml: ['L', 1000], adet: ['adet', 1], m: ['m', 1], cm: ['m', 100] };
function unitPrice(price, amount, unit) { const [name, div] = PER[unit], per = Math.round(price * div / amount); return { per, name, text: `${(per / 100).toLocaleString('tr', { minimumFractionDigits: 2 })} ₺/${name}` }; } // price in kuruş; 750 ml for ₺89,90 → 119,87 ₺/L
```
```css
@media print { @page { size: A4; margin: 0; } body { margin: 0; } } /* the browser's own margin would shift every label */
.sheet { position: relative; width: 210mm; height: 297mm; break-after: page; } .sheet:last-child { break-after: auto; } /* one empty sheet less */
.label { position: absolute; box-sizing: border-box; overflow: clip; padding: 3mm; display: grid; align-content: space-between; color: #000; }
```

- "38 etiket, 2 sayfa. İlk sayfada 9 etiket kullanılmış" with the sheet drawn small: tap the place to start from. Left by itself it starts at the last one used.
- Only what changed is ticked beforehand (from "Bulk price change"), and a label printed but not yet put up is a state of its own:
  the till already asks the new price.
- **The first sheet goes on plain paper** against the light. "Kaydır: 1 mm sağa" is kept for this printer. Scale 100 %, never "sığdır"; say it beside the button.
- The price is read from two metres: 9 mm figures or more, the kuruş smaller beside it. The name in two lines, then cut, never smaller.
- In Turkey (Fiyat Etiketi Yönetmeliği, read in December 2026, partly from summaries; the shop checks): price with all taxes, unit price, where it was
  made, what tells it apart, the day the price took effect, the "yerli üretim" mark. On a sale the earlier price stands beside it ("What customers say, and a price that was higher").

## 16. Keyboard

- Esc closes an overlay and returns focus to its trigger. After a row is
  removed, focus goes to the next row, not the top.
- Native `<table>` for reading; `role="grid"` only for real spreadsheet editing.
- All-day tools: `J`/`K` move, Enter opens, `X` selects, `?` lists shortcuts.
  Single-letter keys do nothing while typing and can be turned off (WCAG 2.1.4).
- `/` is Shift+7 on a Turkish Q keyboard: match `event.key`, not the key
  position, and offer `Ctrl K` too.
- Check: finish the main job once without a mouse.

## Level check (score before showing)

Score 0–2 each on the real screen with realistic data:

| # | Question | 0 | 2 |
| --- | --- | --- | --- |
| 1 | Job | greeting + tiles + chart | shape from the decision; next action on the first screen |
| 2 | Hierarchy | equal cards | one region wins the blur test, ≤ 3 frames |
| 3 | Signature | recoloured library | one data-carrying element, passes the swap test |
| 4 | Truth | decorative status, 0 for errors | age and comparison shown; figures open their rows |
| 5 | Tables | library default | columns, sort, selection, phone view chosen for the job |
| 6 | Flow | position lost on Back | URL state, return to the row, undo |
| 7 | Bad day | happy path only | partial, stale, conflict, limit, least role designed |
| 8 | Endurance | mouse only, light only | keyboard path, dark ladder, right density |

A row the task can't reach (no routes, no backend in a static page) is "yok": score the rest and
say so; don't invent features for points. Under three quarters: improve the lowest rows first. A 0 on row 4 blocks shipping.
Report one line ("Panel seviyesi: 13/16, en zayıf: çakışma durumu yok").
