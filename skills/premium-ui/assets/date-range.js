// First and last day on one calendar: hotel nights, rental days. Built on two native date fields, which keep the values
// (yyyy-mm-dd), post with the form and are the way to do it without JavaScript.
//   <fieldset data-range data-full="2027-01-14,2027-01-15" data-min="2" data-nights> <legend>Tarih</legend>
//     <label>Giriş <input type="date" name="giris" min="2026-12-28" max="2027-06-30"></label> <label>Çıkış <input type="date" name="cikis"></label> </fieldset>
// data-full: taken nights (or days). data-min: shortest stay. data-nights: the last day is departure, so a stay may end on the
// morning of a taken night; leave it off for rentals, where the last day is used too. The server checks again: someone may have booked meanwhile.
// "range" bubbles from the fieldset: { from, to, count }. Style: .ay, .gun, [data-in] between, [data-end] both ends, :disabled taken.
// Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
const iso = (d) => d.toISOString().slice(0, 10), day = (s) => new Date(`${s}T00:00:00Z`), add = (s, n) => { const d = day(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }; // UTC: no hour is lost when clocks change
const f = (o) => new Intl.DateTimeFormat('tr', { timeZone: 'UTC', ...o }), long = f({ day: 'numeric', month: 'long', weekday: 'long' }), title = f({ month: 'long', year: 'numeric' }), short = f({ day: 'numeric', month: 'short' });
export function dateRange(set) {
  if (set.querySelector('.takvim')) return; // set up already
  const [a, b] = set.querySelectorAll('input[type=date]'), full = new Set((set.dataset.full || '').split(',').filter(Boolean)), nights = 'nights' in set.dataset, min = +set.dataset.min || 1;
  const now = new Date(), first = a.min || iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))), lastIn = a.max || b.max || add(first, 365), last = b.max > lastIn ? b.max : lastIn, unit = nights ? 'gece' : 'gün';
  let from = a.value, to = b.value, hover = '', month = (from || first).slice(0, 7), focus = from || first;
  const box = document.createElement('div'); box.className = 'takvim'; const say = document.createElement('p'); say.setAttribute('role', 'status');
  const must = a.required || b.required; a.required = b.required = false; // a hidden required field stops the form without a word
  set.closest('form')?.addEventListener('submit', (e) => { if (must && !to) { e.preventDefault(); tell(); box.querySelector('.gun[tabindex="0"]')?.focus(); } });
  set.closest('form')?.addEventListener('reset', () => setTimeout(() => { from = a.value; to = b.value; hover = ''; focus = from || first; month = focus.slice(0, 7); draw(); tell(); }));
  a.closest('label').hidden = b.closest('label').hidden = true; set.append(box, say);
  const count = (x, y) => Math.round((day(y) - day(x)) / 864e5) + (nights ? 0 : 1);
  const clash = (x, y) => { for (let d = x; nights ? d < y : d <= y; d = add(d, 1)) if (full.has(d)) return d; return ''; };
  const open = () => from && !to; // the first day is chosen, the last one isn't
  const usable = (d) => d >= first && d <= (open() ? last : lastIn) && (!full.has(d) || (open() && nights && d > from && !clash(from, d)));
  const tell = (extra) => {
    say.textContent = extra || (from && to ? `${short.format(day(from))} – ${short.format(day(to))}, ${count(from, to)} ${unit}` : from ? `${long.format(day(from))} seçildi. Şimdi ${nights ? 'çıkış' : 'son'} gününü seçin.` : `${nights ? 'Giriş' : 'İlk'} gününü seçin.`);
  };
  const pick = (d) => {
    if (!open() || d <= from && (nights || d < from)) { const c = clash(d, add(d, min - (nights ? 0 : 1))); if (c) return tell(`${short.format(day(c))} dolu, ${short.format(day(d))} gününden en az ${min} ${unit} sığmıyor.`); from = d; to = ''; tell(); } // a second start, or a day before the first: begin again there
    else { const c = clash(from, d); if (c) return tell(`${short.format(day(c))} dolu, aralık onu geçemez.`); if (count(from, d) < min) return tell(`En az ${min} ${unit}.`); to = d; tell(); }
    a.value = from; b.value = to; hover = ''; focus = d; draw(true); a.dispatchEvent(new Event('change', { bubbles: true }));
    if (to) set.dispatchEvent(new CustomEvent('range', { bubbles: true, detail: { from, to, count: count(from, to) } }));
  };
  const paint = () => { const end = to || (open() && hover > from && !clash(from, hover) ? hover : from); box.querySelectorAll('.gun').forEach((g) => { const d = g.dataset.d; g.toggleAttribute('data-end', d === from || d === (to || '')); g.toggleAttribute('data-in', !!from && d > from && d < end); g.setAttribute('aria-pressed', d === from || d === to || (d > from && d < to)); }); };
  function draw(keep) {
    const show = innerWidth >= 720 ? 2 : 1, months = Array.from({ length: show }, (_, i) => { const d = day(`${month}-01`); d.setUTCMonth(d.getUTCMonth() + i); return iso(d).slice(0, 7); });
    const nav = (n, text, off) => { const g = Object.assign(document.createElement('button'), { type: 'button', textContent: n < 0 ? '‹' : '›', disabled: off }); g.setAttribute('aria-label', text); g.onclick = () => { const d = day(`${month}-01`); d.setUTCMonth(d.getUTCMonth() + n); month = iso(d).slice(0, 7); focus = month === first.slice(0, 7) ? first : `${month}-01`; draw(); box.querySelector(`[aria-label="${text}"]`).focus(); }; return g; };
    box.replaceChildren(nav(-1, 'Önceki ay', month <= first.slice(0, 7)), nav(1, 'Sonraki ay', months.at(-1) >= last.slice(0, 7)), ...months.map((m) => {
      const s = document.createElement('div'); s.className = 'ay'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', title.format(day(`${m}-01`))); s.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr)';
      const h = Object.assign(document.createElement('strong'), { textContent: title.format(day(`${m}-01`)) }); h.style.gridColumn = '1/-1'; s.append(h, ...['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((x) => { const e = Object.assign(document.createElement('span'), { textContent: x }); e.setAttribute('aria-hidden', 'true'); return e; }));
      for (let d = `${m}-01`, i = 0; d.startsWith(m); d = add(d, 1), i++) {
        const g = Object.assign(document.createElement('button'), { type: 'button', className: 'gun', textContent: +d.slice(8), disabled: !usable(d), tabIndex: d === focus ? 0 : -1 }); g.dataset.d = d; g.setAttribute('aria-label', `${long.format(day(d))}${full.has(d) ? ', dolu' : ''}`);
        if (!i) g.style.gridColumnStart = (day(d).getUTCDay() + 6) % 7 + 1; s.append(g);
      } return s; }));
    if (!box.querySelector('.gun[tabindex="0"]:not(:disabled)')) { const g = box.querySelector('.gun:not(:disabled)'); if (g) g.tabIndex = 0; }
    paint(); if (keep) box.querySelector(`[data-d="${focus}"]`)?.focus();
  }
  box.addEventListener('click', (e) => { const g = e.target.closest('.gun'); if (g) pick(g.dataset.d); });
  box.addEventListener('pointerover', (e) => { const g = e.target.closest('.gun'); if (g && open()) { hover = g.dataset.d; paint(); } });
  box.addEventListener('keydown', (e) => { // arrows walk the days and skip the taken ones; one Tab stop for the whole calendar
    const g = e.target.closest('.gun'), rtl = getComputedStyle(box).direction === 'rtl' && /Left|Right/.test(e.key) ? -1 : 1, n = rtl * { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!g || !n) return; e.preventDefault();
    let d = add(g.dataset.d, n); while (d >= first && d <= last && !usable(d)) d = add(d, Math.sign(n)); if (d < first || d > last) return;
    focus = d; if (!box.querySelector(`[data-d="${d}"]`)) month = d.slice(0, 7); if (open()) hover = d; draw(true);
  });
  let wide = innerWidth >= 720; addEventListener('resize', () => { if (wide !== innerWidth >= 720) { wide = !wide; draw(); } });
  draw(); tell();
}
document.querySelectorAll('[data-range]').forEach(dateRange);
