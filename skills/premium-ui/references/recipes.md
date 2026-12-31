# Recipes: page pieces that are easy to get wrong

Native-first code for pieces most sites need, each tested with a keyboard, on a
phone width and without extra libraries. Take the behaviour. **The Turkish sentences are examples, not copy:** one of them stood word for word on
four of six sites; write the shop's own, with its names and hours. The look comes from the direction's tokens (`--surface`, `--control`, `--line`, `--muted`, `--accent`,
`--ring`, `--ease`).

The code is tested; the advice around it is judgement from building such pages, except where a source or a count is named.

Two recipes on one page: one `<script type="module">` each, or their names clash and the second one dies.
The file is long, read only the section you need: `python3 scripts/guide.py recipes` lists them,
`guide.py find iptal` finds one by a word of the brief, `guide.py recipes "Sign in"` prints it.

More tested code lives beside its topic: select, form validation, row menu and
dialog in `component-craft.md`; full-screen phone menu and sticky buy bar in
`mobile.md`; draggable sheet, popover motion and line reveal in
`motion-catalog.md`; sticky table in `panel-patterns.md` §8.

## One list, three directions: dressing a recipe

The recipes are drawn plain on purpose: hairlines, 6 px corners, one dark button at the bottom. That is a starting state. A hand of one's own that shows from site to site is no fault;
a page that could be anybody's is. Behaviour, order and wording stay; the clothes come from the direction. The same four rows as a sign, a till roll and a drawer:

```css
/* one list, <ul class="satir"><li><h3>Kesim</h3><b>₺900</b><p>45 dakika</p></li> …, three directions */
.satir { list-style: none; margin: 0; padding: 0; } .satir li { display: grid; grid-template-columns: 1fr auto; align-items: baseline; } .satir h3, .satir p { margin: 0; font-weight: inherit; } .satir b { font-variant-numeric: tabular-nums; }

/* a sign painter's board: size does the separating, no line anywhere */
.tabela li { padding: .32em 0; font-size: clamp(1.75rem, 8vw, 3rem); line-height: 1; } .tabela h3, .tabela b { font-size: inherit; font-weight: 800; text-transform: uppercase; } .tabela p { grid-column: 1 / -1; font-size: 1rem; line-height: 1.4; }

/* a till roll: narrow, one weight, the figures carry it */
.fis { width: min(100%, 19rem); margin-inline: auto; } .fis li { grid-template-columns: 1fr auto; padding: 2px 0; font: 400 1rem/1.5 var(--mono); } .fis h3, .fis b { font: inherit; } .fis p { order: -1; grid-column: 1 / -1; font: inherit; color: var(--muted); } .fis li + li { margin-top: 1.5rem; }

/* a drawer of cards: the price is the picture, the name its caption */
.cekmece { display: grid; grid-template-columns: repeat(2, 1fr); gap: 3px; } .cekmece li { grid-template-columns: 1fr; align-content: space-between; min-height: 8.5rem; padding: 12px; background: var(--tint); } .cekmece b { order: -1; font-size: 2rem; font-weight: 500; line-height: 1; } .cekmece h3 { font-size: 1rem; align-self: end; margin-top: auto; }
```

Decide these five for the whole site, in the words of the direction, before the second recipe goes in:

| | Plain (the recipe) | Ask the thing the direction comes from |
| --- | --- | --- |
| What separates two rows | a hairline | size, air, a change of ground, a number, a cut edge, nothing |
| What is largest | the name | the price, the hour, the count, the letter it begins with |
| Shape of what can be pressed | a filled box, 6 px | a tab, a stamp, a word with an arrow, a whole row, a corner cut off |
| Where it starts | the left margin | the middle of the page, the right edge, hung from the top, indented under its heading |
| Chosen | filled dark | circled, pushed in, moved out of the row, underlined by hand, the others gone pale |

- Keep what the recipe is there for: 44 px, visible focus, the state in words, contrast. Everything else is free.
- One test: cover the logo. Is there one thing on the page that only this business could have, and that somebody would describe to a friend? If not, one of the five above is still plain; `drawing.md` §3k makes such a thing from the shop's own hours or prices.

## Booking: a day, then a time

Two radio groups, not a calendar with everything greyed out. Arrow keys, form
submit and "Saat, 14:30, radio" for screen readers come free.

```html
<fieldset class="days"><legend>Gün</legend>
  <label><input type="radio" name="gun" value="2026-12-30"><span>Çarşamba<b>30 Ara</b><small>4 yer var</small></span></label>
  <label><input type="radio" name="gun" value="2026-12-31" disabled><span>Perşembe<b>31 Ara</b><small>Dolu</small></span></label> …
</fieldset>
<fieldset class="slots"><legend>Saat</legend><label><input type="radio" name="saat" value="14:30"><span>14:30</span></label> …</fieldset>
<style>
  .days { min-width: 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(max-content, 1fr); gap: 8px; overflow-x: auto; padding: 4px; margin-inline: -4px; } /* min-width: a fieldset won't shrink without it; padding: room for the focus ring */
  .slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 8px; }
  .days legend, .slots legend, .slots p { grid-column: 1 / -1; }
  .days label, .slots label { position: relative; }
  .days input, .slots input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; }
  .days span, .slots span { display: grid; place-items: center; min-height: 48px; padding: 8px; border: 1px solid var(--control); border-radius: 6px; }
  input:checked + span { background: var(--accent); color: var(--on-accent); }
  @media (forced-colors: active) { input:checked + span { forced-color-adjust: none; background: Highlight; color: HighlightText; } } /* high contrast drops backgrounds: without this nobody sees which hour is chosen */
  input:focus-visible + span { outline: 2px solid var(--ring); outline-offset: 2px; }
  input:disabled + span { border: 1px dashed var(--line); color: var(--muted); }
</style>
```

- Each day says how many places are free ("4 yer var"; "4 boş saat" reads like four free hours), and full days stay visible: "Dolu" tells
  more than a missing day. Open on the first day that has room.
- Group times with a `<p>` (Sabah, Öğleden sonra). None left: offer the next free day as a
  button, and the phone number.
- The button repeats the choice: "30 Aralık 14:30'a al". If someone took the slot
  meanwhile, keep the form and show the nearest free times.
- Over 12 free times: show the first one and the full and half hours, the rest behind "Aradaki saatler, 19 tane daha".
- Far dates: a "Başka gün" field (`type="date"`, `min` / `max` counted from today at render: a typed year closes the calendar on 1 January) after the strip.

**Hotel nights and rental days** (first day → last day): `assets/date-range.js` on two native date
fields. One calendar, two clicks; a taken night can still be the morning of leaving; the reason is
said when a range isn't possible ("14 Oca dolu, aralık onu geçemez."). Show the total beside it from
the `range` event ("2 gece, ₺6.400"), and nearby free dates when the wanted ones are taken.

## How long, how much, and does it still fit? (hairdresser, beauty, clinic, garage)

Colour on shoulder-length hair takes two hours and a quarter, a fringe ten minutes. A list of free hours that doesn't know this offers 17:30 for a job that ends after closing, and somebody has to phone.

```js
// services: { kesim: { name, min: [45, 45, 60], price: [90000, 90000, 110000] } }: one figure per length (kısa, omuz, uzun), or one number for all
const at = (v, len) => Array.isArray(v) ? v[len] : v, sum = (list, f) => list.reduce((t, x) => t + f(x), 0);
const visit = (services, chosen, len) => ({ min: sum(chosen, (k) => at(services[k].min, len)), price: sum(chosen, (k) => at(services[k].price, len)) });
// Jobs that don't go together. boya: { …, covers: ['dip'] } (the whole colour has the roots in it), rofle: { …, never: ['balyaj'] }; a price of null: not done at that length
function pick(services, chosen, key, len) { // a tap on one job → the new choice, and what to say. The last tap wins, and nothing disappears without a word
  const s = services[key]; if (chosen.includes(key)) return { chosen: chosen.filter((k) => k !== key), says: '' };
  if (at(s.price, len) == null) return { chosen, says: `${s.name} bu boyda yapılmıyor.` };
  const has = (a, b, how) => services[a][how]?.includes(b), out = chosen.filter((k) => ['covers', 'never'].some((how) => has(k, key, how) || has(key, k, how)));
  return { chosen: [...chosen.filter((k) => !out.includes(k)), key], says: out.map((k) => `${has(key, k, 'covers') ? `${services[k].name} zaten ${s.name} içinde` : has(k, key, 'covers') ? `${s.name} zaten ${services[k].name} içinde` : `${s.name} ve ${services[k].name} aynı gün yapılmıyor`}. ${services[k].name} çıkarıldı.`).join(' ') };
}
const fits = (services, chosen, len) => { const out = chosen.filter((k) => at(services[k].price, len) == null); return { chosen: chosen.filter((k) => !out.includes(k)), says: out.map((k) => `${services[k].name} bu boyda yapılmıyor, çıkarıldı.`).join(' ') }; }; // after another length
const min = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function starts(day, need, { step = 15, from = '00:00' } = {}) { // day: { open: '09:00', close: '19:00', taken: [['12:00', '13:00'], …] } of one person; from: not earlier than this (today: now, plus the way there)
  const out = []; if (!day?.open) return out;
  for (let s = min(day.open); s + need <= min(day.close); s += step) if (s >= min(from) && day.taken.every(([a, b]) => s + need <= min(a) || s >= min(b))) out.push(clock(s));
  return out;
}
const anyone = (people, need, o) => { // "fark etmez": every start, with who is free; the one with the least work first
  const load = (p) => sum(p.day.taken, ([a, b]) => min(b) - min(a)), all = new Map();
  for (const p of [...people].sort((a, b) => load(a) - load(b))) for (const s of starts(p.day, need, o)) if (!all.has(s)) all.set(s, p.name);
  return [...all].sort(([a], [b]) => a.localeCompare(b));
};
const long = (m) => new Intl.DurationFormat('tr', { style: 'long' }).format({ hours: Math.floor(m / 60), minutes: m % 60 }); // "2 saat 15 dakika", '' for nothing
```

- **The order of the questions:** what changes everything first (hair length, size of the car), then the jobs, several at once, then the hours. Hours before jobs are guesses.
- Every job shows its own minutes and price **for the chosen length**. "Fiyat saç boyuna göre değişir" is what the page is there to replace.
- `says` goes into one `role="status"` line under the jobs: "Dip boya zaten Bütün boya içinde. Dip boya çıkarıldı." A job that isn't done at this length stays in the list, pale, with "bu boyda yapılmıyor" for a price.
- **One bar at the bottom:** "2 saat 15 dakika, biter 13:45" and the sum. When it ends matters as much as when it starts: school, parking, lunch break.
- Over the hours stands what they are: "Yarın 2 saat 15 dakika boş yer olan saatler". Another job ticked, and they change; a chosen hour that no longer fits is named and dropped, never silently moved.
- "Fark etmez" is the first choice for the person, and the button still says who: "Yarın 11:30, Sevgi yapsın". If prices differ by person, the person comes before the hours.
- What can only be said on the spot gets a range and its reason: "₺1.700-2.300, saçın durumuna göre, başlamadan söyleriz".
- What must happen before: a skin test two days earlier if the salon does one, no make-up, papers of the car. On this page, and again in the reminder.
- When it is sent the server runs `starts()` again.

## Changing or cancelling a booking (the link in the message)

Someone who can't come and can't say so easily simply doesn't come. The page behind "Saati değiştir" and
"İptal et" opens from the confirmation, without a password, and answers in one screen.

```html
<main id="randevu" data-start="2026-12-30T14:30:00+03:00" data-hours="24">
  <p>Örnek Kuaför</p> <h1>30 Aralık Çarşamba <span class="saat">14:30</span></h1> <p>Saç kesimi, Elif Hanım. ₺650.</p>
  <p>Örnek Sokak 7, Karşıyaka. <a href="https://maps.google.com/?q=…">Yol tarifi</a></p>
  <p id="sonan"></p>
  <div id="acik"><a class="button" href="/randevu/7f3a/degistir">Başka saate al</a>
    <form method="post" action="/randevu/7f3a/iptal"><button>Randevuyu iptal et</button></form></div>
  <p id="gec" hidden>Değişiklik artık telefonla. <a class="button" href="tel:+902320000000">Ara: 0232 000 00 00</a></p>
  <p id="gecti" hidden><a class="button" href="/randevu">Yeni randevu al</a></p>
</main>
```
```js
function changeUntil(start, hours, now = new Date()) { // start with its offset (+03:00); the server decides again when the form arrives
  const begin = new Date(start), until = new Date(begin - hours * 36e5);
  const text = new Intl.DateTimeFormat('tr', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(until);
  return { state: now >= begin ? 'past' : now > until ? 'late' : 'open', text };
}
const page = document.querySelector('#randevu'), { state, text } = changeUntil(page.dataset.start, page.dataset.hours);
page.querySelector('#acik').hidden = state !== 'open'; page.querySelector('#gec').hidden = state !== 'late'; page.querySelector('#gecti').hidden = state !== 'past';
page.querySelector('#sonan').textContent = { open: `Ücretsiz değişiklik için son an: ${text}.`, late: 'Randevunuza az kaldı.', past: 'Bu randevunun saati geçti.' }[state];
```

- Whose page it is comes first: the link is opened days later from a list of messages. On the day itself it is opened
  for the address, so that stands there in all three states. The hour and a phone number never break over two lines (`white-space: nowrap`).
- **Opening the link changes nothing.** Mail scanners and chat previews open links by themselves: a link that
  cancels at once cancels for them. The page shows, a button (`method="post"`) does it.
- Moving comes first and larger, cancelling second and quiet, but never hidden, no "Emin misiniz?" chain, no
  reason required. A reason may be asked afterwards, as an option.
- The new time is taken before the old one is given back: a full day must not cost them the one they had.
- The last moment is a date and an hour, not "24 saat öncesine kadar". The same sentence stands in the confirmation
  and beside the booking button. What it costs after that is said before they press.
- Too late: the phone number, not a dead button. Past, or already cancelled: say so, and offer a new booking.
- After cancelling: what happened, whether money comes back and when, "Yeni randevu al". The place returns to the
  list at once, and the shop hears about it where it looks (panel, message).
- The address holds a long random key, not the booking number; the page shows no phone number or address of the customer.
- Check: open the link twice, press cancel twice, open it after the time has passed.

## When is it quiet? (walk-ins: barber, clinic counter, café, car wash)

Two people gain: the customer who doesn't wait, and the shop whose empty Tuesday fills up. The till already knows the answer.

```js
// log: [{ day: '2026-12-28', hour: 14, count: 9 }] from the till or the booking list, about eight weeks; open: { 1: [9, 19], … }, 0 = Pazar; seats: how many can be served in an hour
function rhythm(log, open, seats, { least = 4 } = {}) { // least: fewer days than this say nothing about an hour
  const week = {};
  for (const [d, [from, to]] of Object.entries(open)) week[d] = Array.from({ length: to - from }, (_, i) => {
    const all = log.filter((l) => new Date(`${l.day}T12:00Z`).getUTCDay() === +d && l.hour === from + i).map((l) => l.count).sort((a, b) => a - b), mid = all.length >> 1;
    return { hour: from + i, full: all.length < least ? null : Math.min(1, (all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2) / seats) }; }); // the median: one wedding party isn't a habit
  return week;
}
const level = (full) => (full === null ? 'bilmiyoruz' : full < .4 ? 'sakin' : full < .75 ? 'orta' : 'dolu');
function quietest(hours, now = 0) { // the longest calm stretch still ahead today, or null
  let best = null, run = null; for (const h of [...hours, { hour: 99, full: null }]) { if (h.hour >= now && h.full !== null && h.full < .4) run = run ? { ...run, to: h.hour + 1 } : { from: h.hour, to: h.hour + 1 }; else { if (run && (!best || run.to - run.from > best.to - best.from)) best = run; run = null; } } return best;
}
function dayInWords(hours) { // says no more than the numbers do
  const known = hours.filter((h) => h.full !== null), q = quietest(hours); if (known.length < hours.length / 2) return ''; // nothing at all rather than a guess
  return q ? `${q.from}.00-${q.to}.00 genelde sakin` : known.every((h) => h.full >= .75) ? 'genelde bütün gün dolu' : 'belirgin bir sakin saati yok';
}
```

- **The headline is today's hour:** "Bugün en sakini 14.00-16.00". Under it ten bars, this hour in the accent colour, then the next days in words.
- **"Genelde", never "şu an":** these are the last eight weeks, not a camera. "Şu an 2 kişi bekliyor" only if somebody or something counts them now.
- "Dolu" and "sakin saati yok" are different sentences (`dayInWords`); an hour with fewer than four days behind it is hatched, not zero.
- The median, not the mean, and without the weeks that weren't ordinary (bayram, renovation). Newly opened: leave it out for two months.
- What it means in minutes only from measured waits. Otherwise say how many are served in an hour.
- The bars are decoration for a screen reader: give the list of hours with their word ("14.00 sakin") as text.
- Beside it the two ways out: "Randevu al" for the full days, the phone number for today.
- The owner decides whether it is shown at all: some don't want an empty Monday on the page. Then it stays in the panel, for the staff plan.

## A course or a tour: fixed dates, few places

One radio group of dates, one of people. Every date says its places left; full dates stay in the list with the reason. Changing the date must
not silently change the group.

```html
<form id="kurs" data-fiyat="4200">
  <fieldset><legend>Hangi hafta sonu?</legend>
    <label><input type="radio" name="tarih" value="2027-01-02" data-bos="0" disabled> 2-3 Ocak, dolu</label>
    <label><input type="radio" name="tarih" value="2027-01-09" data-bos="1" checked> 9-10 Ocak, 1 yer</label> …</fieldset>
  <fieldset><legend>Kaç kişisiniz?</legend><label><input type="radio" name="kisi" value="1" checked> 1</label> …</fieldset>
  <p id="yer" role="status"></p><p>Toplam <b id="toplam">₺4.200</b></p><button>Yer ayırın</button>
</form>
<script type="module">
  const kurs = document.getElementById('kurs');
  function say() {
    const free = +kurs.querySelector('[name=tarih]:checked').dataset.bos, people = [...kurs.querySelectorAll('[name=kisi]')], before = +kurs.elements.kisi.value;
    people.forEach((r) => { r.disabled = +r.value > free; });
    if (before > free) people.findLast((r) => !r.disabled).checked = true;
    const n = +kurs.elements.kisi.value;
    document.getElementById('yer').textContent = before > free ? `Bu tarihte ${free} yer var, kişi sayısını ${n} yaptık.` : '';
    document.getElementById('toplam').textContent = '₺' + (n * kurs.dataset.fiyat).toLocaleString('tr');
  }
  kurs.addEventListener('change', say); say();
</script>
```

Beside the button: what holds the place (deposit, by when), what is included, and what happens if
too few people come. The server counts the places again.

**An evening a week for eight weeks.** The page is right on every day of the year, or it says "12 Ocak'ta başlıyor" in March:

```js
// c: { start: '2027-01-12', weeks: 8, left: 4, from: '19:00', to: '21:00', join: 2 (may still come in up to this lesson), closed: ['2027-02-02'], next?: '2027-03-16' }
function series(c, now = new Date()) {
  const [today, hour] = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Istanbul', dateStyle: 'short', timeStyle: 'short' }).format(now).split(' '), days = [];
  for (let t = Date.parse(`${c.start}T00:00Z`); days.length < c.weeks; t += 6048e5) { const d = new Date(t).toISOString().slice(0, 10); if (!c.closed?.includes(d)) days.push(d); } // a holiday moves the end, no lesson is lost
  const say = (d) => new Intl.DateTimeFormat('tr', { timeZone: 'UTC', day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(`${d}T00:00Z`)), at = days.findIndex((d) => d > today || d === today && hour < c.to); // the lesson that comes, or runs
  const later = c.next && c.next > today ? `Yenisi ${say(c.next)}.` : 'Yenisi için yazın.', out = (state, open, text) => ({ state, open, text, days, last: days.at(-1), n: at + 1 });
  if (at < 0) return out('over', false, later);
  if (!at && !(days[0] === today && hour >= c.from)) return out('ahead', c.left > 0, `${days[0] === today ? `Bu akşam ${c.from}` : say(days[0])} başlıyor, ${c.left ? `${c.left} yer kaldı` : 'doldu'}.`);
  const may = c.left > 0 && at + 1 <= (c.join ?? 1) && !(days[at] === today && hour >= c.from); return out('running', may, may ? `Başladı, ${at + 1}. derse yetişirsiniz: ${say(days[at])}.` : `${at + 1}. ders ${say(days[at])}. ${later}`);
}
```

Print all the dates, not "8 hafta": people look for the evening they can't. Instalments hang on a lesson ("5. derste"), so they move with it.
Several courses: one row each, sorted by the evening, the running ones below those that still open.

## Full: the waiting list

"Kontenjan dolmuştur" ends the visit. Three pages carry it on: asking, waiting, the place is yours.

```js
const H = 36e5;
function endOf(offered, hold) { // the clock runs from 09:00 to 21:00 in Istanbul (UTC+3, no summer time): nobody loses a place asleep
  for (let t = Date.parse(offered), rest = hold * H; ;) { const day = (t + 3 * H) % (24 * H);
    if (day < 9 * H) t += 9 * H - day; else if (day >= 21 * H) t += 33 * H - day; else { const room = 21 * H - day; if (rest <= room) return new Date(t + rest); t += room; rest -= room; } }
}
// people in the order they asked: { id, want: how many, offered?: ISO time, answer?: 'yes' | 'no' }; free: places open now. Run it on the server at every change and every few minutes
function line(people, free, now = new Date(), hold = 3) { // hold: hours an offer stays theirs
  let left = free; const out = [], ends = (p) => endOf(p.offered, hold);
  for (const p of people) if (!p.answer && p.offered && ends(p) > now) left -= p.want; // places already offered are not free
  let place = 0;
  for (const p of people) {
    if (p.answer) { out.push({ id: p.id, state: p.answer === 'yes' ? 'in' : 'out' }); continue; }
    if (p.offered) { const until = ends(p); out.push(until > now ? { id: p.id, state: 'offered', until } : { id: p.id, state: 'missed' }); continue; }
    if (p.want <= left) { left -= p.want; out.push({ id: p.id, state: 'offer now' }); } // two places wait for two: a single behind them may go first, and the page says so
    else out.push({ id: p.id, state: 'waiting', place: ++place });
  }
  return out;
}
```

- **Another date first,** above the form: "24 Ocak Pazar, 3 yer var". A sure place is worth more to many than a wait. It stays on the waiting page too.
- What the chance is, from the shop's own record ("Geçen üç derste ikişer kişi vazgeçti"), or nothing. Never "Son 2 yer!".
- Asking: how many, a phone number, and the button says the place in the line ("Sıraya yaz, 3. olursunuz"). No payment, no account.
- Waiting: the number, how one is told, how long one has to answer, and the day it ends either way: "15 Ocak akşamına kadar
  açılmazsa onu da yazarız". Then write it.
- **The offer names an hour,** "bugün 17:40'a kadar sizin", the price, one button to take it and one to pass it on. Messages go out
  only between 09:00 and 21:00. An answer after the hour: say who has it now, and offer the line again.
- One at a time, in order. Writing to everybody at once is quicker for the shop, but with one place and five messages four come for nothing.
- Same thing for a product that is sold out: there no order is needed when enough comes in; say how many come and when.
- The shop's side: the line beside the course, "Elle yer ver" with a reason, and what the line tells: twelve waiting is a second course.

## Accordion (SSS, details)

**Eight questions or fewer: no accordion, and the answer is the large line.** The reader knows the question; big questions over small answers is the page every site has. The question stays the
`<h2>`, 16 px (outline and search keep it), under it at 40 to 56 px the answer in five words that begin with it: "Hayır, 1 yaşına kadar verilmez", "Var, her hasat için", then one small line or the link.
A warning also stands where it is needed: the one about babies beside the honey, not only here.
**One answer leads:** the one asked most (ask the owner), twice the size of the others, with its proof beside it: "Karışmaz, numara dikeriz" and the sewn tag "No 417".
Four alike, one under the other, became a mould of their own in a test.

More of them: use this for answers people pick from, never to hide what everyone needs (price,
delivery, refund). Native: opens without JavaScript, state is announced, and a
search-result link to a phrase opens the answer it is in.

```html
<details name="kargo"><summary>İade nasıl yapılır?</summary><div class="body">…</div></details>
<style>
  summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 48px; cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  @media (prefers-reduced-motion: no-preference) { details[open] > .body { animation: answer 220ms var(--ease); } }
  @keyframes answer { from { opacity: 0; transform: translateY(-6px); } }
</style>
```

- A shared `name` keeps one open (Chrome 120, Safari 17.2, Firefox 130). Leave
  it out when readers compare answers, or when closing a long one above moves
  the question they just tapped.
- The box opens at once and only the content moves; never animate the height.
- Headings: `<summary><h3>…</h3></summary>`. The whole row is the target.

## Tabs whose text can still be found

Ctrl+F and links to a phrase miss text in a closed tab. With `hidden="until-found"`
the browser finds it and opens the tab. Tabs are for parallel views, never for
steps or things to compare.

```html
<div class="tabs">
  <div role="tablist" aria-label="Mevsim" hidden>
    <button type="button" role="tab" id="t-kis" aria-controls="kis">Kış</button><button type="button" role="tab" id="t-yaz" aria-controls="yaz">Yaz</button></div>
  <section role="tabpanel" id="kis" aria-labelledby="t-kis"><div class="body">…</div></section>
  <section role="tabpanel" id="yaz" aria-labelledby="t-yaz"><div class="body">…</div></section>
</div>
<script>
  for (const box of document.querySelectorAll('.tabs')) {
    const list = box.querySelector('[role=tablist]'), tabs = [...list.children], panel = (t) => document.getElementById(t.getAttribute('aria-controls'));
    const show = (on) => tabs.forEach((t) => {
      t.setAttribute('aria-selected', t === on); t.tabIndex = t === on ? 0 : -1;
      if (t === on) panel(t).removeAttribute('hidden'); else panel(t).setAttribute('hidden', 'until-found');
    });
    tabs.forEach((t) => { t.onclick = () => show(t); panel(t).addEventListener('beforematch', () => show(t)); });
    list.onkeydown = (e) => {
      const i = tabs.indexOf(e.target), n = tabs.length, d = getComputedStyle(list).direction === 'rtl' ? -1 : 1, to = { ArrowRight: (i + n + d) % n, ArrowLeft: (i + n - d) % n, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); show(tabs[to]); tabs[to].focus();
    };
    list.hidden = false; show(tabs[0]);
  }
</script>
```

- Padding and border go on `.body`: a closed panel keeps its own box, and 24 px
  of padding on it leaves an empty 50 px strip.
- A reset with `[hidden] { display: none }` switches the finding off; write
  `[hidden]:not([hidden="until-found"])`. Keep the panel block, grid or flex.
- Without the script every panel shows and the tab row doesn't.
- Chrome 102, Firefox 148; Safari 26.2 may not scroll to the word; older
  ones keep it hidden. Works for "Devamını oku" too.

## Pricing

Three equal cards plus a comparison table say everything twice, and on a phone
the table shows one plan at a time. Make the table the page (1.890 px of phone
page became 963 in a test):

- **One variable** (seats, orders): one control and one price; name the plan it
  lands on. **Several:** plans as columns, with who it is for, price and
  button in the header.
- What every plan has goes in one sentence above; rows hold only differences,
  "Var / Yok" in words, and what happens at the limit ("SMS bitince").
- Highlight a plan by the reader's case ("2–6 koltuk"). "En popüler" only from
  real sales data.
- Beside the price: period, KDV (consumers see the price with KDV included),
  the yearly total if it is billed yearly, how to leave.
- Up to three columns fit a phone when the row's name sits above its values:

```css
@media (max-width: 760px) { /* keep role="table|row|rowheader|cell": display drops them in some browsers */
  .plans, .plans thead, .plans tbody { display: block; }
  .plans tr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .plans tbody th { grid-column: 1 / -1; font-size: .875rem; color: var(--muted); }
  .plans thead { position: sticky; top: 0; z-index: 1; background: var(--bg); } /* names and prices stay */
}
```

## How many pieces, how much? (print, packaging, promotion, wholesale)

"100 tanesi kaça?" The price falls in steps, a mould is paid once, and there is a trap: 90 pieces can cost more than 100.

```js
// tiers: from this many on, one piece costs so much (kuruş). once: mould, plate, set-up. step: sold in tens
function priced(n, { tiers, once = 0, min = tiers[0][0], step = 1, max = Infinity }, again = false) { // again: the mould is on the shelf
  if (n > max) return { ask: true, max };
  const q = Math.max(min, Math.ceil((n || 0) / step) * step), fixed = again ? 0 : once, unit = (k) => (tiers.findLast(([from]) => k >= from) ?? tiers[0])[1], total = (k) => k * unit(k) + fixed;
  const up = tiers.map(([from]) => from).filter((k) => k > q && total(k) <= total(q)).sort((a, b) => total(a) - total(b))[0]; // more pieces, no more money
  return { q, min, unit: unit(q), total: total(q), each: Math.round(total(q) / q), once: fixed, better: up ? { q: up, total: total(up), saves: total(q) - total(up) } : null };
}
const lira = (k) => '₺' + (k / 100).toLocaleString('tr', { minimumFractionDigits: k % 100 ? 2 : 0 }), num = (x) => x.toLocaleString('tr');
const inWords = (p, n) => p.ask ? `${num(p.max)} adetten fazlası için arayın, fiyatı birlikte çıkaralım.`
  : `${n < p.min ? `En az ${num(p.min)} adet yapıyoruz:` : `${num(p.q)} adet`} ${lira(p.total)}. Tanesi ${lira(p.each)}${p.once ? `, bir kerelik kalıp ${lira(p.once)} içinde` : ''}.${p.better ? ` ${num(p.better.q)} adet ${p.better.saves ? `${lira(p.better.saves)} daha ucuz` : 'aynı fiyat'}: ${lira(p.better.total)}.` : ''}`;
```

- **Say the cheaper step yourself.** The total is the promise, the price of one is rounded.
- Three usual quantities stand ready to press, each with its total and the price of one; a field for the rest. Say the least beforehand.
- First and second order side by side: "İlk baskı ₺4.000, tekrarı ₺3.400".
- The steps stand as a table too, for no script. Firms ask without KDV, a consumer must see it with KDV: say which.

## What is inside this price?

For work that costs more than its look-alike: a chair made by hand, a restored door, a tailored coat. "Kaliteli malzeme"
convinces nobody; the price cut open like a tree trunk does the explaining.

```js
// parts: [{ name, note, amount (kuruş) }], in the order the thing is made; they must add up to the price
function priceSpine(parts, price, { height: wish = 420, least = 44 } = {}) { // least: px a row needs for its two lines
  const height = Math.max(wish, least * parts.length);
  const sum = parts.reduce((t, p) => t + p.amount, 0); if (sum !== price) throw new Error(`parts make ${sum}, the price is ${price}`);
  const real = parts.map((p) => p.amount / price * height); let at = 0, line = 0;
  const rows = parts.map((p, i) => { const r = { ...p, y: at, h: real[i], textY: Math.max(at + real[i] / 2 - least / 2, line) }; at += real[i]; line = r.textY + least; return r; });
  const over = Math.max(0, line - height); if (over) for (let i = rows.length - 1, floor = height; i >= 0; i--) { rows[i].textY = Math.min(rows[i].textY, floor - least); floor = rows[i].textY; } // the blocks stay true to scale, only the words move
  return { rows, height };
}
function wholeLira(parts) { // the printed rows add up to the printed price too: the lira lost by rounding goes where most was cut off
  const all = Math.round(parts.reduce((t, p) => t + p.amount, 0) / 100), down = parts.map((p) => Math.floor(p.amount / 100)), left = all - down.reduce((a, b) => a + b, 0);
  parts.map((p, i) => [p.amount % 100, i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => down[i]++); return down;
}
const drawSpine = (r, says) => `<svg viewBox="0 0 343 ${r.height}" fill="currentColor" role="img" aria-label="${r.rows.map((x, i) => `${x.name} ${says[i]}`).join(', ')}">${r.rows.map((x, i) => `<rect y="${x.y}" width="96" height="${Math.max(1, x.h - 1.5)}" fill="${x.colour}"/><path d="M98 ${x.y + x.h / 2}L120 ${x.textY + 17}" stroke="currentColor" stroke-width=".8"/><text x="126" y="${x.textY + 22}" font-size="16" font-weight="650">${x.name}</text><text x="126" y="${x.textY + 39}" font-size="14">${x.note ?? ''}</text><text x="343" y="${x.textY + 22}" font-size="16" text-anchor="end">${says[i]}</text>`).join('')}</svg>`;
```

- **True to scale, all of it.** The tall blocks are the answer (nine hours of work), the thin one stays thin; only the words move
  apart so that they can be read. The parts add up to the price, to the lira, or the function refuses.
- Rows in the order the thing is made, each in the colour of its material. Work as hours and a name ("5 saat, Nermin Hanım"), with her consent.
- KDV is a row of its own: ₺6.400 with 20 % inside holds ₺1.067, not ₺1.280.
- "Bize kalan" is the row people remember, and the owner's decision. Not wanted: join it to the workshop's row and name both
  ("Atölye, kira, kazanç"). Never leave it out silently, somebody will add up.
- The headline asks what the customer thinks: "Bu sandalye neden ₺6.400?" One sentence answers before the drawing.
- Real figures from the owner's own calculation, with the date. Without them this section doesn't exist.
- One piece on the site is enough; it speaks for the others.

## Menu and price list (QR menu, salon, workshop)

Opened standing or at a table, on a stranger's phone, on bad reception. The list is the page: no
welcome screen, no PDF, no app, no photo of every dish.

```html
<nav class="cat" data-sections aria-label="Bölümler"><a href="#corba">Çorbalar</a><a href="#izgara">Izgaralar</a><a href="#tatli">Tatlılar</a></nav>
<section id="corba"><h2>Çorbalar</h2>
  <ul class="list">
    <li><h3>Mercimek</h3><b>₺95</b><p>Tereyağlı, limonla</p></li>
    <li class="out"><h3>Kelle paça</h3><b>Bugün bitti</b></li>
  </ul></section> …
<style>
  .cat { position: sticky; top: 0; z-index: 5; display: flex; gap: 4px; overflow-x: auto; background: var(--bg); padding: 4px 0; }
  .cat a { flex: none; display: grid; place-items: center; min-height: 48px; padding: 0 14px; color: inherit; text-decoration: none; border-bottom: 3px solid transparent; }
  .cat a[aria-current] { font-weight: 700; border-color: var(--accent); }
  section[id] { scroll-margin-top: 64px; }
  .list { list-style: none; margin: 0; padding: 0; } .list li { display: grid; grid-template-columns: 1fr auto; gap: 2px 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .list h3 { margin: 0; font-size: 1.0625rem; } .list b { font-variant-numeric: tabular-nums; } .list p { grid-column: 1; margin: 0; color: var(--muted); } .out { color: var(--muted); }
</style>
```

- `assets/section-nav.js` marks the section being read and keeps its name in view in the strip.
- Price on the right edge of the same line, digits aligned, one currency sign style. No leader dots.
- Set close without lines between, a name that wraps reads as two dishes. Its second line starts further in:
  `padding-inline-start: 1.4em; text-indent: -1.4em`. Same for any list without bullets: names, addresses, sources.
- "Bugün bitti" stays in its place: a dish that vanishes gets asked about. The owner changes it from
  a phone in two taps, or the list lies by noon.
- Two or three photos at most, of what people don't know by name. Allergens and "acı" as words.
- The languages of the people who really come, at the top. Under 100 KB without photos.
- Say when prices were last changed. **In Turkey** (Fiyat Etiketi Yönetmeliği art. 8, Resmî Gazete 33044 and 33153, read in
  December 2026; the owner checks): the code is for the tables only, a printed list hangs at the door and is handed over when asked for,
  every dish stands on it, and since 30 January 2026 no service, cover or table charge may be asked or written.
- The code on the table opens this address and nothing else, with the table number if orders use it.

## Filtered list (shop, catalogue, listings)

Every option says how many it would leave, and an empty result says which choice to drop. The
form is a plain GET: without JavaScript the server filters and the button submits.

```html
<form id="flt" action="/urunler">
  <fieldset><legend>Tür</legend>
    <label><input type="checkbox" name="tur" value="masa"> Masa <span></span></label>
    …</fieldset>
  <fieldset><legend>Ağaç</legend> … name="agac" … </fieldset>
  <button>Uygula</button>
</form>
<p id="sum" role="status"></p>
<ul id="list"><li data-tur="masa" data-agac="mese"><a href="/urun/1">Altı kişilik masa</a></li> … </ul>
```

The behaviour is `assets/filter.js` (counts, URL, Back, empty result). "Or" inside a group, "and"
between groups; each option's number respects the other groups' choices.

- An option that leaves nothing is dimmed (`.none`), not removed or disabled: options that vanish
  make people doubt what they saw. `[hidden] { display: none !important }`, or a grid beats it.
- No animation on the list: people click three filters in a row. Keep the list's top where it is.
- Phone: the form in a bottom sheet (`mobile.md`); its button counts live: "14 ürünü göster".
- Thousands of items: the same behaviour from the server, with the counts from there too.
- Order the groups by what decides a purchase here (size, then wood, then price), not A to Z.
- Check: Back undoes one filter; the link opened elsewhere shows the same list; the numbers
  of the ticked options in a group add up to the list.

## Site menu with sub-menus (wide screens)

Up to seven pages: plain links, no sub-menu. The top word only opens, so it is a `<button>`; the group's
own page is the first link inside. One level, at most twelve links, each with the fact that decides (hours,
price, for whom). Never `role="menu"`: that promises arrow keys. The phone gets `mobile.md` §6.

```html
<nav class="site" aria-label="Ana menü"><ul>
  <li><button type="button" popovertarget="m-egitim">Eğitimler</button>
    <ul id="m-egitim" popover>
      <li><a href="/egitimler">Tüm eğitimler <small>42 program</small></a></li>
      <li><a href="/egitimler/ilkyardim">İlk yardım <small>16 saat, sınavlı</small></a></li>
    </ul></li>
  <li><a href="/iletisim">İletişim</a></li>
</ul></nav>
```
```css
.site ul { list-style: none; margin: 0; padding: 0; } .site > ul { display: flex; gap: 4px; }
.site :is(a, button) { display: block; min-height: 44px; padding: 10px 14px; border: 0; background: none; color: inherit; font: inherit; text-decoration: none; }
.site button::after { content: "" / ""; display: inline-block; width: 6px; height: 6px; margin: 0 0 3px 8px; border: solid; border-width: 0 1.5px 1.5px 0; rotate: 45deg; }
.site li:has([aria-current]) > button { text-decoration: underline; text-underline-offset: 6px; }
.site [popover] { inset: auto; margin: 4px 0; width: max-content; max-width: min(36ch, 100vw - 32px); max-height: 80dvh; padding: 6px; border: 1px solid var(--line); background: var(--surface); color: var(--ink);
  position-area: block-end span-inline-end; position-try-fallbacks: flip-inline; }
.site small { display: block; color: var(--muted); }
```
`popover` gives click, Esc, outside click and one open at a time; `assets/site-menu.js` adds hover and closing
on Tab-out. Its waits are for the hand: 120 ms so crossing the bar opens nothing, 250 ms so a slanted path
to the panel doesn't lose it. Rest on the word, then click it: it must stay open, a plain toggle shuts it (`probe.mjs` presses it: `menus`).

## Search on the site

From about thirty things to find. People type the way they talk: without Turkish marks, half a word, one
letter wrong, the fault instead of the part. Up to a few thousand entries this runs in the page.

```js
// entries: [{ title, url, more: 'words people use for it, spaces between', kind: 'Ürün' }]
const bare = (t) => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
const near = (a, b) => { // one letter wrong, missing, extra, or two swapped
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};
function search(entries, text, max = 20) {
  const asked = bare(text).split(' ').filter(Boolean); if (!asked.length) return [];
  const worth = (word, w) => (w === word ? 4 : w.startsWith(word) ? 3 : w.length > 3 && word.startsWith(w) ? 2 /* sandalyeler */ : word.length > 3 && near(word, w.slice(0, word.length + 1)) ? 1 : word.length > 3 && (near(word, w) || near(word, w.slice(0, word.length))) ? 1 : 0);
  return entries.map((e) => {
    const title = bare(e.title).split(' '), more = bare(e.more ?? '').split(' ');
    const points = asked.map((q) => Math.max(...title.map((w) => worth(q, w) * 3), ...more.map((w) => worth(q, w)))); // every word must be found somewhere
    return [e, Math.min(...points) ? points.reduce((a, b) => a + b) : 0];
  }).filter(([, p]) => p).sort((a, b) => b[1] - a[1]).slice(0, max).map(([e]) => e);
}
function showWhy(list, text) { // after each drawing of the rows: colours what was typed; the text and the markup stay as they are
  if (!globalThis.Highlight) return; const asked = bare(text).split(' ').filter(Boolean).sort((a, b) => b.length - a.length), found = [], walk = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) for (const { 0: word, index } of n.data.matchAll(/[\p{L}\p{M}\d]+/gu)) {
    const w = bare(word), q = asked.find((a) => w.startsWith(a) || (w.length > 3 && a.startsWith(w))); if (!q) continue;
    let end = 1; while (end < word.length && (bare(word.slice(0, end)).length < q.length || /\p{M}/u.test(word[end]))) end++;
    const r = new Range(); r.setStart(n, index); r.setEnd(n, index + end); found.push(r);
  }
  CSS.highlights.set('aranan', new Highlight(...found));
}
```
```css
::highlight(aranan) { background-color: color-mix(in oklab, var(--accent) 22%, transparent); color: inherit; }
```

- A visible field where people look for it (shops, long lists), not only a magnifier. `type="search"`, a real
  form with `action="/ara"`, so Enter gives a page with an address that can be shared.
- While typing, after two letters, at most eight rows, each with what tells it apart (picture, price, kind).
  Arrow keys and Enter: `assets/palette.js` has the behaviour.
- **`more` is the work:** the words customers use on the phone ("su boşaltmıyor" on the pump, "kına" beside
  "gelin başı"). Collect them from the searches that found nothing; read that list every month.
- Nothing found: repeat what was typed, offer the nearest three and a person ("Bulamadıysanız arayın").
  Never only "Sonuç yok".
- A corrected word is said: "“sandalya” yerine “sandalye” gösteriliyor".
- **Each row shows why it is there.** `showWhy` colours the letters that matched. Don't cut the title at a position found in
  the `bare` text: punctuation and separate accents shorten it, and the mark slides. A row found only through `more` has
  nothing to colour, so write the reason under it: "Bunun için: su boşaltmıyor".
  Safari skips text that can't be selected, and can then colour the whole row before it: no `user-select: none` on rows, and
  in a `<button>` row put the words in a `<span>`. Screen readers hear nothing of the colour: the result count
  (`role="status"`) and the written reason carry it.

## Does it fit mine? (spare parts, toner, tyres, cases)

The visitor owns a thing and has its number. Ask for it once, keep it (URL and `localStorage`),
and let every list, product page and basket answer. First ask the client for the model → part
list: without it no design prevents returns.

- **Four answers, each with its reason:** Uyar · Uymaz ("Boy farklı. NV 7120: 1195 mm. Bu parça:
  1270 mm.") · Seri numarasına bağlı · Bilmiyoruz. Never turn the last two into a yes.
- **Store what decides, not only pairs:** each part has a slot and one deciding value, each machine
  the value it needs per slot. The reason then writes itself:

```js
// m.slots.pompa = 'p8', or changed in production: [[1726, 'p3'], [null, 'p8']] (last year-week made, value)
function fits(p, m, serial) {
  if (!m) return 'sor'; let need = m.slots[p.slot]; if (!need) return 'uymaz';
  if (Array.isArray(need)) {
    if (!serial) return need.some(([, v]) => v === p.spec) ? 'bagli' : 'uymaz';
    need = need.find(([until]) => until === null || +serial <= until)[1];
  }
  return need === p.spec ? 'uyar' : 'uymaz';
}
```

- **Results:** the heading is the answer ("NV 7120 için “pompa”: 2 parça uyuyor"). Fitting ones first,
  then "Biri uyuyor, hangisi?" with one serial-number field, the rest folded, with reasons.
- **Product page:** the answer stands between name and price. If it doesn't fit, the main button goes
  to the one that does. On a phone the picture is ≤ 180 px tall, or the answer falls below the fold.
- **One search field takes three things:** a model, a part number, a word or fault ("su
  boşaltmıyor"). `assets/combobox.js` with `data-search="kod"` finds "NV 7120" for "nv712O".
- Say where the number is on the thing itself, with a drawing. Never strike through the word
  "Uymaz": it reads as "uyar".

## Colour and size, when not everything is made

Walnut in 200, oak in 160, black in neither: the usual page greys things out without a word, or lets people choose
something that turns out not to exist in the basket.

```js
// goods: [{ renk: 'Ceviz', boy: '120', stock: 4, price: 640000 }], one row for each combination that is made; chosen: { renk: 'Ceviz', boy: '160' }
function choices(goods, chosen, last, order = {}) { // last: the option the visitor touched just now, it is never changed under their hand
  // order: { beden: ['S', 'M', 'L'] }; without it the values come as the rows have them: M, L, S when the first colour isn't made in S
  const keys = Object.keys(chosen), fits = (g, c) => Object.entries(c).every(([k, v]) => g[k] === v), values = Object.fromEntries(keys.map((k) => [k, [...new Set(order[k] ?? goods.map((g) => g[k]))].filter((v) => goods.some((g) => g[k] === v))]));
  let now = { ...chosen }, item = goods.find((g) => fits(g, now)), moved = [];
  if (!item && last) { // not made together: keep what was touched, change as little else as possible, and say it
    const near = goods.filter((g) => g[last] === chosen[last]).map((g) => ({ g, off: keys.filter((k) => g[k] !== chosen[k]), far: keys.reduce((t, k) => t + Math.abs(values[k].indexOf(g[k]) - values[k].indexOf(chosen[k])), 0) }))
      .sort((a, b) => a.off.length - b.off.length || a.far - b.far || // 200 isn't made: 160 comes before 120, so list the options in their own order
        (b.g.stock > 0) - (a.g.stock > 0))[0];
    if (near) { item = near.g; moved = near.off; now = Object.fromEntries(keys.map((k) => [k, item[k]])); }
  }
  const options = Object.fromEntries(keys.map((k) => [k, values[k].map((v) => { const g = goods.find((x) => fits(x, { ...now, [k]: v }));
    return { value: v, on: now[k] === v, state: !g ? 'not made' : g.stock > 0 ? 'here' : 'sold out', more: g && item ? g.price - item.price : null }; })]));
  return { now, item: item ?? null, moved, options };
}
```

- **Nothing is hidden and nothing is dead.** What isn't made says so ("bu boyda yok") and can still be pressed: what was
  touched stays, the other choice moves to the nearest one, and a line (`role="status"`) says it: "Siyah meşe 200 cm
  yapılmıyor, en yakını 160 cm." `disabled` explains nothing and can't be reached by keyboard.
- Each option carries its difference, not its price: "+₺900", "aynı fiyat". What is sold out says when ("3 hafta"), or offers the waiting list.
- **The picture is the chosen one,** colour and size: the table grows from 120 to 200. A colour with its name in words, never a dot alone.
- Radios in a fieldset; the legend repeats the choice ("Ağaç: Ceviz"). After redrawing, the focus stays on what was pressed
  (`component-craft.md`, `redraw`).
- The button says what happens now: "Sepete ekle", or "Yaptır, 3 hafta".
- The choice stands in the address (`?renk=ceviz&boy=160`): sent to a spouse, it opens as it was. Starts on a combination that is in stock.
- Three kinds of choice at most on one page; more than that is made to order: a quote.

## Which size? (clothes, shoes, rings, work wear)

A parcel that comes back because it didn't fit costs both sides. A size table behind a link leaves the work to the reader; two fields answer.

```js
// sizes, small to large: [{ name: 'S', gogus: [88, 92], bel: [72, 76] }], body measures in cm; you: { gogus: 94, bel: 75 }, any of them may be missing
function sizeFor(you, sizes, { loose = false } = {}) {
  const asked = Object.keys(you).filter((k) => you[k] > 0 && sizes[0][k]); if (!asked.length) return null;
  const at = asked.map((k) => { const v = you[k]; let i = sizes.findIndex((s) => v <= s[k][1]); // the first one it goes into
    if (i < 0) return { k, i: sizes.length, state: 'over' }; if (v < sizes[0][k][0]) return { k, i: 0, state: 'under' };
    return { k, i, state: v < sizes[i][k][0] ? 'between' : 'in' }; });
  const most = at.reduce((a, b) => (b.i > a.i ? b : a)); // the widest place decides: it can be taken in, never let out
  if (most.state === 'over') return { size: null, why: most.k, others: [] };
  const i = Math.min(most.i + (loose ? 1 : 0), sizes.length - 1), others = at.filter((x) => x.i < most.i).map((x) => ({ k: x.k, size: sizes[x.i].name }));
  return { size: sizes[i].name, why: most.k, state: most.state, tighter: most.state === 'between' ? sizes[most.i - 1].name : null, others };
}
```

- **The answer in words, with its reason:** "M size uyar." Two places disagree: "L alın: beliniz L, göğsünüz M; göğsü biraz bol
  durur." `between`: "M dar, L bol durur", and which one the shop would take. `under` / nothing fits: said plainly, before they pay.
- **The drawing shows what is measured.** Body measures on a body, with the tape where it lies; never on the shirt. The
  table says which of the two it holds, "vücut ölçüsü" or "ürün ölçüsü": mixing them up is four sizes wrong.
- No tape at home is normal. Offer the second way: a shirt that fits, laid flat, measured from armpit to armpit and doubled
  (that is the product's measure, compare it with the product's table). Shoes: the foot on paper against a wall, in the evening.
- Height and weight alone don't give a size; don't sell a guess as a measurement.
- What others kept is worth more than the table, once it is counted: "M alan 11 kişiden 9'u bedeninde kaldı, 2'si büyüttü"
  (from the returns, "Sending something back"). Never invented.
- The table stays open below with the row marked; the numbers typed are remembered for the next product on this phone.
- The size chosen here is chosen in the basket too. If it is sold out: say so here, with the waiting list.

## How much do I need? (paint, tiles, parquet, fabric)

Asked across the counter every day; without an answer on the page people phone, or go elsewhere. The page takes the measures
of the room and answers in packs, with the price.

```js
// walls or floors in cm: [{ w, h, minus: [{ w, h }] }]; cover: m² one unit covers (one coat); packs: [{ size, price (kuruş) }], size in the same unit (litres, m²)
const area = (faces) => faces.reduce((t, f) => t + f.w * f.h - (f.minus ?? []).reduce((s, m) => s + m.w * m.h, 0), 0) / 1e4;
function enough(m2, { cover = 1, coats = 1, spare = 0, packs }) { // spare: .1 = ten per cent for cuts and breakage
  const need = m2 * coats / cover * (1 + spare), sizes = [...packs].sort((a, b) => b.size - a.size), low = sizes.map((_, i) => Math.min(...sizes.slice(i).map((p) => p.price / p.size))); let best = null; // low: the least a unit can still cost
  const go = (i, got, price, pick) => {
    if (got >= need - 1e-9) { if (!best || price < best.price || (price === best.price && got > best.got)) best = { price, got, pick: { ...pick } }; return; }
    if (i === sizes.length || (best && price + (need - got) * low[i] > best.price + 1e-6)) return; // this way can't get cheaper any more
    for (let n = Math.ceil((need - got) / sizes[i].size - 1e-9); n >= 0; n--) go(i + 1, got + n * sizes[i].size, price + n * sizes[i].price, n ? { ...pick, [sizes[i].size]: n } : pick);
  };
  if (need > 0) go(0, 0, 0, {});
  return best && { need, ...best, left: best.got - need };
}
const cm = (text) => { const n = parseFloat(String(text).replace(/\s/g, '').replace(',', '.')); return n > 0 ? (n < 20 ? Math.round(n * 100) : n) : 0; }; // "3,80" means metres, nobody has a wall of 3.8 cm; show what was understood
```

- **The answer in what is on the shelf:** "1 × 7,5 litre, ₺2.150", then how it was reached ("41,3 m² duvar, iki kat, 6,9 litre")
  and what is left over. `enough` finds the cheapest mix, which isn't always the fewest packs.
- Numbers are filled in for an ordinary room from the start, so there is an answer before anything is typed. The drawing of
  the room follows the measures: a slip (45 cm for 450) is seen at once.
- Four fields at most. Doors and windows as a count with a usual size; whoever wants it exact opens the rest.
- What one unit covers and how much is cut away comes from the maker or the shop, and stands on the page with its condition
  ("düz, beyaz duvar"). Tiles: `spare` .1, laid diagonally more: ask the tiler. Parquet and tiles from one batch: say so.
- **Tight is said:** under about 5 % left over, "kıl payı yetiyor, bir küçük kutu ister misiniz?". Can they bring back a closed pack? Say that too.
- Then "Bu hesabı gönder": the measures and the packs in one message (WhatsApp recipe), or straight into the basket.

## Put aside (favori, beğendiklerim)

People save a thing to show it to somebody. So: no account, and the list is a link.

```html
<button type="button" class="ayir" data-id="gomlek" data-price="40000" aria-pressed="false" aria-label="Keten gömlek, listeme ekle">♡</button>
<a href="/listem" id="listem" hidden></a>
```
```js
// kept as { id: { price, on } }, kuruş; ids without dots. A list that came by link (?liste=gomlek.havlu) is shown, never mixed into one's own
const KEY = 'liste', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return window.kept ??= {}; } }; // storage closed
const write = (l) => { window.kept = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} paint(); };
function paint() {
  const l = read(), n = Object.keys(l).length, a = document.querySelector('#listem'); a.hidden = !n; a.textContent = `Listem, ${n}`;
  for (const b of document.querySelectorAll('.ayir')) { const on = b.dataset.id in l; b.setAttribute('aria-pressed', on); b.textContent = on ? '♥\uFE0E' : '♡'; } // \uFE0E: or iPhones draw an emoji
}
document.addEventListener('click', (e) => { const b = e.target.closest('.ayir'); if (!b) return; const l = { ...read() }; if (b.dataset.id in l) delete l[b.dataset.id]; else l[b.dataset.id] = { price: +b.dataset.price, on: new Date().toISOString().slice(0, 10) }; write(l); });
addEventListener('storage', paint); addEventListener('pageshow', paint); paint(); // another tab, the way back
const link = () => `${location.origin}/listem?liste=${Object.keys(read()).map(encodeURIComponent).join('.')}`;
```

- On the list page what changed stands first: "₺400 idi, ₺350 oldu", "Son 1 tane", "Tükendi, benzerleri". Today's price comes from the server.
- "Listeyi gönder" opens WhatsApp with one sentence and `link()`. Whoever gets it sees the things and may add them all.
- The button's name stays, `aria-pressed` changes. 44 px, in a corner of the picture.
- Never "Kaydetmek için üye olun". Offer an account later, on the list.

## Ask at home: "Bu olur mu?" (share this page)

A kilim or a holiday is decided by two people, one of them not here. The button asks the question for them, with what was chosen. Not five network logos.

```html
<button type="button" id="sor" data-ad="Kilim" data-fiyat="₺9.400" data-soru="Salona bu olur mu?">Evdekine sorun</button> <p id="sor-not" role="status"></p>
```
```js
const sor = document.querySelector('#sor'), sorNot = document.querySelector('#sor-not'), chosen = Object.fromEntries(new URLSearchParams(location.search)); // open the page on it
const picked = {}, choose = (key, value) => { picked[key] = chosen[key] = value; const u = new URL(location.href); try { u.searchParams.set(key, value); history.replaceState(history.state, '', u); } catch {} };
const clean = (href) => { const u = new URL(href); for (const k of [...u.searchParams.keys()]) if (/^(utm_|gclid|gbraid|wbraid|fbclid|msclkid|igsh|_gl)/.test(k)) u.searchParams.delete(k); return u.href; }; // the advert's trail
sor.addEventListener('click', async () => {
  const { ad, fiyat, soru } = sor.dataset, text = `${[ad, ...Object.values(picked), fiyat].join(', ')}. ${soru}`, url = clean(location.href); sorNot.textContent = '';
  if (navigator.share) try { return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } // they closed the sheet
  try { await navigator.clipboard.writeText(`${text} ${url}`); sorNot.textContent = 'Kopyalandı, sohbete yapıştırın.'; } catch {
    const line = Object.assign(document.createElement('input'), { readOnly: true, value: `${text} ${url}` }); line.setAttribute('aria-label', 'Kopyalanacak satır'); sorNot.replaceChildren(line); line.select();
  }
});
```

- Every choice (size, colour, date) calls `choose()`; the page opens on `chosen`, with today's price and no pop-up in front.
- Call `share()` straight from the tap, nothing awaited before it. It needs https.
- Words for the thing: "Eşinize sorun", "Ekibe gönderin". What the chat shows: "When the link is shared".

## Two or three side by side (compare)

Somebody who compares has nearly decided. A table of forty rows with ticks sends them back to the search engine.

```js
// items: [{ name, price, …facts }]; facts: [{ key, label, say?: (v) => text, better?: 'more' | 'less', why?: 'what it means for the buyer' }]
function compare(items, facts) {
  const rows = facts.map((f) => {
    const raw = items.map((i) => i[f.key] ?? null), known = raw.filter((v) => v !== null), text = raw.map((v) => (v === null ? 'Belirtilmemiş' : f.say ? f.say(v) : String(v)));
    const best = f.better && known.length === raw.length ? Math[f.better === 'more' ? 'max' : 'min'](...known) : null;
    return { ...f, text, same: new Set(text).size === 1 && known.length > 0, best: raw.map((v) => best !== null && v === best) };
  });
  return { differ: rows.filter((r) => !r.same), same: rows.filter((r) => r.same) }; // unknown is never "the same" and never the best
}
```
```css
@media (max-width: 640px) { /* the fact above, the values side by side under it; keep role="table|row|rowheader|cell", display drops them in some browsers */
  .compare, .compare :is(thead, tbody) { display: block; }
  .compare tr { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); } /* --n: how many products, three at most */
  .compare thead { position: sticky; top: 0; background: var(--bg); } .compare thead td { display: none; }
  .compare tbody th { grid-column: 1 / -1; }
}
.compare .best::after { content: " ✓" / " daha iyi"; }
```

- **The answer stands above the table:** "Eviniz 120 metrekareden küçükse Kestane 24 yeter, ₺7.600 cebinizde kalır." One sentence per
  product, each with a case in which it is the right one. No case for it: it doesn't belong in the comparison, or in the shop.
- **Only what differs,** the rest closed under "Aynı olan 3 özellik". The order is the buyer's (does it fit, how long is it
  covered, how loud), not the data sheet's.
- Under a number what it means at home ("Dolap içine 45 cm yer ister"), from the maker or the fitter, never made up.
- ✓ only where more or less is better for everyone (warranty, noise). More kW isn't better, it is for a larger house.
- Not known is "Belirtilmemiş", and then nobody wins that row. Leaving it out hides exactly what they look for.
- Name, price and its button stay in sight while scrolling, and once more at the end. "Emin değilim, sorayım" sends both names (WhatsApp recipe).
- Two or three products; the fourth replaces one. The choice lives in the address (`?k=kestane-24,cinar-28`), so it can be sent to a spouse.
- Against a competitor: only facts with a source and a date, and the row where they are better stays in.

## Basket

People leave things in it for days. In the meantime prices move and stock runs out, and the worst place
to learn that is the payment page. On every opening compare it with the shop, and say what changed.

```js
// prices in whole kuruş. now = { id: { price, stock, days?, pack? } } from the server (pack: sold only by so many; days: made in so many days when the shelf is empty), asked when the basket opens and again before payment
const lira = (k) => '₺' + (k / 100).toLocaleString('tr', { minimumFractionDigits: k % 100 ? 2 : 0 });
function settle(lines, now) {
  const said = [], out = lines.map((l) => {
    const { price = l.price, stock = 0, days = 0, pack = 1 } = now[l.id] ?? {}, qty = Math.ceil(l.qty / pack) * pack, fit = Math.floor(stock / pack) * pack; // whole packs only
    const next = { ...l, price, qty, gone: !fit && !days, days: qty > stock ? days : 0 };
    if (next.gone) { said.push(`${l.name} tükendi, toplama katılmadı.`); return next; }
    if (qty > stock && !days) { next.qty = fit; said.push(`${l.name}: ${stock} tane kaldı, ${l.qty} yerine ${fit} yazdık.`); }
    else if (qty !== l.qty) said.push(`${l.name} ${pack} tanelik pakette satılıyor, ${l.qty} yerine ${qty} yazdık.`);
    if (price !== l.price) said.push(`${l.name}: ${lira(l.price)} idi, ${lira(price)} oldu.`);
    return next;
  });
  return { lines: out, said };
}
function sum(lines, { shipping = 0, freeOver = Infinity } = {}) {
  const goods = lines.reduce((t, l) => t + (l.gone ? 0 : l.qty * l.price), 0), ship = goods && goods < freeOver ? shipping : 0;
  return { goods, ship, total: goods + ship, toFree: ship && freeOver < Infinity ? freeOver - goods : 0 };
}
```

- **One shape for all pages:** a line is `{ id: 'gomlek|civit|m', name: 'Keten gömlek, Çivit, M', price, qty }`; the order that
  "Sending something back" reads is `{ delivered, paid: sum(lines).goods, lines }`. What the product page offers as "Yaptır, 3 hafta"
  stays in the basket with its `days`, and the delivery day counts from there ("Which day will it arrive?").
- The changes stand above the list, in sentences, a lower price too. Nothing disappears by itself: a sold-out
  line stays, greyed, with "Benzerleri" or "Gelince haber ver".
- **The whole cost before the button:** goods, delivery, total. "₺120 daha alırsanız kargo bizden" once, under
  the total. The button carries the amount: "₺1.369,90 ile devam edin".
- On a phone three lines already push the button off the screen: total and button in a bottom bar
  (`mobile.md` §4). Basket and order pages carry `noindex` and `<html data-app>`, so the audit
  doesn't ask them for a landing page's hero.
- Quantity: − and + of 44 px around a number that can be typed. Down from 1 removes, with "Geri al".
- Name, variant and picture lead back to the product; the variant can be changed here.
- Goods that break travel in full boxes: `boxes(lines, 6, { large: 2 })` says how many and what still fits ("Kutuda iki kavanozluk yer var"). The box, drawn, is a better basket than a list.
- The same product again raises the quantity. Signing in joins the two baskets, it replaces neither.
- "Sepette kalan ürün ayrılmaz" if that is so: no countdown that isn't counted on the server.
- After adding: the count changes and a short line says so. Don't throw people into the basket.
- Empty: the way back to where they were, not "Alışverişe başla".
- The coupon field is a small link: an open box sends people off to search for a code ("A discount code").
- **In Turkey** (the same regulation, "Sending something back"): right before the button stand the goods, the total with all charges, the right to
  send back and its exceptions, and that ordering means paying (art. 6, 8): "Siparişi onayla ve öde, ₺1.369,90", not "Devam". Nothing that costs money is ticked beforehand.
- The server computes the total again. What the page sends is ids and quantities, never prices.

## A discount code (kupon)

"Geçersiz kod" is the sentence that loses the order: the person has a code, was promised something, and learns nothing.
The arithmetic and the reasons: `assets/coupon.js` (`discount(c, lines)` → `off`, `why`, `shares`; `plain(text)` for comparing what was typed).

```html
<details class="kod"><summary>İndirim kodum var</summary>
  <form><label for="kod">Kod</label><div><input id="kod" name="kod" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="kod-n"><button>Uygula</button></div>
  <p id="kod-n" role="status"></p></form></details>
```

- **Every no has its reason,** and what was typed stays: "₺200 daha eklerseniz bu kod geçerli olur", "Bu kodun son günü geçti: 30 Aralık
  Çarşamba", "Bu kodu bulamadık, yazımına bakın". Phones write "İNDİRİM10" for "INDIRIM10": compare `plain()` of both.
- A code that came in a link (`?kod=`) is already applied and named; nobody types what you know.
- Applied, it is a line of the total: "BAHAR10, yüzde 10: −₺72,10" with "Kaldır". A line taken out of the basket may end it: the code
  stays with its sentence and works again by itself.
- Two codes: keep the better one and say so.
- **Code, free delivery and "havalede yüzde 3" meet in `total(lines, shop, { code, pay })`.** Ask the owner three things: is the limit for free
  delivery looked at before or after the code (`freeOn`), does the payment discount also take from the delivery (`payOn`), may both be used together?
  Two of 145, one of 180, a code of 10 %, delivery 89: 499,31 or 496,64. Card and transfer stand side by side, each with its own sum.
- **Something comes back:** refund what was paid for it, `paid[id]`, every discount taken off. The lines add up to the kuruş.
- The list of codes never ships in the page's script. The server decides, and slows down whoever tries many.

## It is a present

Flowers, cake, a book, ceramics: the one who pays and the one who opens the parcel are two people, and most checkouts know
only one. Three things decide it: the note, the day, and what must not be in the box.

```js
// Does the note fit the card that is really put in the parcel? The largest size at which it does; wraps by words, keeps the writer's own line breaks
function fitNote(text, { width, height, font, sizes = [26, 23, 20, 18, 16], leading = 1.3 }, measure = noteWidth) {
  for (const size of sizes) {
    const lines = []; let whole = true;
    for (const part of text.trim().split('\n')) { let line = '';
      for (const word of part.split(/\s+/)) { const next = line ? `${line} ${word}` : word; if (measure(next, size, font) <= width) { line = next; continue; } if (line) lines.push(line); line = word; if (measure(word, size, font) > width) whole = false; }
      lines.push(line); }
    if (whole && lines.length * size * leading <= height) return { size, lines, fits: true };
  }
  return { size: sizes.at(-1), lines: [], fits: false };
}
const noteWidth = (s, size, font) => { const g = (noteWidth.g ??= document.createElement('canvas').getContext('2d')); g.font = `${size}px ${font}`; return g.measureText(s).width; };
```

- **The note stands on its card while they type,** in the card's real proportions and at the size at which it fits. "Karta sığmıyor,
  biraz kısaltın" comes from measuring (`fitNote`), not from a letter count: 90 letters with four line breaks need more room than 120 without.
- Wait for the font before the first measurement (`document.fonts.load`), and check that it has ş, ğ, İ. The caption says who writes it:
  "Nurten Hanım elle yazar". Printed: then in the very font of the preview.
- The field grows with the text (`field-sizing: content`, `rows="4"` for the others), or the signature disappears.
- **"Paketin içine fiyat konmasın"** is ticked beforehand. The receipt goes to the buyer by mail; don't promise a receipt without a price.
- Two addresses, two phone numbers, named by role: "Kime gidiyor?" and "Size nereden ulaşalım?". The courier calls the giver first
  if nobody opens, or the surprise is over. No message goes to the receiver, unless they ask for it.
- The day comes before the address: "14 Şubat Pazar, 10:00-13:00". What can't arrive that day is said here, not after paying.
- "Kimden geldiğini söylemeyin" is an option, but the shop knows the sender and says so.
- Afterwards a photo of the parcel as it left, and "Teslim edildi, 11:40". The giver never sees it otherwise.

## A quote the customer can say yes to

A PDF on WhatsApp is read by pinching, can't be answered, and nobody knows if it was opened. A page of
its own shows the same on a phone, lets them choose and accept, and still prints to one sheet of A4.

```js
// lines: [{ text, qty, price (kuruş), vat: 20, option?: true, on?: true }]; discount: percent on everything chosen
function quote(lines, { discount = 0, gross = false } = {}) { // gross: the prices are what a household pays, VAT inside
  const taken = lines.filter((l) => !l.option || l.on), base = {};
  for (const l of taken) base[l.vat] = (base[l.vat] ?? 0) + Math.round(l.qty * l.price); // qty may be 12,5 m
  let net = 0, vat = 0; const before = Object.values(base).reduce((a, b) => a + b, 0), rates = [];
  for (const [rate, sum] of Object.entries(base)) { // one rounding per rate, not per line; ask how their invoicing program rounds, the two must match
    const part = Math.round(sum * (100 - discount) / 100), bare = gross ? Math.round(part * 100 / (100 + +rate)) : part, tax = gross ? part - bare : Math.round(part * rate / 100);
    net += bare; vat += tax; rates.push({ rate: +rate, net: bare, tax });
  }
  return { before, off: before - (gross ? net + vat : net), net, vat, total: net + vat, rates };
}
const left = (until, now = new Date()) => Math.round((Date.parse(until) - Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(now))) / 864e5); // days; 0 = the last day, below 0 = over
```

- **Order:** what they get in one sentence, the total with VAT, until when it holds; then the lines, what is *not*
  included, the timetable, the payment steps, who made it (name, face, phone).
- One kind of price: for a household every line includes VAT, like the total: store them so and call
  `quote(lines, { gross: true })`. VAT added to stored net prices ends a kuruş or two off the lines. For a firm the lines may be
  without, and the list's heading says so ("Fiyatlar KDV hariç").
- Options can be ticked and the total follows. On paper the ones not taken say "seçilmedi". The recommended one is ticked beforehand only if it is needed.
- Lines in the customer's words ("Balkon kapısı, 2 adet, montaj dahil"), the code small behind it.
- **"Dahil değil" is the list to write first:** scaffolding, painting after, electricity. It prevents the quarrel.
- Accepting is one step: name, a tick, "Kabul et, ₺48.600" (short: on a phone it shares
  the bar with the question). Afterwards the page says when and who, for
  both sides, and what happens next. Whether that is binding is a question for their lawyer.
- "Bir şey sormak istiyorum" beside it, tied to a line. A question is not a no.
- Changed after sending: a new version with the difference said ("Cam 4 mm yerine 6 mm, +₺2.400"); the old link leads
  to it. An accepted one never changes.
- Over: the page stays, the prices are marked old, one button asks for a fresh one.
- **Without a server** (a static site): accepting opens WhatsApp with number, version, total and options written, and
  the page says nothing is accepted until it is sent. Leave out "açıldı" and the stored date.
- `noindex`, `<html data-app>` (it is a document, not a landing page), an address that can't be guessed. The maker sees "açıldı, dün 21:40"; say so on the page.

## Photo upload

One real `<input type="file">` stays the source of truth: everything below only changes its file
list, so the form posts normally and works without JavaScript.

```html
<div class="up" id="up">
  <label for="foto">Fotoğrafları seçin ya da buraya bırakın</label>
  <input id="foto" name="foto[]" type="file" accept="image/*" multiple aria-describedby="fotoNot">
  <p id="fotoNot">En çok 5 fotoğraf, her biri 10 MB. Biri yakından, biri uzaktan olsun.</p>
  <ul id="kare"></ul><p id="durum" role="status"></p>
</div>
```

The behaviour is `assets/upload.js`: pick, drop, paste, preview, remove, limits.

- **Say which photo helps,** in the trade's words, with a drawn example: people don't know what
  you need to see. That sentence saves a phone call.
- A second pick adds, it doesn't replace. A refused file is named with its reason; the others stay.
- No `capture` attribute: on phones it forces the camera and hides the gallery.
- Upload while they fill the rest, with per-file progress and "Tekrar dene" on that file only.
- Phone photos carry the place they were taken: strip EXIF on the server, and accept HEIC there.
- Check: add two, then two more, remove one: the posted form holds exactly the three shown.

**Smaller before it leaves the phone:** twelve megapixels are 4-8 MB, five of them never arrive over a bad line.

```js
async function shrink(file, side = 2000, quality = .82) { // → a JPEG up to 2000 px, turned the right way up, without the place it was taken
  if (!/^image\/|\.hei[cf]$/i.test(file.type || file.name) || /svg|gif/.test(file.type)) return file;
  try {
    const pic = await createImageBitmap(file), k = Math.min(1, side / Math.max(pic.width, pic.height)); // the camera's rotation is applied here
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(pic.width * k), height: Math.round(pic.height * k) }), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(pic, 0, 0, c.width, c.height); pic.close?.(); // a see-through PNG would turn black
    const small = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', quality));
    return small && (k < 1 || /jpe?g|hei[cf]/i.test(file.type || file.name) || small.size < file.size) /* a small photo carries its place too */ ? new File([small], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch { return file; } // HEIC outside Safari: send it as it is, the server converts
}
```

One after the other, not all at once: a phone runs out of memory. In `assets/upload.js` call it where files are added.
Work that needs the original (print, evidence, X-ray) skips this.

**Dark or blurred, said before it is sent:** "Fotoğrafını gönderin, fiyat verelim" costs a day when the picture shows nothing.

```js
async function usable(file) { // looks at the picture on the phone, before it is sent; a doubt is a question to the sender, never a refusal
  let pic; try { pic = await createImageBitmap(file); } catch { return { ok: true, why: '' }; } // can't be read here (HEIC outside Safari): let it through
  const k = 640 / Math.max(pic.width, pic.height), w = Math.max(3, Math.round(pic.width * Math.min(1, k))), h = Math.max(3, Math.round(pic.height * Math.min(1, k)));
  const g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, y = new Float32Array(w * h); let sum = 0, white = 0; for (let i = 0; i < y.length; i++) { y[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114; sum += y[i]; if (y[i] > 250) white++; }
  // Sharpness: how strong the edges are in the clearest ninth of the picture, so that a plain wall behind the subject doesn't count against it
  let best = 0; for (let by = 0; by < 3; by++) for (let bx = 0; bx < 3; bx++) { let n = 0, s = 0, q = 0;
    for (let j = Math.max(1, Math.floor(by * h / 3)); j < Math.min(h - 1, (by + 1) * h / 3); j++) for (let i = Math.max(1, Math.floor(bx * w / 3)); i < Math.min(w - 1, (bx + 1) * w / 3); i++) { const p = j * w + i, v = y[p - 1] + y[p + 1] + y[p - w] + y[p + w] - 4 * y[p]; n++; s += v; q += v * v; }
    if (n) best = Math.max(best, q / n - (s / n) ** 2); }
  const light = sum / y.length, edge = best / Math.min(1, light / 110) ** 2, small = Math.max(pic.width, pic.height) < 800;
  const why = light < 45 ? 'Karanlık çıkmış, ışığı açıp bir daha çeker misiniz?' : white / y.length > .7 ? 'Çok parlak çıkmış, ışık arkanızda kalsın.' : edge < 25 ? 'Bulanık görünüyor, telefonu iki elle tutup bir daha çeker misiniz?' : small ? 'Küçük bir kopya bu, galerideki aslını seçebilir misiniz?' : '';
  return { ok: !why, why, light: Math.round(light), edge: Math.round(edge) };
}
```

- Measured on 16 real photographs at 1600 px: none of the sharp ones was questioned (edge 81 and more); blurred by half a per cent of their
  width 15 of 16 were, by one per cent all. A slight blur (0.2 %) mostly passes, and mostly doesn't matter.
- `why` stands under the picture with two buttons: "Yeniden çek" and "Yine de gönder". Smoke, a grey wall, a night scene can be right as they are.
- Show how before asking: three small drawings (the whole thing, the spot from close by, a hand or a coin beside it for the size).
- The page says who looks at it and when ("Halil Usta bugün 18.00'e kadar bakar"), and that a price from a picture is a range: "₺2.500-3.500, görünce kesinleşir".

## Who changed it? (history of a record)

Asked when something is already wrong: a price, a cancelled appointment, a missing payment. So the
history answers on the record itself, in sentences, not in a separate "Log kayıtları" table with
JSON in it.

```js
// log: oldest first, only the fields that changed: { at: ms, who, before: { price: 400 }, after: { price: 450 } }
// fields: { price: { label: 'Fiyat', show: (v) => '₺' + v.toLocaleString('tr') }, note: { label: 'Not', long: true } }
function story(log, fields, gap = 10 * 60e3) { // newest first; one person's edits within ten minutes are one entry
  const out = [];
  for (const { at, who, before, after } of log) {
    const last = out.at(-1);
    if (last?.who === who && at - last.until <= gap) Object.assign(last, { until: at, before: { ...before, ...last.before }, after: { ...last.after, ...after } });
    else out.push({ who, at, until: at, before, after });
  }
  return out.reverse().map((e) => ({ who: e.who, at: e.at, lines: Object.keys(e.after).map((k) => {
    const { label, show = String, long } = fields[k] ?? { label: k }, text = (v) => (v == null || v === '' ? 'boş' : show(v)), a = text(e.before[k]), b = text(e.after[k]);
    return a === b ? `${label} değiştirildi, sonra geri alındı` : long ? `${label} değişti` : `${label}: ${a} → ${b}`;
  }) }));
}
```

- **On the field that matters, without opening anything:** "₺450 · Elif, dün 16:40, ₺400 idi". The full
  list sits at the end of the record, newest first; long texts open side by side.
- **Name who really did it:** a person, the customer ("Müşteri, siteden"), or the machine ("Kargo
  bağlantısı", "Toplu fiyat değişikliği, 15 ürün"). "Sistem" answers nothing.
- One bulk change is one line on its own page, and a link from every record it touched.
- "Bu haline döndür" is a new entry, not a deletion. Nobody can edit the history, the owner included.
- Deleted records keep theirs: that is when people ask. Never write passwords, card or full identity
  numbers into it, and show it only to roles that may see the fields.
- Times are absolute here ("28 Ara 16:40"); "2 gün önce" can't be compared with a receipt.

## The owner adds it from the phone

A new job, today's menu, a car for sale: entered standing up, one hand free, between two calls. If it takes
longer than two minutes the site stops being updated, and no design survives that.

```html
<form id="yeni" data-draft="is"> … <p id="taslak" role="status"></p><button>Yayınla</button></form>
```
```js
function draft(form, note) { // what was typed survives a call, a locked phone, a closed tab. Not for passwords, card or health data.
  const key = `taslak:${form.dataset.draft}`, old = 7 * 864e5, skip = (el) => !el.name || /^(password|file|hidden|submit|button)$/.test(el.type) || /cc-|one-time/.test(el.autocomplete);
  const fields = () => [...form.elements].filter((el) => !skip(el)), box = (el) => /^(checkbox|radio)$/.test(el.type);
  let timer; const forget = () => { clearTimeout(timer); try { localStorage.removeItem(key); } catch {} };
  try {
    const was = JSON.parse(localStorage.getItem(key));
    if (was && Date.now() - was.at < old) {
      for (const el of fields()) { const v = was.values[el.name]; if (v) { if (box(el)) el.checked = v.includes(el.value); else el.value = v[0]; } }
      note.textContent = `${new Date(was.at).toLocaleString('tr', { weekday: 'long', hour: '2-digit', minute: '2-digit' })} yazdığınız yerden devam ediyorsunuz. `;
      note.append(Object.assign(document.createElement('button'), { type: 'button', textContent: 'Baştan başla', onclick: () => { form.reset(); } }));
    }
  } catch {} // a private window, or an old shape of the form: start empty
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => {
    const values = {}; for (const el of fields()) { values[el.name] ??= []; if (!box(el) || el.checked) values[el.name].push(el.value); }
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), values })); } catch {} }, 400); });
  form.addEventListener('reset', () => { forget(); note.textContent = ''; });
  return { forget }; // call it when the server says yes, not on submit
}
```

- **Photo first:** the button opens the camera or the gallery (`assets/upload.js`), then four or five fields, most of
  them a tap (kind, district from the last ones used). The rest can come later at a desk.
- Every default is the last answer: same district, same price unit, today.
- Speaking is typing: a plain `<textarea>`, so the keyboard's microphone works.
- "Yayınla" shows the page as a visitor sees it, with "Geri al". No preview step before it.
- What is missing is asked afterwards, one at a time ("Bu işin süresi yazılmamış, kaç gün sürdü?").
- Sending with a bad line: "When a save doesn't go through". Photos are shrunk on the phone first ("Photo upload").
- Check it at the place where it happens: outside, in the sun, with a working hand.

## Bring a list in from Excel

A small firm's panel starts with a spreadsheet. Copying cells in Excel and pasting them gives
tab-separated text, so one large textarea ("Excel'den kopyalayıp buraya yapıştırın") is the
shortest way in; a CSV file goes through the same function. An `.xlsx` file needs the server.

```js
function rows(text) { // → [{ row: 1, cells: ['Ad', 'Fiyat'] }, …]; row is the number the person sees in Excel
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); const top = text.split('\n').filter((l) => l.trim()).slice(0, 20);
  const sep = ['\t', ';', ','].find((s) => top.filter((l) => l.includes(s)).length * 2 >= top.length) ?? '\t'; // not from line 1: it may be a title, "Fiyat listesi, Ocak"
  const out = [[]]; let cell = '', quoted = false; const put = () => { out.at(-1).push(cell.trim()); cell = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else quoted = false; }
    else if (c === '"' && !cell) quoted = true; // a line break inside a cell arrives in quotes
    else if (c === sep) put(); else if (c === '\n') { put(); out.push([]); } else cell += c;
  }
  put(); return out.map((cells, i) => ({ row: i + 1, cells })).filter((r) => r.cells.some(Boolean));
}
function amount(s) { // '1.250,50' '₺1.250' '1250.5' → number, '' → null, anything unsure → NaN
  let t = s.replace(/₺|TL|\s/gi, ''); if (!t) return null; const dot = t.lastIndexOf('.'), comma = t.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) t = comma > dot ? t.replaceAll('.', '').replace(',', '.') : t.replaceAll(',', '');
  else if (comma >= 0) t = t.replace(',', '.'); else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replaceAll('.', '');
  return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN;
}
function day(s) { // '3.1.2026', '3.1.2026 14:30', '2026-01-03' → '2026-01-03', '' → null, 31.02 and two-digit years → NaN
  if (!s) return null; s = s.replace(/[ T]\d{1,2}:\d{2}(:\d{2})?$/, '').replace(/^(\d{4})-(\d\d)-(\d\d)$/, '$3.$2.$1');
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s); if (!m) return NaN;
  const d = new Date(Date.UTC(+m[3], m[2] - 1, +m[1])); return d.getUTCDate() === +m[1] && d.getUTCMonth() === m[2] - 1 ? d.toISOString().slice(0, 10) : NaN;
}
```

- **Show before saving:** "214 satır okundu: 180 yeni, 31 güncellenecek, 3 sorunlu", then the rows
  as they will be stored, the problem rows first, each with its Excel row number and the reason
  ("Satır 48: fiyat okunamadı, “1,250,00”"), editable in place.
- The heading row is the first one with two or more filled cells that aren't numbers; a title may stand above it.
- Guess the columns from the headings, show the guess beside each heading, let it be changed.
  Say what makes a row "the same record" (stock code, phone); names repeat.
- Three problem rows must not hold back 211: "Sorunsuz 211 satırı aktar", and the rest as a file
  with a reason column. An empty cell means "leave as it is", never "delete", unless they say so.
- Excel damages data before you see it: phone numbers lose the first 0, long numbers become
  `5,32E+09`. Restore the first, refuse the second: "Sütunu Metin yapıp yeniden kopyalayın".
- One import is one undo: "Bu aktarmayı geri al" from its line in the history.

## Toast with undo

`toast('Sipariş #4821 arşivlendi', { action: 'Geri al', onAction: restore })`.
It never takes focus. When to use one: `craft-baseline.md` §5. A dialog with a form in it clears old toasts by itself: on a
phone they lie on its fields. Undone in another way (Ctrl Z)? `toast.clear()` first, or the old "Geri al" stays and does nothing.

```html
<div id="toasts" role="status" popover="manual"></div>
<style>
  #toasts { inset: auto 0 calc(var(--bar, 0px) + env(safe-area-inset-bottom, 0px)); width: auto; margin: 0; border: 0; padding: 16px; background: none; overflow: visible;
    display: grid; justify-items: center; gap: 8px; pointer-events: none; }
  .toast { display: flex; gap: 12px; max-width: min(100%, 440px); pointer-events: auto; } /* + ground, ink, a 44px button */
</style>
<script>
  const toasts = document.getElementById('toasts');
  const settle = () => { // behind an open modal everything is inert, "Geri al" too: move inside it
    const home = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body;
    if (toasts.parentNode !== home) home.append(toasts);
    if (!toasts.matches(':popover-open')) toasts.showPopover(); // top layer, no z-index
  };
  settle(); document.addEventListener('close', settle, true);
  document.addEventListener('toggle', (e) => { if (e.newState !== 'open' || !e.target.matches('dialog')) return; if (e.target.querySelector('input, textarea, select')) toast.clear(); settle(); }, true); // a toast already on screen comes along, except over a form
  function toast(text, { action, onAction, ms = action ? 10000 : 5000 } = {}) {
    const el = Object.assign(document.createElement('div'), { className: 'toast' });
    el.append(Object.assign(document.createElement('span'), { textContent: text }));
    if (action) el.append(Object.assign(document.createElement('button'), { type: 'button', textContent: action, onclick: () => { onAction(); el.remove(); } }));
    settle(); toasts.append(el);
    if (toasts.children.length > 3) toasts.firstElementChild.remove();
    let left = ms, since, timer;
    const run = () => { if (el.matches(':hover') || el.contains(document.activeElement)) return; since = performance.now(); clearTimeout(timer); timer = setTimeout(() => el.remove(), left); };
    const hold = () => { clearTimeout(timer); left = Math.max(1500, left - (performance.now() - since)); };
    el.addEventListener('pointerenter', hold); el.addEventListener('focusin', hold);
    el.addEventListener('pointerleave', run); el.addEventListener('focusout', () => setTimeout(run)); run();
  }
  toast.clear = () => toasts.replaceChildren();
</script>
```

## Sign in

The screen people see most and look at least. No split screen with a gradient and a
testimonial: whoever is here is already a customer. One column, the product's name, and the one
thing worth knowing at the door ("Bu gece 23:00-23:30 bakım var").

```html
<form class="signin" method="post" action="/giris">
  <h1>Depo paneline giriş</h1>
  <p class="err" id="err" role="alert" hidden>E-posta ya da şifre yanlış.</p>
  <label for="mail">E-posta</label>
  <input id="mail" name="email" type="email" autocomplete="username" required>
  <div class="row"><label for="pw">Şifre</label><button type="button" id="see" hidden>Şifreyi göster</button></div>
  <input id="pw" name="password" type="password" autocomplete="current-password" required>
  <button>Giriş yap</button>
  <a href="/sifre">Şifremi unuttum</a>
</form>
```
```css
.signin { display: grid; gap: 8px; max-width: 360px; margin: 12vh auto 0; padding: 0 20px; }
.signin input { font: inherit; font-size: max(16px, 1em); min-height: 48px; padding: 0 12px; } /* under 16 px iOS zooms in */
.signin :is(a, button) { min-height: 44px; } .signin a { display: inline-flex; align-items: center; justify-self: start; }
.signin .row { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
.signin #see { border: 0; background: none; font: inherit; text-decoration: underline; padding: 0 4px; }
```
```js
const pw = document.getElementById('pw'), see = document.getElementById('see'); see.hidden = false;
const show = (on) => { pw.type = on ? 'text' : 'password'; see.textContent = on ? 'Şifreyi gizle' : 'Şifreyi göster'; }; // the words say the state: no aria-pressed as well
see.onclick = () => show(pw.type === 'password');
pw.form.addEventListener('submit', () => show(false)); // or browsers may keep it as ordinary form text
```

- **The password manager is the main user:** both fields in one real form, the `autocomplete`
  values above, paste allowed, no e-mail-first step unless SSO needs it.
- Wrong details: keep the e-mail, empty the password and focus it, don't say which one was wrong.
  Locked out: say until when and the other way in.
- Session ended: say so, and return to the page they were on, with typed text kept. Accept only
  your own paths as the return address, or the link becomes a phishing tool.
- **Code step: one field,** not six boxes: `inputmode="numeric" autocomplete="one-time-code"
  maxlength="6"`, wide letter-spacing. Say where the code went (`05•• ••• 41 27`), a resend with its
  wait in seconds, and "başka yoldan gir".
- Check: a password manager fills both fields in one go; Enter in either field submits; with
  JavaScript off you can still sign in.

## When a save doesn't go through

A generic "Bir hata oluştu" leaves the person guessing whether to press again. There are five
different cases, and each has its own next step. In all of them the typed text stays on screen.

```html
<form id="kayit" method="post" action="/siparis/2046">
  <input type="hidden" name="istek" value="b7c1…"><!-- printed by the server, one per opened form -->
  <label for="not">Teslimat notu</label><textarea id="not" name="not"></textarea>
  <p id="olmadi" role="alert"></p>
  <button>Kaydet</button>
</form>
```
```js
const form = document.getElementById('kayit'), note = document.getElementById('olmadi'), button = form.querySelector('button');
const says = {
  offline: 'Bağlantı yok. Yazdıklarınız burada duruyor, bağlantı gelince gönderilecek.',
  unsure: 'Sunucudan yanıt gelmedi. Yeniden deneyin; kayıt iki kez oluşmaz.',
  session: 'Oturumunuz kapanmış. Yazdıklarınız burada duruyor. ',
  conflict: 'Siz yazarken bu kayıt değişmiş. ',
  server: 'Kaydedilemedi, sorun bizde. Yazdıklarınız burada duruyor, birazdan yeniden deneyin.',
};
const links = { session: ['/giris', 'Yeni sekmede giriş yapın, sonra Kaydet’e basın'], conflict: [location.pathname, 'Son halini yeni sekmede açın'] };
let busy = false, waiting = false;
function fail(why) {
  waiting = why === 'offline'; note.textContent = says[why];
  if (links[why]) note.append(Object.assign(document.createElement('a'), { href: links[why][0], target: '_blank', textContent: links[why][1] }));
}
async function save() {
  if (busy) return; busy = true; waiting = false; note.textContent = ''; button.textContent = 'Kaydediliyor…';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, redirect: 'manual', signal: AbortSignal.timeout(15000) });
    if (r.ok) form.dispatchEvent(new CustomEvent('saved'));
    else if (r.type === 'opaqueredirect' || r.status === 401 || r.status === 419) fail('session'); // followed, a redirect to the sign-in page would look like a 200
    else if (r.status === 409) fail('conflict');
    else if (r.status === 422) form.dispatchEvent(new CustomEvent('invalid-fields', { detail: await r.json() })); // beside each field
    else fail('server');
  } catch { fail(navigator.onLine ? 'unsure' : 'offline'); } finally { busy = false; button.textContent = 'Kaydet'; }
}
form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
addEventListener('online', () => { if (waiting) save(); });
```

- **No answer doesn't mean not saved.** The server keeps one record per `istek`: the same number
  again updates that record instead of making a second order. Without this, don't resend by itself
  and don't promise "iki kez oluşmaz".
- After signing in again the CSRF token has changed: read it when sending, not when the page loads.
  The server also checks that the same person came back; on a shared computer it may be someone else.
- Conflict: never overwrite silently. The server compares the version the form was opened with.
- Warn before the session ends only if the server really ends it by the clock, with a button that extends it.
- Check: turn the network off and save; delete the session cookie and save; press Kaydet twice fast.

## Consent bar (çerez)

Best: use nothing that needs consent and show no bar. Otherwise one slim bar,
never a wall in front of the page.

```html
<aside id="cerez" aria-label="Çerez tercihi" hidden>
  <p>Ziyaretleri saymak için çerez kullanmak istiyoruz. Sitenin çalışması buna bağlı değil. <a href="/cerez">Ayrıntılar</a></p>
  <div><button data-cerez="hayir">Reddet</button><button data-cerez="evet">Kabul et</button></div>
</aside>
<style>
  #cerez:not([hidden]) { position: fixed; inset: auto 0 0; z-index: 20; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px;
    padding: 12px 20px max(12px, env(safe-area-inset-bottom)); background: var(--surface); border-block-start: 1px solid var(--line); font-size: .875rem; }
  #cerez p { flex: 1 1 260px; max-width: 70ch; margin: 0; }
  html:has(#cerez:not([hidden])) body { padding-bottom: 140px; } /* the footer stays reachable */
</style>
<script>
  const izinli = () => document.querySelectorAll('script[type="text/plain"][data-cerez-izni]').forEach((s) => { // nothing is fetched before "Kabul et"
    const n = document.createElement('script'); if (s.dataset.src) n.src = s.dataset.src; n.text = s.text; s.replaceWith(n);
  });
  const secim = localStorage.getItem('cerez');
  if (secim === 'evet') izinli(); else if (!secim) cerez.hidden = false;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cerez]'); if (!b) return;
    if (b.dataset.cerez === 'sor') { cerez.hidden = false; cerez.querySelector('button').focus(); return; }  // footer: "Çerez tercihi"
    const once = localStorage.getItem('cerez'); localStorage.setItem('cerez', b.dataset.cerez); cerez.hidden = true;
    if (b.dataset.cerez === 'evet' && once !== 'evet') izinli();
    if (b.dataset.cerez === 'hayir' && once === 'evet') location.reload(); // stops what is already running
  });
</script>
```

- "Reddet" and "Kabul et" look the same: size, weight, fill. No ticked boxes, no
  "devam ederek kabul edersin". Several purposes (sayım, reklam): a switch each.
- Trackers sit in the page as `<script type="text/plain" data-cerez-izni
  data-src="…">`, so nothing loads before a yes. The footer keeps `<button
  data-cerez="sor">Çerez tercihi</button>`; on a withdrawal delete their cookies too.
- This is design, not legal advice: check KVKK's "Çerez Uygulamaları Hakkında
  Rehber" for the text and purposes.

## Chat window

```html
<section class="chat" aria-label="Sohbet">
  <div class="log" role="log" tabindex="0" aria-label="Mesajlar"></div>
  <button class="down" type="button" hidden>Yeni mesaj</button>
  <form><textarea rows="1" aria-label="Mesajın"></textarea><button>Gönder</button></form>
</section>
<style>
  .chat { position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto; height: 100dvh; }
  .log { overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 8px; }
  .log > :first-child { margin-top: auto; } /* two messages sit by the field, not at the top */
  .chat textarea { field-sizing: content; max-height: 6lh; resize: none; }
</style>
<script type="module">
  const [log, down, form] = ['.log', '.down', '.chat form'].map((s) => document.querySelector(s)), box = form.querySelector('textarea');
  let follow = true; // scrolling up stops it, coming back to the end starts it
  const toEnd = () => { follow = true; log.scrollTop = log.scrollHeight; down.hidden = true; };
  log.addEventListener('scroll', () => { follow = log.scrollHeight - log.scrollTop - log.clientHeight < 40; if (follow) down.hidden = true; }, { passive: true });
  new ResizeObserver(() => { if (follow) toEnd(); }).observe(log); // field grows, keyboard opens
  new MutationObserver(() => { if (follow) toEnd(); else down.hidden = false; }).observe(log, { childList: true, subtree: true, characterData: true });
  down.addEventListener('click', toEnd); form.addEventListener('submit', toEnd);
  box.addEventListener('keydown', (e) => { // touch keyboards keep Enter as a new line
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); form.requestSubmit(); }
  });
</script>
```

- A reply that streams in: `aria-busy="true"` on its element until it is done, or
  a screen reader reads every fragment. Offer "Durdur".
- Say who answers ("Asistan", a name) and how to reach a person. An unsent message
  stays in place with "Tekrar dene".

## The device's own page (boiler, lift, car, air conditioner)

A sticker with a code on the boiler, and behind it one page: what was done, by whom, what comes next. It replaces the paper
that is lost in the drawer, and it is why they call the same firm again.

```js
// device: { installed: '2024-11-12', warranty: 36 (months), every: 12 (months between services) }; visits: [{ on: '2025-11-20', kind: 'service' | 'repair', what, by, parts?: [{ name, warranty: 24 }] }]
const months = (day, n) => { const [y, m, d] = day.split('-').map(Number), last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10); }; // 31 August + 6 months is the last of February
function passport(device, visits, today) {
  const by = [...visits].sort((a, b) => b.on.localeCompare(a.on)), service = by.find((v) => v.kind === 'service'), due = months(service?.on ?? device.installed, device.every), days = Math.round((Date.parse(due) - Date.parse(today)) / 864e5);
  const until = device.warranty ? months(device.installed, device.warranty) : null, parts = by.flatMap((v) => (v.parts ?? []).filter((p) => p.warranty).map((p) => ({ name: p.name, until: months(v.on, p.warranty) }))).filter((p) => p.until >= today);
  return { due, days, state: days < 0 ? 'overdue' : days <= 30 ? 'soon' : 'fine', warranty: until && until >= today ? until : null, ended: until && until < today ? until : null,
    ending: until && until >= today ? Math.round((Date.parse(until) - Date.parse(today)) / 864e5) : null, parts, history: by };
}
```

- **The title is the next thing:** "Bakımına 15 gün kaldı", "Bakımı 40 gün geçti". Counted from the last service, not from the day it was put in.
- **What ends is said while it still helps:** under 60 days `ending` reads "Garantisi 19 gün sonra bitiyor. Bir şikâyetiniz varsa şimdi
  söyleyin." It may cost the firm a visit; it is what they tell the neighbours.
- A changed part has its own warranty and stands with its own date. (How long, and on what terms, is the maker's paper and the law; the shop fills it in.)
- One line of time: put in, services as dots, repairs as rings, today, the next one dashed. The list below says the same in words.
- **Whoever stands before the boiler can scan it:** no name, no phone, no full address on the page, and `noindex`. The code holds a long random key.
- In front of the device the technician sees more, signed in on the same address: codes, measurements, "Bitti" and a photo.
- "Bakım günü al" sends the device along, nobody types the model again ("Something is broken", "Booking").
- One reminder three weeks before, one after; with consent (`panel-patterns.md` §12c). Not every month.

## Something is broken (boiler, washing machine, car, lift)

Whoever comes to this page is cold, wet or stuck. "Hizmetlerimiz" doesn't help; the page asks what they see.

```js
// faults: [{ id, name, danger?: 'what to do now', first?: [{ do, solves }], ask?: ['model', 'kod'] }]. Written with the technician, never guessed
function nextStep(fault, tried = []) { // tried: ids or numbers of the hints that didn't help
  if (fault.danger) return { step: 'stop', say: fault.danger }; // no form, no hint, no price before this
  const hint = (fault.first ?? []).findIndex((_, i) => !tried.includes(i));
  return hint >= 0 && tried.length < 2 ? { step: 'try', hint, ...fault.first[hint] } : { step: 'visit', ask: fault.ask ?? [] }; // two hints, then somebody comes: it is their boiler, not their trade
}
function forTheVan({ fault, tried = [], answers = {}, name, phone, district }) { // what the technician reads before leaving: decides which part goes along
  const lines = [fault.name, ...Object.entries(answers).filter(([, v]) => String(v ?? '').trim()).map(([k, v]) => `${k}: ${String(v).trim()}`)];
  if (tried.length) lines.push(`Denendi, olmadı: ${tried.map((i) => fault.first[i].do).join('; ')}`);
  return [...lines, `${name}, ${phone}, ${district}`].join('\n');
}
```

- **The list is in the words of the caller:** "Çalışıyor, petekler soğuk", "Su akıtıyor", "Ekranda kod yazıyor", "Başka bir
  şey". Not parts, not error classes. Tapping one is the whole first step.
- **Danger stands first and leaves the shop out of it.** Gas: "Bizi değil, 187'yi arayın": touch no switch or bell, go out with
  everybody, call from outside (187 is the gas emergency line in Turkey, day and night). A full page, no form, no price.
  The wording comes from the local gas company or the technician, checked by them before it goes live.
- One hint at a time, two at most, only what cannot hurt anybody, with a drawing of the thing they look at. "Düzeldi" is a good
  end: say thanks and leave the number. "Olmadı, usta gelsin" is on every hint, from the first one.
- Then the visit: what the technician needs to bring the right part (model, code, a photo of the label with a drawing of where it is),
  name, phone, district. `forTheVan` writes it in one message, with what was tried already.
- **When and how much on the first screen:** "Bugün 16:00'ya kadar yazana bugün geliriz. Geliş ₺600, tamir ettirirseniz alınmaz."
  Only as true as it is today; after 16:00 it says tomorrow ("Contact", `openText`).
- The phone number stays in sight on every step. Somebody standing in water doesn't fill in a form.

## Hand over to WhatsApp

For many small firms this is the real contact form. A bare "WhatsApp" bubble opens an empty chat and
the first ten minutes go on "Hangi ürün?", "Hangi gün?". Send them off with the answers written.

```html
<form id="wa" data-wa="0555 000 00 00">
  <label for="arac">Araç ve yılı</label><input id="arac" name="arac" required>
  <label for="gun">Hangi gün?</label><select id="gun" name="gun"><option value="Bugün">Bugün</option><option value="Yarın">Yarın</option></select>
  <button>WhatsApp’tan isteyin</button>
  <p id="wa-not">… <a href="tel:+905550000000">0555 000 00 00</a>.</p>
</form>
```
```js
function waLink(number, lines) { // digits with the country code: no +, no zeros in front; '' when it can't be a Turkish or an international number
  let d = number.replace(/\D/g, '').replace(/^00/, ''); if (/^0[1-9]\d{9}$/.test(d)) d = `9${d}`; else if (/^[1-9]\d{9}$/.test(d) && !/^\s*(\+|00)/.test(number)) d = `90${d}`;
  return /^[1-9]\d{9,14}$/.test(d) ? `https://wa.me/${d}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}` : '';
}
const wa = document.getElementById('wa');
wa.addEventListener('submit', (e) => {
  e.preventDefault();
  const answers = [...wa.elements].filter((el) => el.name && el.value.trim()).map((el) => `${el.labels[0].textContent.replace(/[?:]\s*$/, '')}: ${el.value.trim()}`);
  location.href = waLink(wa.dataset.wa, ['Merhaba, siteden yazıyorum.', ...answers]); // same tab: a blocked pop-up loses the message
});
```

- **Nothing has been sent yet.** No "Talebiniz alındı": the visitor still has to press send, and the
  site never learns whether they did. Say that beside the button, and the phone number for those without
  WhatsApp, as this owner would say it ("Yazıyı siz gönderirsiniz, Zehra akşam bakar"). If a request must not get lost, save it
  with a normal form first and offer WhatsApp on the page after.
- Three questions at most. A plain product page needs none: a ready link per product, with its name and code in the text.
- The text travels in the address: no health details, identity or card numbers.
- Say when somebody answers ("Hafta içi 08:30-18:30, yarım saat içinde"), and show the number as text for
  those at a computer.
- For "where are you", don't ask the browser for the location; say "Sohbette konumunuzu gönderin".
- One labelled button where the question arises. A bubble that floats over prices and buttons is the
  template's version; on a phone use the bar in `mobile.md` §4.
- Check: send yourself the message from a phone; look at ş, ğ, & and the line breaks.

## Renting something out (machine, car, dress, tent)

Three questions before the phone rings: is it free on my days, what does it cost for exactly those, what do I leave as a deposit. A day price alone answers none.

```js
// item: { day, week?, month? (kuruş), units, gap?: days between two customers for cleaning }; taken: [{ from, to }], both days in the customer's hands
const DAY = 864e5, no = (d) => Date.parse(d) / DAY, iso = (n) => new Date(n * DAY).toISOString().slice(0, 10), length = (from, to) => no(to) - no(from) + 1;
function rent(item, days) { // the cheapest way to cover the days: six days may cost more than a week, then it is a week
  const kinds = [[30, item.month, 'ay'], [7, item.week, 'hafta'], [1, item.day, 'gün']].filter(([, p]) => p), best = [{ sum: 0, parts: {} }];
  for (let n = 1; n <= days; n++) best[n] = kinds.map(([len, price, name]) => { const b = best[Math.max(0, n - len)]; return { sum: b.sum + price, parts: { ...b.parts, [name]: (b.parts[name] ?? 0) + 1 } }; }).reduce((a, b) => b.sum < a.sum ? b : a);
  const { sum, parts } = best[days], covers = (parts.ay ?? 0) * 30 + (parts.hafta ?? 0) * 7 + (parts.gün ?? 0);
  return { sum, days, covers, says: ['ay', 'hafta', 'gün'].filter((k) => parts[k]).map((k) => `${parts[k]} ${k}`).join(' + ') }; // covers > days: "5 gün için haftalık ücret, aynı paraya 7 güne kadar sizde kalabilir"
}
function free(item, taken, from, to) { // how many are free on every one of these days, their own cleaning days included
  const gap = item.gap ?? 0; let least = item.units;
  for (let n = no(from); n <= no(to) + gap; n++) least = Math.min(least, item.units - taken.filter((t) => no(t.from) <= n && n <= no(t.to) + gap).length);
  return Math.max(0, least);
}
function nextFree(item, taken, from, to, look = 60) { // the same number of days, the nearest start
  for (let k = 1; k <= look; k++) if (free(item, taken, iso(no(from) + k), iso(no(to) + k))) return { from: iso(no(from) + k), to: iso(no(to) + k) };
  return null;
}
```

- **Two dates, then one sum,** large, with how it comes about: "₺9.100, 9 gün: 1 hafta + 2 gün". Day, week and month prices stand above the dates.
- **Always the cheapest mix, unasked.** A customer who finds out that six single days cost more than a week doesn't come back. When a longer rate covers more days, say so.
- **Not free: that comes before the price,** with the nearest start for the same length, and the button takes it: "8 Ocak için ayırt". Never a grey calendar to search through.
- Say how days are counted, in one line: "Aldığınız ve getirdiğiniz gün sayılır" or "24 saat bir gün". `length()` counts both days; change it there if the shop doesn't.
- The deposit apart from the price, with when it comes back and what is taken from it. Fuel, delivery, cleaning, insurance: in the sum or named beside it, never first at the counter.
- When it is sent the server asks `free()` again: two people look at the last machine at the same time.

## Timetable: boats, shuttles, buses

Somebody stands at the pier or in the kitchen with one question: when is the next one, and do I make it? The answer is the page.

```js
// times: { hafta: ['06:40', …], cumartesi: […], pazar: […] }; other: { '2027-01-01': 'pazar' } for holidays. After midnight stays with its evening: '24:15'
const DAYS = ['pazar', 'hafta', 'hafta', 'hafta', 'hafta', 'hafta', 'cumartesi'], mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const plan = (table, day) => table.other?.[day] ?? DAYS[new Date(`${day}T12:00Z`).getUTCDay()];
function next(table, now, count = 3) { // now: '2026-12-30 12:55', the time at the stop, not on the visitor's phone abroad
  const [day, clock] = now.split(' '), at = mins(clock), out = [];
  for (let d = -1; d < 8 && out.length < count; d++) { // from yesterday: its last boat may still be coming
    const on = new Date(Date.parse(`${day}T12:00Z`) + d * 864e5).toISOString().slice(0, 10);
    for (const t of table[plan(table, on)] ?? []) { const inMin = mins(t) + d * 1440 - at; if (inMin >= 0) out.push({ time: `${String(Math.floor(mins(t) / 60) % 24).padStart(2, '0')}:${t.slice(-2)}`, inMin, on }); }
  }
  return out.sort((a, b) => a.inMin - b.inMin).slice(0, count);
}
const byHour = (list) => Object.entries(Object.groupBy(list, (t) => t.slice(0, 2))).sort(([a], [b]) => a - b); // [['06', ['06:40']], …]
const dayName = (on, today) => on === today ? 'bugün' : Date.parse(on) - Date.parse(today) === 864e5 ? 'yarın' : new Date(on).toLocaleDateString('tr', { weekday: 'long', timeZone: 'UTC' });
const wait = ({ inMin: m, on }, today) => m === 0 ? 'şimdi kalkıyor' : m < 60 ? `${m} dakika sonra` : on > today ? `${dayName(on, today)}, ilk sefer` : `${Math.floor(m / 60)} saat${m % 60 ? ` ${m % 60} dakika` : ''} sonra`;
function board(table, first, now) { // rows of the day the next one belongs to: after the last boat that is tomorrow, at 00:05 still yesterday
  const [day, clock] = now.split(' '), at = mins(clock) + (Date.parse(day) - Date.parse(first.on)) / 6e4;
  return byHour(table[plan(table, first.on)]).map(([h, list]) => `<tr><th scope="row">${String(h % 24).padStart(2, '0')}</th><td>${list.map((t) =>
    `<span class="${mins(t) < at ? 'gecti' : mins(t) === at + first.inMin ? 'ilk' : ''}">${t.slice(-2)}</span>`).join('')}</td></tr>`).join('');
}
```
```css
.sefer{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}.sefer th{width:3.2rem;text-align:left;font-weight:700;padding:9px 0;vertical-align:top}.sefer td{padding:9px 0}.sefer tr{border-top:1px solid var(--line)}
.sefer td span{display:inline-block;min-width:2.6rem}.sefer .gecti{color:var(--muted)}.sefer .ilk{font-weight:700;color:var(--accent);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:3px}
```

- **The next departure as large as the screen allows** (88 px on a phone), under it "35 dakika sonra" and the two after it. No hero picture above; it is the hero.
- **The day as hours and minutes,** the old board at a stop: hour at the left, minutes beside it. Twenty-three departures fit about one phone screen; as a list of cards they take two or three. What has gone is pale,
  the next one underlined, not only coloured.
- "Bugün, hafta içi" over the board, from `plan()`: holidays run another table, and the page knows it before the visitor asks. The other days stay one tap away.
- Clock of the place, sent by the server or taken with `timeZone: 'Europe/Istanbul'`; the phone's own is wrong for a guest who hasn't landed yet. Count again every minute and when the tab comes back.
- A cancelled one stays, struck through, with the reason; today's change stands above the big time. How sure the page is in one line: "Rüzgârda sefer kalkmayabilir: 0232 …".

## Paying in instalments (taksit)

"12 aya varan taksit" says neither what a month costs nor what it costs in all. Four rows say both.

```html
<fieldset class="ode"><legend>Kartla nasıl ödensin?</legend><div id="taksitler"></div></fieldset>
```
```css
.ode{border:0;padding:0;margin:20px 0 0}.ode legend{font-weight:650;padding:0;margin-bottom:4px}.ode label{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:0 12px;min-height:56px;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
.ode input{width:22px;height:22px;margin:0;accent-color:var(--accent)}.ode b,.ode span{font-variant-numeric:tabular-nums}.ode b{text-align:right}.ode small{display:block;color:var(--muted);font-size:.9375rem;font-weight:400}
```
```js
// kuruş everywhere. plans: [{ n: 3, rate: 0 }, { n: 6, rate: .08 }]: rate is what the bank adds to the whole, from the shop's own contract
function instalments(price, plans) {
  return [{ n: 1, rate: 0 }, ...plans.filter((p) => p.n > 1)].sort((a, b) => a.n - b.n).map(({ n, rate }) => {
    const total = Math.round(price * (1 + rate)), each = Math.floor(total / n), first = total - each * (n - 1); // the odd kuruş go into the first one, so the sum is right
    return { n, total, each, first, extra: total - price };
  });
}
const money = (k) => '₺' + (k / 100).toLocaleString('tr-TR', k % 100 ? { minimumFractionDigits: 2 } : {});
const free = (rows) => rows.filter((r) => r.n > 1 && !r.extra).at(-1); // the longest that costs nothing more: the only one worth a line beside the price
const row = (r) => `<label><input type="radio" name="taksit" value="${r.n}" ${r.n === 1 ? 'checked' : ''}><span>${r.n === 1 ? 'Tek çekim' : `${r.n} taksit`}<small>${r.n === 1 ? '' : r.first === r.each ? `ayda ${money(r.each)}` : `ilk ay ${money(r.first)}, sonra ${money(r.each)}`}</small></span><b>${money(r.total)}<small>${r.extra ? `${money(r.extra)} fazla` : r.n > 1 ? 'fark yok' : ''}</small></b></label>`;
```

- **Both numbers in every row:** what is paid a month, and in all with the difference in words, "₺1.476 fazla" or "fark yok". A monthly sum alone hides the price.
- "Tek çekim" is chosen at the start, never the longest plan. The button repeats the choice: "₺19.926 öde, 6 taksit".
- Beside the price on the product page one line, only from `free()`: "3 taksit yapılır, fark alınmaz: ayda ₺6.150". Nothing when there is none.
- What is charged is what the payment company answers, not this calculation: ask it for the rows where it can give them, and keep the function for a plain price list.
- How many months may be offered for which goods is set by rules that change (phones, jewellery, food): the bank or the payment company tells the shop, not this file.

## An event page: before, full, called off, over

A workshop, a concert, an open day. Choosing a date and a place: "A course or a tour" above. This is what the page says on each day of its life; most are written for one.

```js
// e: { start: '2027-01-16T14:00+03:00', end, seats, sold, held?: seats in somebody's open payment page, closes?: hours before the start, off?: 'iptal' | 'ertelendi' }
function eventState(e, now) {
  const h = 36e5, t = +new Date(now), start = +new Date(e.start), end = +new Date(e.end), left = Math.max(0, e.seats - e.sold - (e.held ?? 0));
  if (e.off) return { is: e.off, left: 0, buy: false };
  if (t >= end) return { is: 'bitti', left: 0, buy: false }; if (t >= start) return { is: 'sürüyor', left, buy: false };
  if (t >= start - (e.closes ?? 0) * h) return { is: 'kayıt kapandı', left, buy: false };
  if (!left) return { is: e.sold < e.seats ? 'son yerler ödemede' : 'doldu', left, buy: false };
  return { is: 'açık', left, buy: true, few: left <= Math.max(3, Math.round(e.seats * .2)) && left <= e.seats / 2 }; // "son 3 yer" of three empty ones is no news
}
const byTime = (list, now) => { // what is coming, nearest first; what is over, newest first
  const on = list.filter((e) => new Date(e.end) > new Date(now)), over = list.filter((e) => !on.includes(e)), at = (e) => +new Date(e.start);
  return { coming: on.sort((a, b) => at(a) - at(b)), over: over.sort((a, b) => at(b) - at(a)) };
};
```

| State | The title line | The button |
| --- | --- | --- |
| açık | "9 Ocak Cumartesi, 14:00-17:00"; below, "Son 2 yer" | "Yer ayırt, ₺1.250" |
| son yerler ödemede | "Son yerler şu an ödeniyor, on dakika sonra yeniden bakın" | "Yer açılırsa haber verin" |
| doldu | "Doldu. Sonraki: 6 Şubat" | "Yer açılırsa haber verin" |
| kayıt kapandı | "Kayıt kapandı. Yer var mı diye arayın" | the phone number |
| sürüyor | "Şu an sürüyor, 17:00'ye kadar" | directions, if one can still walk in |
| iptal, ertelendi | that word first, then why in one sentence and what happens to the money | "Paramı geri al" or the new day |
| bitti | what it was like: two photos, how many came | the next one |

- **Called off stays on the page,** struck through in the list. A page that vanishes sends people to a locked door. Whoever booked is written to; the page alone reaches nobody.
- The day with its weekday, start and end, in the event's own time zone. "Kapı 19:30, konser 20:30" when the two differ.
- Beside the price what is in it, and the small worries: age, step-free or not, parking, what to bring, until when it can be cancelled.
- After booking: "Takvime ekle" (an .ics file with the address in it) and one message the day before.
- For search, `Event` data with `eventStatus` (`EventCancelled`, `EventPostponed`), from the same record as the page.
- The address stays after the day, with "bitti" and the next one.

## Is this certificate real?

An employer holds a paper and doubts it. One field, one answer; no account, no "Sorgulama Portalı".

```js
const SET = '23456789ABCDEFGHJKMNPRSTVWXYZ', LOOKS = { 0: 'D', O: 'D', Q: 'D', 1: '7', I: 'J', İ: 'J', L: 'J', U: 'V' }; // 29 signs, none that are taken for each other on paper
const mark = (body) => SET[[...body].reduce((s, c, i) => s + SET.indexOf(c) * (i + 1), 0) % 29]; // 29 is prime: one wrong sign or two swapped neighbours never fit
const newCode = (bytes) => { const b = [...bytes].map((n) => SET[n % 29]).join(''); return (b + mark(b)).replace(/.{4}(?=.)/g, '$&-'); }; // bytes: crypto.getRandomValues(new Uint8Array(11)), on the server. Never a running number
function readCode(typed) { // what people type, or the whole address behind the QR
  const raw = (typed.match(/[?&]k=([^&#]+)/)?.[1] ?? typed).toUpperCase().replace(/[^\p{L}\d]/gu, ''), odd = [...raw].find((c) => !SET.includes(c));
  if (!raw) return { error: 'Kodu yazın. Belgenin sağ altında, 12 harf ve rakam.' };
  if (odd) return { error: `Kodlarda ${odd} kullanılmaz${LOOKS[odd] ? `, ${LOOKS[odd]} olabilir mi?` : '.'}` };
  if (raw.length !== 12) return { error: `Kod 12 harf ve rakam, siz ${raw.length} yazdınız.` };
  return mark(raw.slice(0, 11)) === raw[11] ? { code: raw } : { error: 'Bir harf ya da rakam yanlış. Belgedekiyle karşılaştırın.' };
}
function answer(doc, today) { // doc: { name, what, hours, on, until?, cancelled? } or null
  if (!doc) return { is: 'yok', says: 'Bu kodla verilmiş belgemiz yok' };
  if (doc.cancelled) return { is: 'iptal', says: 'Bu belge iptal edildi', day: doc.cancelled };
  return doc.until && doc.until < today ? { is: 'süresi doldu', says: 'Belge gerçek, süresi doldu', day: doc.until } : { is: 'geçerli', says: 'Belge geçerli' };
}
```

- **The answer as a sentence, large,** then what must match the paper: whose, what for, how many hours, which day, until when. Under it: "Elinizdeki kâğıtta ad ya da tarih farklıysa belge değiştirilmiş olabilir", and whom to ask.
- "Süresi doldu" and "iptal edildi" are answers of their own, with the day. "Geçersiz" for all three makes a liar of an honest person.
- **The QR on the paper opens this page with the code in it,** and the answer is there without a tap. Under the QR the address and the code in print, in groups of four: scanners fail, copies get pale.
- A typing slip is told apart from "yok" before the server is asked: `mark()` notices every single wrong sign and every two swapped neighbours.
- No search by name, no list, no number that counts up: `?k=1042` shows everybody's papers to whoever adds one. Code from random bytes, a few tries a minute from one address, the page out of the search engines (`noindex`).
- The page shows no more than the paper does: no identity number, birth date, mark or photo. Who may show what for how long: whoever answers for personal data in that business.

## The tenth coffee is free (damga kartı, puan)

"1.240 puanınız var" tells nobody anything. The card in the wallet does: what is left, in cups, haircuts or car washes.

```html
<section class="kart"><h2></h2><p></p><ol class="damga"></ol></section>
<style>
  .damga { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(6px, 2vw, 12px); }
  .damga li { aspect-ratio: 1; border: 2px solid var(--line); border-radius: 50%; display: grid; place-items: center; }
  .damga .var { border-color: transparent; } .damga svg { width: 100%; rotate: var(--r, 0deg); } .damga .son { color: var(--accent); border: 3px solid; }
</style>
```
```js
// stamps: ISO days, oldest first; size: how many bring the present; used: presents taken. What is over goes on to the next card
function draw(el, stamps, size, used = 0) {
  const on = stamps.slice(used * size, (used + 1) * size), left = size - on.length, day = (d) => new Date(d + 'T12:00').toLocaleDateString('tr', { day: 'numeric', month: 'long' });
  el.querySelector('h2').textContent = !left ? 'Bu kahve bizden' : `${left} kahve daha, sonraki bizden`;
  el.querySelector('p').textContent = !left ? 'Kasada söylemeniz yeter.' : on.length ? `Son damga ${day(on.at(-1))}.` : 'İlk damga bir sonraki kahvede.';
  el.querySelector('ol').innerHTML = Array.from({ length: size + 1 }, (_, i) => i === size ? `<li class="son" aria-label="bizden">${mark(0)}</li>` : on[i] ? `<li class="var" aria-label="${day(on[i])}">${mark(i)}</li>` : `<li aria-label="boş">${i + 1}</li>`).join('');
}
```

- `mark(i)` is the shop's own stamp as line art in `currentColor`: a cup, a comb. No two presses are alike: turn (−18 to 17°)
  and ink (.7 to .95) come from `i`, the same on every visit.
- The heading is what is left. An end date, if any, stands on the card from the first day.
- No app, no password: the phone number at the till, or a code that opens the card. The till stamps in one tap, with "Geri al".

## Subscription: the box that comes every week

Vegetables, coffee, flowers, water. What people come back to the page for is not the plan but one date: "I'm away that week."

```js
// sub: { first: '2026-12-03', weeks: 1|2|4, price (kuruş), skip: ['2026-12-31'], pause?: { from, until? }, ends?: '2027-02-01' }. Days as text: no clock, no time zone
function deliveries(sub, today, { show = 4, notice = 2 } = {}) { // notice: until how many days before a box can still be changed
  const day = 864e5, at = (d) => Date.parse(d), text = (t) => new Date(t).toISOString().slice(0, 10), step = sub.weeks * 7 * day, out = [];
  let t = at(sub.first); if (t < at(today)) t += Math.ceil((at(today) - t) / step) * step; // the rhythm stays: a skipped box moves nothing
  for (let coming = 0, i = 0; coming < show && i < 60; i++, t += step) {
    const on = text(t); if (sub.ends && on >= sub.ends) break;
    const away = sub.pause && on >= sub.pause.from && (!sub.pause.until || on < sub.pause.until); if (away && !sub.pause.until) break; // no day to come back: nothing to promise
    const state = sub.skip?.includes(on) ? 'atlandı' : away ? 'ara' : 'gelecek', changeBy = text(t - notice * day);
    out.push({ on, state, changeBy, open: today <= changeBy, pay: state === 'gelecek' ? sub.price : 0 }); if (state === 'gelecek') coming++;
  }
  return out;
}
```

- **The title is the next box:** "Koliniz yarın geliyor". Under it until when it can still be changed, as a day ("salı akşamına kadar"), and once that has passed
  what is left to do: the phone number.
- **The coming boxes as dates, each with "Atla".** One tap, no question why; the line stays, struck through, "Atladınız, ücret alınmaz", with "Geri al".
- Skipping moves nothing: the box after it comes on its own day. A pause asks for the day it ends; without one the page promises no date.
- What is paid stands at every date, and when: "Ücret, koli yola çıkınca alınır". A new price is announced before the last day on which that box can be changed.
- **"Aboneliği bitir" stands beside the others, same size.** One page says which box is the last and what comes back, one button ends it, a message confirms it.
  Offer the pause once, there, as a second button; no "Emin misiniz?" chain, no phone call to make.
- Before signing up, in one place: price of one box, how often, first day, how to stop. "İstediğiniz zaman bırakın" only if this page does it.
- What the law asks of subscriptions (renewal, notice, refund): their lawyer, before launch.

## A form in a dialog, closed by mistake

Back on the phone, Esc, a tap beside it: three ways to lose a half-written form. "Emin misiniz?" punishes everybody who meant it. Close at once, keep the words, offer the way back.

```html
<p class="duruyor" id="duruyor" role="status" data-text="Yazdıklarınız duruyor." hidden><span></span> <button type="button">Forma dön</button></p>
```
```css
.duruyor:not([hidden]) { position: fixed; inset: auto 16px max(16px, env(safe-area-inset-bottom)); z-index: 5; display: flex; justify-content: space-between; align-items: center; gap: 12px;
  margin: 0; padding: 8px 8px 8px 16px; background: var(--ink); color: #fff; border-radius: 8px; }
.duruyor button { min-height: 44px; padding: 0 14px; border: 1px solid currentColor; border-radius: 6px; background: none; color: inherit; font: inherit; font-weight: 650; }
```
```js
// A dialog that holds a form: closing never asks and never loses. The words stay in the form; a strip says so and opens it again.
function keepTyped(dialog, strip) { // strip: <p hidden role="status"><span></span> <button type="button">Forma dön</button></p>, outside the dialog
  const form = dialog.querySelector('form'), [text, back] = [strip.querySelector('span'), strip.querySelector('button')]; let sent = false;
  const typed = () => [...form.elements].some((f) => f.type === 'checkbox' || f.type === 'radio' ? f.checked !== f.defaultChecked
    : f.tagName === 'SELECT' ? [...f.options].some((o, i) => o.selected !== (o.defaultSelected || (!f.multiple && i === 0 && ![...f.options].some((x) => x.defaultSelected)))) : 'defaultValue' in f && f.type !== 'hidden' && f.value !== f.defaultValue);
  form.addEventListener('submit', () => { sent = true; }); form.addEventListener('input', () => { sent = false; });
  dialog.addEventListener('close', () => { strip.hidden = sent || !typed(); text.textContent = strip.hidden ? '' : strip.dataset.text; });
  back.addEventListener('click', () => { strip.hidden = true; dialog.showModal(); (form.querySelector(':user-invalid') ?? [...form.elements].findLast((f) => f.value && f.type !== 'hidden' && /^(INPUT|TEXTAREA)$/.test(f.tagName)))?.focus(); });
  return { clear: () => { form.reset(); strip.hidden = true; } }; // after the server said yes, or on "Yazdıklarımı sil"
}
```

- `const f = keepTyped(document.getElementById('yeni'), document.getElementById('duruyor'))`; with `backCloses(dialog)` (`assets/back-closes.js`) for the phone's Back. Call `f.clear()` when the server has said yes.
- "Forma dön" lands in the field where the writing stopped, or in the one that was wrong.
- If the way back must survive a closed tab: `draft()` in "The owner adds from the phone". Not for passwords, card or health data.
- Ask only where closing itself destroys something: a recording, a running upload. Then the buttons say what happens: "Kaydı sil", "Kayda dön".

## Junk through the form, without "Ben robot değilim"

Every open form gets it sooner or later. Picking traffic lights keeps out the customer on an old phone as well; much of the junk gives itself away
without anybody having to do anything.

```html
<div class="trap" aria-hidden="true"><label>Bu alanı boş bırakın <input name="ikinci_adres" tabindex="-1" autocomplete="off"></label></div>
<input type="hidden" name="acildi" value=""> <!-- the server writes the time here, signed -->
```
```css
.trap { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } /* not display: none: many programs skip those fields */
```
```js
// on the server. msg: { text, name, trap, seconds: since the page was opened, same: how often this text came in the last days }
function junk({ text = '', name = '', trap = '', seconds = 60, same = 0 }) {
  const why = [], links = (text.match(/https?:\/\/|www\.|\[url/gi) ?? []).length, letters = [...text].filter((c) => /\p{L}/u.test(c)), foreign = letters.filter((c) => !/\p{Script=Latin}/u.test(c)).length;
  if (trap.trim()) why.push([3, 'gizli alan dolu']); if (seconds < 3) why.push([2, `${seconds} saniyede gönderildi`]);
  if (links > 1) why.push([2, `${links} bağlantı`]); else if (links) why.push([1, 'bağlantı var']);
  if (letters.length > 20 && foreign / letters.length > .5) why.push([1, 'başka alfabe']); if (same > 2) why.push([2, `aynı metin ${same} kez geldi`]);
  if (/\b(seo|backlink|casino|crypto|bitcoin|viagra|guest post|ranking)\b/i.test(text)) why.push([1, 'reklam sözü']); if (/https?:|www\./i.test(name)) why.push([3, 'adında bağlantı']);
  const points = why.reduce((t, [p]) => t + p, 0); return { to: points >= 3 ? 'supheli' : 'gelen', points, why: why.map(([, w]) => w) };
}
```

- **Nothing is thrown away.** From three points it goes into "Şüpheli", with the reasons, no ring on the phone; a real customer among them is found, and one tap
  moves it to the inbox. The sender sees the same "Mesajınız ulaştı" either way.
- One sign alone is never enough, except the trap: fast typists exist (autofill), Arabic-speaking guests write in Arabic, a customer sends the link of a photo.
- The trap has an ordinary name, no `email` or `url` in it, or the browser fills it for honest people. It is out of the Tab order and unread by screen readers.
- At most five messages in an hour from one address (server), and a size limit. That stops the flood; the points stop the trickle.
- Only if that isn't enough: a check that asks nothing of most people, and then name it in the privacy text, because it hands the visitor to another company.

## After sending: the page that says it worked

Usually a green tick and "Teşekkürler!". But this is where people take a screenshot, look for the
address, and notice the wrong phone number. Design it like a page, not a message.

```html
<main class="done">
  <h1>Çarşamba 14:30’da bekliyoruz</h1>
  <p>Onayı 05•• ••• 41 27 numarasına mesajla gönderdik. Numara yanlışsa <a href="/randevu/7f3a/duzelt">düzeltin</a>.</p>
  <dl><dt>Ne</dt><dd>Fren bakımı, yaklaşık 1 saat</dd><dt>Nerede</dt><dd>Sanayi Sitesi 4. Blok No 12 <a href="https://…">Yol tarifi</a></dd><dt>Tutar</dt><dd>₺1.450, iş bitince ödenir</dd></dl>
  <h2>Gelirken</h2>
  <p>Ruhsatı getirin. Aracı saat 14:15’ten sonra bırakabilirsiniz.</p>
  <p><a href="/randevu/7f3a.ics">Takvime ekle</a> <a href="/randevu/7f3a/degistir">Saati değiştir</a> <a href="/randevu/7f3a/iptal">İptal et</a></p>
</main>
```
```js
// The text of an .ics file, the standard calendar format (try it on a real phone before launch). Send it from the server as text/calendar; charset=utf-8.
function ics({ id, title, start, end, place, note }) { // start: new Date('2026-12-30T14:30+03:00')
  const at = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), esc = (s = '') => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const fold = (line) => { let out = '', n = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += ch; n += b; } return out; }; // 75 bytes a line, and ş is two
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//randevu//TR', 'BEGIN:VEVENT', `UID:${id}`, `DTSTAMP:${at(new Date())}`, `DTSTART:${at(start)}`, `DTEND:${at(end)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, `DESCRIPTION:${esc(note)}`, 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
```

- **The heading is the result,** in their own facts: the day, the amount, the delivery date. For a
  plain message: who answers and by when ("Elif Hanım yarın 12:00’ye kadar arar"). Promise only what is kept.
- Its own address, reached by a redirect after the POST: refreshing doesn't send again, and the
  link in the e-mail opens the same page. The address can't be guessed (no `/siparis/4822`).
- Changing and cancelling live here, or they become phone calls. No newsletter box, no "bizi
  takip edin", no confetti over the address.
- Payment not yet confirmed is its own state: "Ödemeniz bankada bekliyor", never the success page.
- Conversion counting only behind consent, and once per order, not per refresh.

## When the link is shared

A small firm's link is passed on in WhatsApp, and there a bare address looks like
spam. The card is a design of its own: 1200 × 630, seen about 300 px wide.

`node scripts/share.mjs <url>` shoots it from the page (class `share` on `<html>`, so CSS can compose it),
keeps it small enough, and prints the tags for `<head>`. It names big words that are cut on the card. Look at `og-small.jpg`, not at the big one: a consent bar gets into the picture too.

```css
html.share :is(header nav, .cta, footer, .bar, #cerez) { display: none; } html.share h1 { font-size: 96px; }  /* one line of words, one picture */
```

- One fact and the thing itself: the headline, the drawing or photo, the name. No button, no menu, no
  address list: nobody can press or read them there. Text under 56 px is lost.
- A drawing measured by script was measured before `share` was set: draw it again then, or half the card stays empty.
- **A page people send on its own has its own card:** a flat ("3+1, 118 m², ₺7,4 milyon"), a course date, a
  product. The server fills title and picture; one card for the whole site says nothing.
- `og:title` is a sentence to a person, up to ~60 characters; `og:description` answers the next question
  (price, day, district).
- The picture's address is absolute (https) and open without a sign-in; JPEG or PNG, not SVG. WhatsApp's
  own page asks for under 600 KB, others report trouble over 300.
- Chats keep the first card they saw. After a change give the picture a new file name.
- Check: send the link to yourself on a phone before launch. Icon for the tab: an SVG drawn for 16 px, one
  shape in the direction's colour, not the shrunken logo.

## Which day will it arrive?

"2-4 iş günü" makes the customer count, across a weekend, a holiday and the shop's own closing hour. They want a day.

```js
const FIXED = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29']; // Turkey's holidays with a fixed date; Ramazan and Kurban move: put them into `closed` from the official list, every year
// shop: { cut: '16:00', open: [1, 2, 3, 4, 5], carrier: [1, 2, 3, 4, 5, 6], road: [1, 2], closed: ['2027-03-09'] }; 0 = Pazar; road: working days of the carrier, shortest and longest; make: the shop's working days to make it
function arrives(shop, make = 0, now = new Date()) {
  const [today, hour] = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Istanbul', dateStyle: 'short', timeStyle: 'short' }).format(now).split(' ');
  const on = (d, week) => week.includes(new Date(`${d}T00:00Z`).getUTCDay()) && !FIXED.includes(d.slice(5)) && !shop.closed?.includes(d), after = (d) => new Date(Date.parse(`${d}T00:00Z`) + 864e5).toISOString().slice(0, 10);
  const walk = (d, n, week) => { for (let i = 0; n > 0; i++) { if (i > 999) throw new Error('no open day in the settings'); d = after(d); if (on(d, week)) n--; } return d; }; // an empty week would freeze the page
  let ships = today; if (!on(today, shop.open) || !shop.cut || hour >= shop.cut) ships = walk(today, 1, shop.open); // too late, closed, or no `cut` known: the next day the shop works
  ships = walk(ships, make, shop.open);
  const [from, to] = shop.road.map((n) => walk(ships, n, shop.carrier));
  const say = (d) => new Intl.DateTimeFormat('tr', { timeZone: 'UTC', day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(`${d}T00:00Z`));
  return { ships, from, to, text: from === to ? say(to) : `${say(from)} ile ${say(to)} arası`, today: ships === today && !make };
}
```

- **On the product page, under the button:** "2 Ocak Cumartesi ile 4 Ocak Pazartesi arası". The same sentence in the basket (the slowest
  line decides), in the mail, in "Siparişim nerede?". One function, or they differ.
- "Bugün 16:00'ya kadar verirseniz bugün yola çıkar" only while `today` is true, and computed on the server. No ticking countdown.
- Shop and carrier have different weeks: many carriers deliver on Saturday, few shops pack on it. Ask both.
- `road` comes from the last months' parcels to that region, not from the carrier's brochure. The longer one is the promise.
- In Turkey goods arrive within 30 days at the latest, and "stokta kalmadı" is no excuse (Mesafeli Sözleşmeler Yönetmeliği art. 16, read in
  summary): `make` and `road` together stay under it, or it is truly made to the customer's wish.
- Made to order adds `make` ("Yaptır, 3 hafta" is 15 working days, a day at the end of it, not "about").
- **The customer's yes starts the clock** (proof, sample, drawing): `arrives(shop, 6, approvedAt)`, and before that two days, not one: "Prova 4 Ocak'ta gelir. Aynı gün onaylarsanız 12 Ocak Salı hazır". Each day they wait moves it, and the page says so.
- **A workshop with a queue, collected at the door** (quilts, shoes, frames): `arrives({ ...shop, road: [0, 0] }, ahead + mine)`, `ahead` the working days of the jobs before it. Say both: "11 Ocak
  Pazartesi biter. Önünüzde 4 yorgan var, sizinki 3 iş günü sürer". The owner changes one number a day; if it is older than two days, show no date but the phone.
- It gets later than said: a message before that day, with the new one. A holiday that closes the shop: the notice says the same day ("A notice that takes itself down").

## Which day does the van come? (carpet washing, water, repairs)

The van goes to one side of town every day, to the other on Tuesdays and Fridays, and what it fetches also comes back on such a day.

```js
// routes: [{ places: ['Hendek', 'Akyazı'], days: [2, 5] }], 0 = Pazar; take(month): days the work lasts, Sundays too; FIXED as in "Which day will it arrive?"
function van(routes, place, { take = () => 0, cut = '09:00', closed = [] } = {}, now = new Date(), count = 3) {
  const route = routes.find((r) => r.places.includes(place)); if (!route) return []; // not served: say so
  const [today, hour] = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Istanbul', dateStyle: 'short', timeStyle: 'short' }).format(now).split(' ');
  const plus = (d, n) => new Date(Date.parse(`${d}T00:00Z`) + n * 864e5).toISOString().slice(0, 10), goes = (d) => route.days.includes(new Date(`${d}T00:00Z`).getUTCDay()) && !FIXED.includes(d.slice(5)) && !closed.includes(d);
  const first = (d) => { for (let i = 0; i < 99; i++, d = plus(d, 1)) if (goes(d)) return d; throw new Error('the van never goes there'); };
  const say = (d) => new Intl.DateTimeFormat('tr', { timeZone: 'UTC', day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(`${d}T00:00Z`)), out = [];
  for (let d = hour < cut ? today : plus(today, 1); out.length < count; d = plus(out.at(-1).comes, 1)) { const comes = first(d), back = first(plus(comes, take(+comes.slice(5, 7)))); out.push({ comes, back, text: `${say(comes)} alırız, ${say(back)} getiririz` }); }
  return out;
}
```

- First only "Nereden alalım?", then the next three days as buttons with both dates, the first one chosen.
- Drawn: a strip of days, per route one bar from "alırız" to "döner", the days one can still choose visible on top of it.
- Summer and winter differ (`take: (m) => m > 5 && m < 9 ? 3 : 5`). Ask the owner whether his "5 gün" counts Sundays.
- The hour is a range the driver keeps, with a message on setting off. "Evde yokuz" is answered before the day: a neighbour, the shop.

## "Siparişim nerede?"

A call well known to every shop, a workshop, a tailor, a laboratory. The page behind the link in the
message answers it without a sign-in, in one sentence: where it is, when it comes, what to do if not.

```js
// steps in order: [{ key: 'hazir', done: 'Hazırlandı', now: 'Hazırlanıyor' }, …]; at: { hazir: '2026-12-29T10:20+03:00' } the ones that happened; due: 'YYYY-MM-DD'
const gun = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'Europe/Istanbul' }), iso = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d);
function whereIsIt(steps, at, due, now = new Date()) {
  const last = steps.findLastIndex((s) => at[s.key]), over = last === steps.length - 1;
  const days = Math.round((Date.parse(due) - Date.parse(iso(now))) / 864e5), when = days === 0 ? 'bugün' : days === 1 ? 'yarın' : gun.format(new Date(`${due}T12:00:00+03:00`));
  return {
    title: over ? `${steps[last].done}: ${gun.format(new Date(at[steps[last].key]))}` : days < 0 ? `Gecikti, ${-days} gün oldu` : `${steps[last + 1].now}, ${when} elinizde`,
    late: !over && days < 0, // then a person writes the reason and the new day; never a new guess by itself
    steps: steps.map((s, i) => ({ text: i <= last ? s.done : i === last + 1 ? s.now : s.done, state: i <= last ? 'done' : i === last + 1 ? 'now' : 'next', at: at[s.key] })), // a skipped step counts as done
  };
}
```

- **The title is the answer,** not "Sipariş #4821 detayı". Below it the steps with their times, vertical, the
  current one larger; then what is in it, the address, and one person to call.
- The customer's words: "Kargoya verildi", not "Transfer merkezinde işlem gördü". Three to five steps.
- Give the day, not "3-5 iş günü". If you can't know it yet, say what it depends on ("Parça gelince
  arıyoruz, en geç cuma").
- **Late is said first by you,** with the reason and the new day, before the customer opens the page.
- What can still be changed says until when: "Adresi bugün 16:00'ya kadar değiştirebilirsiniz."
- `noindex`. The address of the page can't be guessed, and it shows only the first name and the district: links get forwarded.
- A message at each real change with this link; none for steps nobody waits for.

## Sending something back ("iade", "değişim")

It is read before buying too: a shop that explains it plainly looks safe. It opens from the
order itself, not from a form that asks for the order number again.

```js
// order: { delivered: '2026-12-20' | null, paid (kuruş, for the goods, after discounts), lines: [{ id, qty, price, back: 0, final?: 'reason' }] }; days: what the shop grants, never under the law
function returnable(order, days, now = new Date()) {
  if (!order.delivered) return { state: 'coming', lines: [] };
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d), last = new Date(Date.parse(order.delivered) + days * 864e5).toISOString().slice(0, 10);
  if (day(now) > last) return { state: 'over', last, lines: [] };
  return { state: 'open', last, lines: order.lines.map((l) => ({ id: l.id, max: l.final ? 0 : l.qty - (l.back ?? 0), why: l.final ?? (l.qty === (l.back ?? 0) ? 'Zaten iade edildi' : '') })) };
}
// pick: { id: how many }. A discount is spread over the lines; however many parcels it comes back in, the refunds add up to what was paid
function refund(order, pick) {
  const all = order.lines.reduce((t, l) => t + l.qty * l.price, 0), back = (extra) => order.lines.reduce((t, l) => t + ((l.back ?? 0) + (extra[l.id] ?? 0)) * l.price, 0);
  return Math.round(order.paid * back(pick) / all) - Math.round(order.paid * back({}) / all);
}
const paidFor = (order, line) => Math.round(order.paid * line.price / order.lines.reduce((t, l) => t + l.qty * l.price, 0)); // one piece, its share of the discount taken off
```

- **One screen, three questions:** which ones (picture, name, how many; bought one: a tick, no counter), why (five
  short reasons in the customer's words: "Küçük geldi", "Kırık çıktı", "Vazgeçtim"), money or exchange. The last two
  open under each chosen line: the shirt is too small, the socks are torn. No "please describe in detail".
- "Kırık çıktı" asks for a photo and changes the answer: nothing to pay, a new one goes out now. "Küçük geldi" offers
  the next size, with its stock, before the refund.
- Before they send it: how much comes back, to which card, when, and who pays the parcel. The amount is `refund`, not
  the price on the shelf: with a discount they differ, and that is the quarrel. So each line shows what was paid for one
  (`paidFor`): "₺809,10 ödediniz (%10 indirimle)". With an exchange the bar says what is sent, not a sum of money.
- The last day is a date ("3 Ocak Pazar akşamına kadar"). What can't come back says why beside it, and said so before it was bought.
- Then: the parcel code large, where to drop it, what to put in the box; the same steps as "Siparişim nerede?" going
  the other way ("Bize ulaştı, 2 Ocak", "Paranız yatırıldı, 4 Ocak").
- **It was a present:** the parcel carries the order number and no price. With it the receiver changes size or colour without seeing an
  amount; money goes back only to the buyer. Say so on the card's back.
- `refund` is about the goods, delivery is separate: see below. What happens if a part return falls under the free limit is the shop's to say, before the order.
- The shop's side: a list by reason. Eight times "Küçük geldi" on one shoe is a line to add to its size table.
- **Selling to consumers in Turkey** (Mesafeli Sözleşmeler Yönetmeliği with Resmî Gazete 32909, in force since 1 January 2026; read in December 2026,
  art. 15-19 only in summary; the shop's lawyer has the last word):
  - 14 days from delivery, without a reason; the shop may give more, never less. Somebody who wasn't told about it has a year longer (art. 9, 10).
  - The way back costs the customer nothing with the carrier the shop names; if that one has no branch near them, it is collected (12/5).
  - Everything paid comes back, the delivery fee of the order too, in one sum, the same way it was paid, within 14 days (12). They send it within 14 days of saying so (13).
  - Not returnable, and said before buying: made to the customer's own wish, what spoils, opened hygiene goods, opened digital content (15).
    Phones and computers can come back again. A standard size sewn after the order may not count as "own wish": ask.
  - An exchange is the shop's offer beside this right, never instead of it.

## A letter now and then (bülten, kampanya izni)

"Bültenimize abone olun" promises nothing. Say what comes and how often: "Yeni hasat çıkınca yazarız, yılda üç dört kez."

```html
<form class="mektup" action="/mektup" method="post">
  <h2>Yeni hasat çıkınca yazalım mı?</h2><p>Yılda üç dört kez.</p>
  <label>Ad soyad <input name="ad" autocomplete="name" required></label>
  <label>E-posta <input name="eposta" type="email" data-tr="email" autocomplete="email" required></label>
  <label><input type="checkbox" name="izin" required> Yamaç Arıcılık bana kampanya ve haber e-postası gönderebilir.</label>
  <button>Bana da yazın</button> <small>Her mektupta vazgeçme bağlantısı var.</small>
</form>
```

- Never a box over the page. It stands where the wish arises: beside "Tükendi", after an order, at the end of an article.
- The last letter, shown: people see what they will get. No list yet: a WhatsApp channel or nothing beats a letter nobody writes.
- **In Turkey** (Ticari İletişim ve Ticari Elektronik İletiler Hakkında Yönetmelik, the text with the changes of 2020, read in December 2026; a later
  change wasn't found, the owner checks):
  - The yes is an act of its own with name and address, never ticked beforehand, never a condition for buying, and no message may be sent to ask for it (art. 7).
  - Within 24 hours a message says that it was given and how to take it back; within three working days it is entered in İYS, **or it counts as not given** (art. 7).
  - Every message offers the way out, on the same channel, easy and free; it takes effect within three working days (art. 9, 10).
  - Order, delivery, payment and booking notices need no such yes, but then they may not advertise anything (art. 6).
- Taken back in one press, without signing in and without "Neden gidiyorsunuz?" before it.

## E-mail the site sends

Order, appointment, password link: often the only design a customer sees twice. Start from
`assets/email.html` (one column, inline styles, light and dark).

- **The subject is the news:** "Siparişiniz yarın yola çıkıyor", not "Sipariş #4821 hakkında". The
  hidden first line adds what the subject lacks (amount, day), or the inbox shows menu text.
- One message, one button, and the button says where it goes. The facts are text, never inside an
  image: many people see the mail with pictures off.
- Real sender name, and an address that can be answered. "no-reply" throws away the customer
  who has just noticed a wrong address.
- System fonts, 16 px, 560 px wide. Skip web fonts, background pictures, flex and grid.
- Mail apps recolour in dark mode on their own: no logo with black text on a transparent ground,
  no colour that carries meaning alone.
- Security mails (code, new sign-in): the code in the text and large, how long it lasts, and
  "Siz istemediyseniz bir şey yapmanız gerekmez" only when that is true.
- Send a plain-text version too, and keep the HTML under ~100 KB (Gmail cuts the rest off).
- Check: delete the `<style>` block and all images; it must still read well at 375 px.

## Reading page (article, guide, news)

One 720 px column for everything is readable and looks like every blog. Keep the
text narrow and let the rest use the screen:

```css
.read { display: grid; font-size: 1.125rem; line-height: 1.65; /* 65ch must be counted in the body size */
  grid-template-columns: [full-start] minmax(20px, 1fr) [wide-start] minmax(0, 200px) [text-start] min(100% - 40px, 65ch) [text-end] minmax(0, 200px) [wide-end] minmax(20px, 1fr) [full-end]; }
.read > * { grid-column: text; min-width: 0; }
.read > :is(header, .wide) { grid-column: wide; }
.read > .full { grid-column: full; }
.read > :is(h2, h3) { margin-block: 2.2em .5em; }                 /* belongs to what follows */
@media (min-width: 1100px) { .read > .note { grid-column: text-end / wide-end; margin-inline-start: 32px; align-self: start; } } /* put it right after its paragraph */
```

- `wide`: the headline, pictures, comparison tables. `full`: one picture per
  article at most. A `.note` holds the source or the exception, so the sentence
  stays short; on a phone it follows its paragraph.
- Header: headline, a lead that already answers the question, who wrote or checked
  it and when it was last updated. No stock cover picture.
- A caption says what to see ("Doğru hafta ortadaki"), not what it is.
- Over ~1.500 words: a list of the `h2`s after the lead. End with the one next
  step, not with twelve related cards.

## More than one language

```html
<html lang="tr"> <!-- and on every page: -->
<link rel="alternate" hreflang="tr" href="https://example.com/odalar">
<link rel="alternate" hreflang="de" href="https://example.com/de/zimmer">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/rooms">

<nav aria-label="Dil"><ul class="dil">
  <li><a href="/odalar" lang="tr" hreflang="tr" aria-current="true">Türkçe</a></li>
  <li><a href="/de/zimmer" lang="de" hreflang="de">Deutsch</a></li>
  <li><a href="/ar/ghuraf" lang="ar" hreflang="ar" dir="rtl">العربية</a></li>
</ul></nav>
```

- **Each language in its own name,** visible in the header: someone who can't read the page can't
  look for "Dil". No flags: a flag is a country. Two or three as text, more in a menu.
- The switch opens **the same page**, not the home page. Not translated yet: leave that language
  out there, or say so; never a half-translated page.
- Suggest, don't redirect: a bar in the visitor's language ("Diese Seite gibt es auf Deutsch"),
  dismissed for good. Redirecting by country traps travellers and search engines.
- `lang` on `<html>` drives capitals (İ/I), hyphenation and the screen reader's voice. Dates,
  prices and plurals through `Intl` with that language; never glued sentences.
- **Room for longer words:** German and Russian run about a third longer. No fixed widths on
  buttons and nav; check the face has the letters (`check-fonts.py --chars "ЖЩӘ"`), Arabic needs
  its own face, a little larger, with no letter-spacing.
- **Right to left:** write `margin-inline`, `padding-inline`, `inset-inline`, `text-align: start` from
  the first day; then `dir="rtl"` turns the page. Arrows flip; logos, phone numbers and clocks don't.
  A skip link parked at `left: -9999px` makes the turned page scroll sideways by that much: hide it with
  `transform: translateY(-200%)`, and `none` on focus.
- The words are part of the design: headlines are rewritten per language, not translated.
- **The browser translates the page too,** also a site with one language: it swaps each text for a
  `<font>` element, in place. Three habits keep the page working: every `<option>` has a `value` (without
  one the translated text is sent, `verify.js` `optionValues`); `translate="no"` on brand, product code, address and
  anything to be copied; scripts write `el.textContent`, never a text node they kept (React: `stacks/react-next.md` §5).

Check before any translation exists: run `scripts/stretch.js` in the page at 375 and 1440. It makes
every text 35 % longer, mirrors the page and lists what this newly cuts, spills or pushes off the page; look at the screenshot
too, a margin on the wrong side isn't in the list.

## A notice that takes itself down (holiday, water cut, late deliveries)

"Kurban Bayramı'nda kapalıyız" in August says that nobody looks after the site. A notice has a first and a
last day from the moment it is written.

```html
<p class="notice" data-from="2026-12-31" data-until="2027-01-02" hidden><b>1-2 Ocak kapalıyız.</b> Verilen siparişler 4 Ocak Pazartesi yola çıkar. <button type="button" hidden>Kapat</button></p>
```
```js
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date()); // both days included, on the shop's calendar
document.querySelectorAll('.notice').forEach((n) => {
  const { from = '', until } = n.dataset, key = `duyuru:${until}:${n.firstElementChild.textContent}`, close = n.querySelector('button');
  let seen = false; try { seen = localStorage.getItem(key) === '1'; } catch {}
  n.hidden = !until || today < from || today > until || seen; // no last day: it isn't shown at all
  if (close) { close.hidden = false; close.onclick = () => { n.hidden = true; try { localStorage.setItem(key, '1'); } catch {} }; } // a new text is a new notice
});
```

- The server decides if it can (the same two dates), so that nothing jumps when it appears; the script is for
  static pages. One notice at a time.
- **What it means for the reader,** not the greeting: closed when, orders go out when, whom to call. "Bayramınız
  kutlu olsun" may follow; alone it is a banner nobody asked for.
- In the page's flow at the top, not fixed, not a pop-up. Quiet colour; the alert colour only when it stops them
  (road closed, no water).
- It also belongs where it bites: beside the delivery day, in the booking calendar as closed days, in "Şu an
  kapalı" (the `closed` list of "Contact"). One setting feeds all of them.
- In the panel: text, first day, last day (required), a preview.

## Who are you? ("Hakkımızda")

"1974'ten beri kalite ve güven" could stand on ten thousand sites. The years themselves, true to scale, with a bar for as long as each person stood at the bench: that belongs to one family.

```js
// facts: [{ year: 1974, says: 'Dedem Salih ilk torna tezgâhını aldı', who?: 'Salih', until?: 1998 }]: only what somebody can prove or remember
function years(facts, now, { height = 640, least = 44 } = {}) { // a line of years, true to scale, but no two entries closer than `least` px
  const list = [...facts].sort((a, b) => a.year - b.year), from = list[0].year, scale = height / Math.max(1, now - from); let last = -Infinity;
  const rows = list.map((f) => { const at = (f.year - from) * scale, y = Math.max(at, last + least); last = y; return { ...f, at: Math.round(at), y: Math.round(y), moved: y - at > 1, age: now - f.year }; }); // moved: a thin line leads from the entry to its year
  const people = list.filter((f) => f.who).map((f) => ({ who: f.who, top: Math.round((f.year - from) * scale), length: Math.round(((f.until ?? now) - f.year) * scale), here: !f.until }));
  let gap = [from, from]; for (let i = 1; i <= list.length; i++) { const a = list[i - 1].year, b = list[i]?.year ?? now; if (b - a > gap[1] - gap[0]) gap = [a, b]; }
  return { rows, people, height: Math.round(Math.max(height, last + least)), gap, says: now > from ? `${now - from} yıldır` : 'Bu yıl açtık' };
}
const draw = (r) => `<div class="omur" aria-hidden="true">${r.people.map((p, i) => `<i class="${p.here ? 'burada' : ''}" style="left:${i * 22}px;top:${p.top}px;height:${p.length}px"></i>`).join('')}<svg width="92" height="${r.height}">${r.rows.map((x) => `<path d="M68 ${x.at}h6L86 ${x.y}"/>`).join('')}</svg></div>
  <ol>${r.rows.map((x) => `<li style="top:${x.y}px"><b>${x.year}${x.who ? `, ${x.who}` : ''}</b> ${x.says}</li>`).join('')}</ol>`;
```
```css
.yillar { position: relative; } .yillar ol { list-style: none; margin: 0; padding: 0; } .yillar li { position: absolute; left: 92px; right: 0; transform: translateY(-.68em); } .yillar b { display: block; font-variant-numeric: tabular-nums; }
.omur, .omur svg { position: absolute; inset: 0 auto auto 0; overflow: visible; } .omur path { fill: none; stroke: currentColor; } .omur i { position: absolute; border-left: 10px solid; } .omur .burada { color: var(--accent); }
```

- `const r = years(facts, 2026)`, then `box.style.height = r.height + 'px'; box.innerHTML = draw(r)` on `<div class="yillar">`. Better still on the server: it is text, and search reads it.
- **Ask for sentences only they can say:** what was bought first and how it was paid, who was against it, the worst year, what they still have from then. "Dedem üç ay konuşmadı" is worth more than "vizyonumuz".
- Empty stretches stay empty. Where nothing happened for fourteen years, the gap says so; squeezing it is a company brochure.
- **Every year is checked or left out.** Ask for the paper: the register entry, a photo with a date, the first invoice. Not known exactly: "1970'lerin başı", no invented day.
- The people who are there today in the accent colour. Who died is not a bar that stops with a date of death; "bıraktı" is enough, and the family reads it first.
- Young business: two years are a story too, in months. No history at all: then this page is who opens the door, one photo, one sentence, the phone number.
- `least` is the height of your longest entry at 375 px plus a little, or two close years overlap. Look at it on the phone with the real sentences.

## Contact: where, when, open now

"Açık" typed by hand is wrong every evening. Compute it on the shop's clock (a
visitor abroad sees the same), with holidays, and redraw every minute:

```js
const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const place = (d) => { // the shop's clock, not the visitor's
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};
const spans = (h) => (!h ? [] : Array.isArray(h[0]) ? h : [h]); // one stretch, or several with a break between: [['08:30', '12:30'], ['13:30', '19:00']]
function openText(hours, closed = [], now = new Date()) {
  const { date, time } = place(now);
  const past = new Date(`${date}T12:00:00Z`), late = (h) => h && h[1] <= h[0]; // ['18:00', '02:00'] and ['10:00', '00:00'] end the next day
  past.setUTCDate(past.getUTCDate() - 1); const before = spans(hours[past.getUTCDay()]).at(-1);
  if (late(before) && !closed.includes(past.toISOString().slice(0, 10)) && time < before[1]) return `Şu an açık, ${before[1]} kapanış`;
  for (let i = 0; i < 8; i++) {
    const day = new Date(`${date}T12:00:00Z`); day.setUTCDate(day.getUTCDate() + i);
    const list = closed.includes(day.toISOString().slice(0, 10)) ? [] : spans(hours[day.getUTCDay()]); if (!list.length) continue;
    if (i) return `Şu an kapalı. ${i === 1 ? 'Yarın' : DAYS[day.getUTCDay()]} ${list[0][0]} açılış`;
    const at = list.findIndex((h) => time >= h[0] && (late(h) || time < h[1])), after = list.find((h) => time < h[0]);
    if (at >= 0) return `Şu an açık, ${after ? `ara ${list[at][1]}-${after[0]}, ` : ''}${list.at(-1)[1]} kapanış`;
    if (after) return after === list[0] ? `Şu an kapalı. Bugün ${after[0]} açılış` : `Şu an ara, ${after[0]} açılış`;
  }
  return '';
}
// openText({ 1: ['09:00', '18:30'], …, 5: [['09:00', '12:30'], ['13:30', '18:30']], 6: ['09:00', '12:30'] }, ['2027-01-01']): keys are weekdays, 0 = Pazar
```

- Ask about the break: lunch, Friday noon, a clinic's afternoon. "Açık" in front of a locked door is the one mistake people drive home with.
- Print the hours as a table too: that is what works without JavaScript. Both come
  from one source (settings), or they will disagree.
- **Not "Adres | Saatler | İletişim" in three columns:** in two of our tests that block was what still looked like a template. It is the end of the visit, so it answers: the heading says
  "Açığız, 18:30'a kadar" (from `openText()`), one sentence leads to the door ("Saat kulesinin karşısındaki sokak, soldan üçüncü kapı, mavi tabela"), the number stands large enough to
  read out, `tel:`. The postal address to copy and the week's table come small below.
- "Yol tarifi al" links to the maps app. An embedded map is heavy and sets cookies:
  load it on a tap, or draw the way with two landmarks (`drawing.md` §3c, kroki).
- A form only if someone answers it: say who and by when ("Hafta içi aynı gün").

## Which branch is near me? (shops, dealers, services)

A map with sixty pins answers "how big are you?". Somebody on the pavement asks which one is near and still open.

```js
// branches: [{ name, area: 'Karşıyaka, İzmir', at: [38.4594, 27.1109], side?: 'kuzey', has?: ['servis'], hours, closed }]: hours and closed as openText() above wants them
const plain = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
const km = ([a, b], [c, d]) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }; // as the crow flies
const far = (d) => d < .95 ? `${Math.max(1, Math.round(d * 10)) * 100} metre` : d < 9.95 ? `${d.toFixed(1).replace('.', ',').replace(',0', '')} km` : `${Math.round(d)} km`;
function nearest(branches, { from, side, words = '', need, now = new Date() } = {}) { // from: [enlem, boylam], once the visitor gave it; side: which bank they are on; need: 'servis'
  const w = plain(words).split(/\s+/).filter(Boolean), list = branches.filter((b) => (!need || b.has?.includes(need)) && w.every((x) => plain(`${b.name} ${b.area}`).split(/[\s,]+/).some((p) => p.startsWith(x))))
    .map((b) => { const says = openText(b.hours, b.closed, now); return { ...b, says, open: says.startsWith('Şu an açık'), km: from ? km(from, b.at) : null, across: !!side && !!b.side && b.side !== side }; })
    .sort((a, b) => a.across - b.across || (from ? a.km - b.km : a.area.localeCompare(b.area, 'tr') || a.name.localeCompare(b.name, 'tr')));
  return { list, next: list[0] && !list[0].open ? list.find((b) => b.open) ?? null : null }; // the nearest is shut: the nearest one that isn't
}
```

- **The list is there at once,** all branches, by district; no empty map waiting for a permission. A field for the district (without Turkish letters too, "karsiyaka"), beside it "Konumum".
- Ask the browser for the place only on that tap. Refused or wrong: one sentence, and the field gets the focus. The place stays on the phone, it is not sent or kept; say so if anybody asks.
- **Nearest and shut: say the next one,** above the list: "En yakını kapandı. Bostanlı açık, 1,6 km ötede, 21:00'e kadar".
- **As the crow flies lies where water lies between.** Across the bay 3 km are 15 by road: give the branches a `side`, or take road distances from the map service. Then "karşı yakada" stands beside the kilometres.
- What a branch can't do is said before the trip: "Servis yok, yalnızca satış". `need` leaves those out when somebody came for a repair.
- "Yol tarifi" opens the maps app, "Ara" calls that branch, not the head office. Every branch has a page and an address of its own, with its hours and its own photo of the door.

## "Eleman arıyoruz": a job opening

"Dinamik ekibimize katılın" says nothing, and the good ones already have a job: they compare hours, pay and
the way there. One page per job, read on a phone in a break.

```js
// one record feeds the page, the badge in the menu and what search engines read
const job = { title: 'Tezgâhtar', firm: 'Örnek Fırın', street: 'Örnek Sokak 7', town: 'Nilüfer', city: 'Bursa', posted: '2026-12-20', until: '2027-01-15', pay: [32000, 36000], part: false, text: 'Sabah tezgâhı açar, kasaya bakar.' };
const jobOpen = (j, now = new Date()) => { const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(now); return j.posted <= day && day <= j.until; };
const jobData = (j) => ({ '@context': 'https://schema.org', '@type': 'JobPosting', title: j.title, description: `<p>${j.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`, datePosted: j.posted, validThrough: `${j.until}T23:59:59+03:00`,
  employmentType: j.part ? 'PART_TIME' : 'FULL_TIME', hiringOrganization: { '@type': 'Organization', name: j.firm },
  jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: j.street, addressLocality: j.town, addressRegion: j.city, addressCountry: 'TR' } },
  ...(j.pay && { baseSalary: { '@type': 'MonetaryAmount', currency: 'TRY', value: { '@type': 'QuantitativeValue', minValue: j.pay[0], maxValue: j.pay[1], unitText: 'MONTH' } } }) });
const old = document.querySelector('#is-ilani'); if (old) old.remove();
if (jobOpen(job)) document.head.append(Object.assign(document.createElement('script'), { type: 'application/ld+json', id: 'is-ilani', textContent: JSON.stringify(jobData(job)) }));
```

- **First screen, five facts:** hours and days off, net pay (a range is fine), where and how to get there at that hour,
  when it starts, food / insurance / travel. The pay on the page and in the data are the same. Pay the owner won't print: say when it is told ("İlk görüşmede"), never "tatmin edici".
  Right under them, still on the first screen of a phone, "Başvurun, bir dakika" (jumps to the form) with the last day beside it.
- Read the dates together: "5 Ocak'ta başlar" while applications run until 15 Ocak tells them the place is taken.
- A normal day in four lines, the hard part included: "05:30'da başlar. Yazın tezgâhın arkası sıcak olur."
- What is really needed and what is taught, apart. Five "must"s for a shop job send away the one who would have been right.
- Applying in a minute: name, phone, when to call, one question of the trade ("Daha önce kasa kullandınız mı?").
  No CV upload demanded, no account. A WhatsApp button beside it.
- Never ask: age, marriage, children, faith, a photo, identity number. The KVKK line says who reads it and when it is deleted.
- Afterwards: "Cuma gününe kadar arıyoruz; olmazsa da yazarız." Then do it. The panel keeps a date beside each name.
- Closed: the page says so and since when, the badge goes, the data above goes too. Not a permanent "Kariyer" page with nothing on it.

## A new site people can find

For a site with a street address. (Keeping the place of an old site: `redesign.md` §3b.) What a search
engine reads comes from the same settings as the page, or the two will disagree one day.

```js
// hours and closed exactly as in "Contact": { 1: ['09:00', '18:30'], …, 6: ['09:00', '02:00'] }, ['2027-01-01']
function businessData({ type = 'LocalBusiness', name, url, phone, street, district, city, postcode, image, hours, closed = [] }) {
  const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], same = {}; // the names must be English
  for (const [d, h] of Object.entries(hours)) (same[h.join()] ||= []).push(DAY[d]);
  const data = { '@context': 'https://schema.org', '@type': type, name, url, telephone: phone, image,
    address: { '@type': 'PostalAddress', streetAddress: street, addressLocality: district, addressRegion: city, postalCode: postcode, addressCountry: 'TR' },
    openingHoursSpecification: [
      ...Object.entries(same).map(([h, dayOfWeek]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek, opens: h.split(',')[0], closes: h.split(',')[1] })), // 18:00-02:00 stays one entry
      ...closed.map((d) => ({ '@type': 'OpeningHoursSpecification', opens: '00:00', closes: '00:00', validFrom: d, validThrough: d }))] };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}<\/script>`; // printed by the server
}
```

- `type`: the narrowest that is true (`AutoRepair`, `Bakery`, `Dentist`, `VeterinaryCare`). Open all day and
  night is `['00:00', '23:59']`. Nothing in it that the page doesn't show, no stars you gave yourself.
- **Title:** the work, the place, the name, in the words customers use ("Akü ve marş tamiri, Bornova | …"), ≤ 60
  characters, different on every page. The h1 may be the odd fact; then the title carries the plain words.
- One page per thing people look for, only if it has its own facts (price, duration, photos). Ten district
  pages with the name swapped are spam.
- The Google business profile brings more calls to a small shop than the site does *(judgement)*: ask whether it
  exists and who holds it. Same name, phone and hours in both places.
- Going live: remove `noindex`, one host with https, `sitemap.xml`, Search Console, then the first check after
  a week. Test the block with Google's Rich Results Test.

## Launch day

In this order; each line has bitten somebody.

1. **Nothing invented is left,** and nothing the trade's rules forbid (`tradeRules`: doctors, restaurants). `verify.js` `sampleData` names sample phones, "örnek veri" notes, unfilled
   values and links to a developer's machine. By eye: names, prices, dates, people in the photos. Photo slots
   that never got a photo go.
2. **Every way to reach the shop, once, for real,** from a phone on mobile data: the call, WhatsApp, the form
   (does the mail arrive, not in spam, with ş and ğ intact?), directions, a booking and its cancellation.
   Print a number and its link from one value: change the text alone and the button still calls the old one (`verify.js` `wrongNumber`).
3. One address: https, with or without www, the other one redirects. `noindex` is gone from the public pages
   (quotes and order pages keep it), and so is the test password.
4. The link sent to yourself shows its card ("When the link is shared"); title and business data are in
   ("A new site people can find"). An old site: its addresses answer (`redesign.md` §3b).
5. Consent bar only if something needs it; the KVKK text names the real company.
6. The owner can change the hours, a price and a photo without you. Try it with them.
7. A backup exists and somebody gets a message when the site is down.

The day after: open it once more on a phone, read the log for 404s.

## Must it be accessible by law? ("erişilebilirlik genelgesi", "engelli", "erişilebilirlik logosu")

In Turkey, for some owners, yes. Presidential Circular 2025/10 (Resmî Gazete, 21 June 2025; it names no start, we count from there):

| Who | Ready within |
| --- | --- |
| Public bodies, municipalities and their companies, universities, professional chambers; banks, private hospitals, private schools and courses with a ministry (MEB) permit, passenger transport, Group A travel agencies, telecoms over 200,000 subscribers | 1 year: June 2026, already past |
| Anyone selling online under Law 6563; no lower size is named | 2 years: June 2027 |

- The measure is the Ministry of Family's checklist at level A, with WCAG 2.2. AA (`craft-baseline.md` §2) stays this skill's own bar.
- Judged by a tool, by hand (forms, errors, keyboard, films) *and* by disabled users. A floating "accessibility menu" passes none of these for you.
- Out of scope by the ministry's directive: embedded maps **if** the address and way are also written, live
  broadcasts (14 days if the recording stays up), films recorded before the circular.
- The Erişilebilirlik Logosu is granted by the ministry, for 2 years. Never draw it, or "WCAG uyumlu", on a site nobody assessed.
- In the report, one line: which row the owner seems to be in, what was checked, what wasn't (no screen-reader user tried it). The circular names no
  penalty; whether they are covered is their lawyer's answer, not yours.

## Page not found, and other dead ends

People arrive from an old link, a printed code or a typo. The page has one job: get them to
what they wanted. No giant "404", no joke, no astronaut.

- **Say what happened to *this* address,** using what the server knows: moved → redirect (301), don't
  show a page at all; sold out or ended → its own page stays, with the date and what replaced it;
  unknown → "Bu adreste sayfa yok" and the nearest real pages.
- Guess from the address: split it into words, search the site's own titles, show up to three. An
  empty guess shows the two or three pages people open most, not the whole menu again.
- The search field holds the guessed words, ready to correct. The phone number is there too.
- Keep the site's header and the right status (404, 410 for gone for good, 503 with `Retry-After` for
  maintenance): a "not found" page sent as 200 stays in search results.
- **Server error (500):** a static file without database, scripts or web fonts, or it fails with the
  site. Say whose fault it is, and whether to try again: "Bizde bir hata var, siparişiniz alınmadı.
  Beş dakika sonra yeniden deneyin ya da 0232 000 00 00."
- Maintenance: until when, and what still works (phone, WhatsApp).

```js
// Nearest pages for a dead address. pages = [{ url, title }], from the sitemap or the database.
const words = (t) => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2);
const near = (a, o) => a === o || (o.length > 3 && a.startsWith(o)) || (Math.min(a.length, o.length) > 4 && a.slice(0, 5) === o.slice(0, 5)); // Turkish endings differ, stems don't
export function nearest(path, pages, max = 3) {
  try { path = decodeURIComponent(path); } catch {} // a broken % must not break the error page
  const asked = words(path);
  return pages.map((p) => { const own = new Set([...words(p.title), ...words(p.url)]);
    return [asked.filter((a) => [...own].some((o) => near(a, o))).length / Math.max(1, asked.length), p]; })
    .filter(([s]) => s > 0).sort((x, y) => y[0] - x[0]).slice(0, max).map(([, p]) => p);
}
```

- Check: a mistyped, an old and a nonsense address; `curl -I` shows 404, not 200.

## Jobs done (repair, building, workshop, studio)

A gallery without words says "photos exist". A visitor looks for one thing: a job like mine, what it cost,
how long it took, what went wrong. Twelve jobs told that way beat two hundred pictures.

```js
// jobs: [{ title, kind: 'Balkon camı', district: 'Bornova', days: 2, price: 48600, done: '2026-11', … }]; want: what the visitor picked, all optional
function like(jobs, want = {}, max = 3) {
  const far = (a, b) => Math.abs(Math.log(a / b)), score = (j) => (want.kind && j.kind === want.kind ? 8 : 0) + (want.district && j.district === want.district ? 3 : 0) + (want.price && j.price ? Math.max(0, 4 - 4 * far(j.price, want.price)) : 0);
  return jobs.map((j) => [score(j), j]).filter(([s]) => s > 0 || !Object.values(want).some(Boolean)).sort((a, b) => b[0] - a[0] || (b[1].done > a[1].done ? 1 : -1)).slice(0, max).map(([, j]) => j);
}
```

- **One job, five lines:** what was asked, what was found on the spot, what was done, how long, what it cost (or from-to).
  "Pencere değişecekti; duvar nem almış çıktı, önce onu kuruttuk. 5 gün, ₺62.000."
- **The one that went wrong** and how it was put right makes the others believable. Ask for it.
- Title with the place and the thing ("Karşıyaka, 1974 yapımı apartman, 9 balkon"), not "Proje 14". No name of
  the customer without their yes; the district is enough.
- Pictures: the state before, one detail of the work, the result from where the owner stands. Same light, same place.
- On a service page the three most similar jobs (`like`), not the three newest; the one that went wrong has a place
  of its own, it isn't offered as "yours". "Benimki de böyle" sends the
  question with that job's name in it (WhatsApp recipe).
- A number only from the list itself: "Bornova'da 41 iş" counts them. When the last one is a year old, leave
  the dates out or add the new ones first.
- **When the work is bought for how it looks** (architect, interior designer, photographer, studio): the pictures are
  the only colour, page and type stay neutral.
  - *The list:* one big tile among small ones (two columns beside one), so somebody chose. Under each: the name, then
    one sentence in the same size, only quieter. Give it two lines: a one-line `text-overflow` cut 26 of 30 on a
    measured page. The third line is what differs (place, year, m²); the same three services on 13 of 20 tiles say nothing.
  - *The job's page:* name and that sentence large, the top of the first picture already on the first screen, then a row of
    facts (what, where, when, for whom). Pictures come in pairs or two thirds + one third, one paragraph between
    sets. A long story waits behind a button that stays in view ("Bu işin hikâyesi"), so nothing interrupts the pictures.
  - *Its end:* the person who led it, with phone and e-mail, not a general form; then the next job, picture first.
  - *Phone:* 40 full-width tiles made 21 screens. Show 8–10, then "Daha fazla iş" and the filter.
- **The owner adds a job from the phone in two minutes,** standing at the job: three photos, five short fields. If
  that is hard the page dies in spring. With a server, build that form before the page ("The owner adds it from the
  phone"). Without one, the hand-over says who adds jobs, and how.

## Before and after

For repair, cleaning, renovation. The divider is a native range over two pictures; without
JavaScript both show, one under the other, with their captions.

The code is `assets/before-after.html` (mouse, touch, arrow keys, focus ring).

- **Same place, same light, same distance.** Otherwise people compare the photos, not the work:
  then put them side by side, larger, without a slider.
- Start where the difference is, not at 50 by habit. No automatic sweep.
- The caption carries what the pictures can't: how long, how much, what was done.
- Two or three good pairs beat a gallery. People and patients: only with written consent, and
  health has its own limits (`sectors/`).

## "Nasıl oldu?": one question after the job

"Memnuniyet anketimize katılır mısınız?" with ten questions is answered by the angry and the bored. One question about this job, answered with one tap, reaches the others, and finds the boiler that is cold again before the neighbours hear of it.

```html
<form id="nasil" method="post" action="/nasil/8f2c"> <!-- the code of this job: no name, no phone to type -->
  <h1>Kombiniz şimdi ısıtıyor mu?</h1>
  <p>29 Aralık, Tuna Usta’nın yaptığı iş</p>
  <div class="cevap"><button name="cevap" value="iyi">Evet, sorunsuz</button><button name="cevap" value="idare">İdare eder</button><button name="cevap" value="kötü">Hayır</button></div>
  <p id="olmadi" role="alert"></p>
</form>
<form id="devam" method="post" action="/nasil/8f2c/not" hidden>
  <h2 tabindex="-1"></h2>
  <label id="ne"><span></span><textarea name="not" rows="3"></textarea></label>
  <label class="ara"><input type="checkbox" name="ara" value="1"><span>Beni arayın</span></label>
  <button>Gönder</button>
</form>
```
```css
.cevap { display: grid; gap: 10px; margin-top: 20px; } .cevap button { min-height: 60px; padding: 0 18px; text-align: left; font: inherit; font-size: 1.125rem; font-weight: 650; color: inherit; background: none; border: 1px solid var(--control); border-radius: 6px; }
.cevap [aria-pressed="true"] { background: var(--ink); color: #fff; } @media (forced-colors: active) { .cevap [aria-pressed="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
#devam { margin-top: 28px; } #devam h2 { margin: 0 0 12px; font-size: 1.25rem; } #devam textarea { display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 10px; font: inherit; border: 1px solid var(--control); border-radius: 6px; }
#devam .ara { display: flex; align-items: center; gap: 10px; min-height: 48px; } #devam .ara input { width: 22px; height: 22px; margin: 0; }
```
```js
const first = document.getElementById('nasil'), more = document.getElementById('devam');
const NEXT = { iyi: ['Sevindik, teşekkürler.', 'Eklemek istediğiniz (isteğe bağlı)'], idare: ['Teşekkürler. Neyi daha iyi yapabilirdik?', 'Birkaç kelime yeter'], kötü: ['Bunu düzeltelim.', 'Ne oluyor?'] };
first.addEventListener('submit', async (e) => { // the first tap is already an answer; without this script the same button posts and a page says the rest
  e.preventDefault(); const said = e.submitter.value, [head, ask] = NEXT[said];
  const press = (on) => first.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === on)); press(e.submitter); document.getElementById('olmadi').textContent = '';
  more.querySelector('h2').textContent = head; more.querySelector('#ne span').textContent = ask; more.querySelector('[name=ara]').checked = said === 'kötü'; more.hidden = false; more.querySelector('h2').focus();
  const body = new FormData(first); body.set('cevap', said);
  const ok = await fetch(first.action, { method: 'POST', body }).then((r) => r.ok, () => false);
  if (!ok) { press(null); more.hidden = true; document.getElementById('olmadi').textContent = 'Kaydedilemedi. Bağlantıya bakıp yeniden dokunun.'; } // it must not look answered
});
```

**What the shop sees:**

```js
// answers: [{ on, grade: 'iyi' | 'idare' | 'kötü', words?, call?: true, done?: the day somebody dealt with it }]; asked: messages sent in the same time
function mood(answers, today, { asked = 0, days = 90, few = 10 } = {}) {
  const since = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10), now = answers.filter((a) => a.on > since), n = (g) => now.filter((a) => a.grade === g).length;
  return { open: answers.filter((a) => (a.grade === 'kötü' || a.call) && !a.done).sort((a, b) => a.on.localeCompare(b.on)), // the longest waiting first, however long ago
    of: now.length, good: n('iyi'), so: n('idare'), bad: n('kötü'), reach: asked ? Math.round(now.length / asked * 100) : null,
    says: !now.length ? 'Henüz cevap yok' : now.length < few ? `${now.length} cevap var, oran için az` : `${now.length} kişiden ${n('iyi')} kişi memnun` };
}
```

- **The question is about the thing,** not about feelings: "Kombiniz şimdi ısıtıyor mu?", "Saçınız istediğiniz gibi oldu mu?". A day after the job, for paint or a sofa a week.
- The first tap is the answer and is kept, even if nothing is typed. No stars, no "1-10", no name to fill in: the link knows the job.
- "Hayır" promises something with a time, "Bugün 18.00'e kadar arıyoruz", and only if somebody does. The person who did the job sees it too, before anybody talks about it.
- **Asking for a public review: everybody or nobody.** Sending only the pleased ones to the map listing gives a false picture, and the big platforms forbid it.
- What is written here is private. Quoted on the site only after asking, with the words as they were (`"What customers say"`). Doctors and clinics never.
- One message, no reminder. Whether it may be sent at all: messages about the job itself and advertising are treated differently; their lawyer.

## What customers say, and a price that was higher

Three cards with five stars and "Yıllardır aradığımız ekip" are read as invented, and often are. Never write a
review, not even as sample text: until real ones exist the section isn't there.

```js
// reviews: [{ stars: 1-5, text, name, date: '2026-12-14', bought: true, reply? }]
function whatTheySay(reviews, show = 3) { // counts everything, shows the newest: never picks the best
  const all = reviews.filter((r) => r.bought).sort((a, b) => b.date.localeCompare(a.date)), n = all.length;
  const by = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: all.filter((r) => r.stars === s).length }));
  const avg = n ? Math.floor(all.reduce((t, r) => t + r.stars, 0) * 10 / n) / 10 : 0; // down: 4,96 isn't "5,0"
  const spread = by.filter((b) => b.count).map((b) => `${b.count} kişi ${b.stars}`).join(', ') + (n ? ' yıldız verdi' : '');
  return { shown: all.slice(0, show), by, spread, text: n ? `5 üzerinden ${avg.toLocaleString('tr', { minimumFractionDigits: 1 })}, ${n} değerlendirme` : '' };
}
// changes: [{ from: '2026-12-01', price: 90000 }], price in kuruş; start: the day the discount begins
function priceBefore(changes, start) { // the lowest price of the ten days before it, not the highest ever asked
  const first = new Date(Date.parse(start) - 10 * 864e5).toISOString().slice(0, 10), old = changes.filter((c) => c.from < start).sort((a, b) => a.from.localeCompare(b.from));
  const live = old.filter((c, i) => c.from >= first || !old[i + 1] || old[i + 1].from > first); // what was already on at the start of those days counts too
  return live.length ? Math.min(...live.map((c) => c.price)) : null; // null: no earlier price, nothing to cross out
}
```

- One real sentence with a name, a job and a date beats a wall: "Kapı üç günde takıldı, eşik için bir daha geldiler.
  Sevgi A., Nilüfer, kasım". Leave their wording and their spelling.
- The three-star one with your answer under it makes the good ones believable. Link to all of them; a filter by stars includes the low ones.
- **Words first, the count after.** Under about a hundred the spread is a sentence (`spread`: "16 kişi 5, 4 kişi 4, 1 kişi 3
  yıldız verdi"). Five bars for 21 reviews look borrowed from a marketplace, and on a phone they push the words half a
  screen down. Bars pay off in a shop where each one filters the list.
- Beside the name: the district and the job, the date (with the year once it isn't this one), the stars as text or drawn.
- No carousel that turns by itself, no quote marks as decoration, no stock faces beside names.
- Few reviews: show them without an average. None: show the jobs done instead.

**Doctors and clinics in Turkey: no such section at all** (`sectors/womens-health.md` §4).

**In Turkey** (Ticari Reklam ve Haksız Ticari Uygulamalar Yönetmeliği, as changed in Resmî Gazete 33297, in force since
1 August 2026; read in December 2026, the owner's lawyer has the last word):
- Only people who bought may review, and what can't be checked as bought isn't published or used in advertising (28/B).
  Ask how that is checked before building a "Yorum yaz" form. The publishing rules stand beside the reviews or one link away.
- Good and bad stay up alike, at least one year, in an order that doesn't steer: date or stars. A refused review: its writer is told at once.
- Reviews brought from another platform must give the same picture as there. Five picked from a hundred don't.
- A crossed-out price for goods is the lowest one of the ten days before the discount, on the same sales channel; for
  services and fresh food, the price right before it (14). The function above is for goods.
- A picture or a person made with AI that could sway a buyer is marked as such, clearly; a real person's AI copy may not
  recommend anything (18, 27).

Google shows no stars in search for a firm's reviews of itself on its own site: skip that markup.

## Photo gallery with a viewer

The links open the large files, so it works without JavaScript too. The `alt` is
the caption.

```html
<ul class="gallery"><li><a href="oda-1600.avif"><img src="oda-600.avif" width="1600" height="1067" alt="Pencereye bakan muayene odası"></a></li> …</ul>
<dialog class="viewer" aria-label="Fotoğraf"><img alt=""><p></p>
  <div><button data-step="-1">Önceki</button> <span aria-live="polite"></span> <button data-step="1">Sonraki</button> <button>Kapat</button></div></dialog>
<style>
  .viewer { width: 100%; height: 100dvh; max-width: none; max-height: none; border: 0; background: #111; color: #fff; }
  .viewer[open] { display: grid; grid-template-rows: minmax(0, 1fr) auto auto; }
  .viewer img { width: 100%; height: 100%; object-fit: contain; touch-action: pan-y pinch-zoom; }
</style>
<script type="module">
  const links = [...document.querySelectorAll('.gallery a')], view = document.querySelector('.viewer'), [big, text, count] = ['img', 'p', 'span'].map((s) => view.querySelector(s));
  let at = 0, x0 = null;
  const show = (i) => {
    const want = at = (i + links.length) % links.length, small = links[at].querySelector('img'), full = new Image();
    big.src = small.currentSrc || small.src; big.alt = text.textContent = small.alt; count.textContent = `${at + 1} / ${links.length}`;
    full.src = links[at].href; full.decode().then(() => { if (at === want) big.src = full.src; }, () => {});
  };
  links.forEach((a, i) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); show(i); view.showModal(); }));
  view.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.dataset.step ? show(at + +b.dataset.step) : view.close(); });
  view.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(at + d); });
  view.addEventListener('close', () => links[at].focus());
  big.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  big.addEventListener('pointerup', (e) => { const d = e.clientX - x0; if (Math.abs(d) > 40) show(at - Math.sign(d)); });
</script>
```
