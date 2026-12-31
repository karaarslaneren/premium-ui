# Panel shapes: how to draw them

`panel-patterns.md` §1 picks the overview's shape from the operator's decision. This file says
how the main region is drawn. A schedule has its own recipe there (§8b), explore screens §7.

## 1. Identity = the trade's own record

A panel gets a face when its **main region is drawn as the record the trade already keeps**: two
facing books, a tooth chart on every job, the mooring plan of the cages, a ward board, a rail
diagram. Because the identity is data, it survives greyscale, dark mode and daily use. The
frame, the typeface and the accent stay quiet; never decorate the shell instead. One small carrier may
repeat on every screen: the trade's own **number plate** (a unit as "60 | 14", power and
number; a berth, a tooth, a wagon), always drawn the same, so it is found by shape. Without
it, quiet frame + ink buttons + white ground can end up correct and faceless: then the ground takes
the trade's material (`craft-baseline.md` §1, the second ladder).

**Silent test:** screenshot in greyscale with all text hidden. The *shape* must still be readable
(what is compared, what is late, what is wrong), and at best the trade.

**Colour budget** at 1440: under ~0,5 % of pixels on a normal day, ~2 % on a bad one, spent in
one place (the difference, the fault, the exception). Measured on three panels: 0,05 %, 0,09 %,
1,4 %. The primary button can be ink. A colour from the real world (a tooth shade, a fabric) is
data: show it with its name beside it.

## 2. Ledger that reconciles

"Where did it go, do we agree?" Two sources that should match.

- **Two books face each other,** columns mirrored, so the figures being compared touch the
  middle: `date · no · text · qty · rate · value ‖ difference ‖ value · rate · qty · text · no`.
  Centre column ~96 px between double rules.
- Rows 32 px. Matching rows are muted with an *empty* centre; open rows have full ink and only
  the difference is coloured. A missing entry is a hatched gap that says "Onlarda yok".
- **The header is an equation, not tiles:** ours − theirs = difference (40 px). Beside it, which
  lines make it up and what stays unexplained: "Farkın tamamı 3 satırdan geliyor: 12,44 + 1,93 +
  0,11. Açıklanmayan 0,00."
- **Cut-off:** entries after the other side's statement ends are "henüz bildirilmedi", not
  differences, and stay out of the total.
- Actions on the open line: accept theirs, ask, split. Closing stays quiet while lines are open.
- Phone: one block per open line (Biz / Onlar / Fark); matching runs fold to "8 satır tutuyor".
- Check: the open lines add up to the headline. Round per line and add integers.

## 3. Pipeline with age in stage

"What is stuck?" Kanban columns count cards and hide waiting.

- Stages are columns; **height is age ÷ that stage's normal time**. One 2 px limit line crosses
  every column at the same height (~60 %), darker ground below it. Stages of 4 and 16 hours are
  fair to each other; "red after 5 days" isn't.
- Card 40 px on a 43 px pitch: number, customer, exact age, due date, and the object's own mark
  (which teeth, which panel, which plot). On time: a 3 px edge, no box. Late: solid ink.
- Cards that collide push apart, **never across the line**.
- A broken stage hatches its whole column and names the fault in its header.
- Header: "4 iş süresini aştı. Yarın 7 iş gidecek, 3 tanesi geride."
- Phone: grouped 56 px rows with an age bar; the limit tick sits at the same x in every row.
- Check: every card below the line is over its limit and none above it is. Works to ~10 cards a
  column; more need a fold for the on-time ones.

## 4. Monitor where only the exception is loud

"Is everything all right?" Design **two layouts**, the calm day and the bad one.

- **Calm:** one sentence ("14 kafes bandında. Sınıra en yakın: Kafes 10, 5,9 mg/L") and the real
  plan of the place at full width. Coloured pixels ≈ 0.
- **Bad:** the exception takes ~65 % of the width, in this order: what, value and direction
  ("Kafes 9'da oksijen 4,1 mg/L, düşüyor") → since when and what is at stake → the action → the
  trend against its limit, neighbours in grey. The plan shrinks to the side.
- **Two alarm steps:** new = filled shape and a 12 px edge; seen = outline and a 4 px edge. It
  clears when the value recovers, never on a click.
- **No data is its own state,** not a mild alarm: dashed outline, no fill, "veri yok", the last
  value with its time, out of the healthy count ("14 kafesten 10'u okunuyor"), and a way to find
  out ("Botla ölçüm iste"). Check: switch one source off; the healthy count must fall.
- Every "40 dakikadır" is computed from the same points the chart draws, or the two disagree.

## 4b. Switchboard

Rooms, greenhouses, pumps, signs.

- **Places are rows, kinds of device are columns.** "Which lights are on" is one look
  down a column; in a measured panel of tiles it was 33 tiles to read.
- The headline is what is on and shouldn't be ("Çam ve Defne boşaldı, cihazı açık kaldı"); those rows come first.
- The whole cell is the button, ≥ 52 px, and says its state in a word.
- **Draw what the device last reported, never what was asked,** with its time. Send the target state, not "toggle",
  which undoes itself if delivered twice. Anything that can hurt or flood asks first.

```js
// <button><span class="sr">Çam, Klima</span> <b></b><small></small></button>   returns seen(on, at)
function device(btn, { send, say, wait = 8000 }) {
  let on = null, at = '', want = null, late;
  const word = (v) => (v ? 'Açık' : 'Kapalı');
  const draw = (state, text, note) => { btn.dataset.state = state; btn.querySelector('b').textContent = text; btn.querySelector('small').textContent = note; };
  const silent = () => { want = null; draw('silent', 'Yanıt yok', on === null ? 'hiç haber gelmedi' : `${at}: ${word(on)}`); };
  silent();
  btn.onclick = () => { if (want !== null) return; // not `disabled`: focus would be lost
    want = !on; draw('waiting', want ? 'Açılıyor…' : 'Kapanıyor…', 'yanıt bekleniyor');
    late = setTimeout(() => { silent(); say('yanıt yok'); }, wait); send(want); };
  return (v, time) => { const mine = v === want; on = v; at = time;
    if (want !== null && !mine) return; // an older report: keep waiting
    clearTimeout(late); want = null; draw(v ? 'on' : 'off', word(v), time); if (mine) say(word(v)); };
}
```

`say` writes to one `role="status"`. Check: cut a device off, press it: "Yanıt yok".

## 5. Keyboard on a drawn view

One Tab stop for the whole board; arrows follow the drawing **as it is on screen**, so they
change when it rotates on a phone. After an action, focus goes to the next *unhandled* item. Print
the four keys that matter in the header or footer ("J K açık satırlar").

Numbers here come from three working fixtures (metal trade, dental lab, fish farm), not from real
operators: treat them as a start.
