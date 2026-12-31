// One honest chart, no library: a line or bars over time, compared with an earlier period.
// The rules of references/panel-patterns.md §7 are built in: round gridlines, bars from 0, gaps for missing readings, the
// unfinished period hatched or an open dot, lines labelled directly, the values as a table, reading by mouse, tap and arrow keys.
//   chart(document.querySelector('#iade'), { title: 'İadeler 3 haftadır artıyor', type: 'line', unit: ' adet' (or '₺': written in front),
//     labels: ['1 Ara', …], values: [12, 15, null, …], name: 'Bu ay', before: [9, 11, …], beforeName: 'Geçen ay', openLast: true });
// Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
// heading: 'h2' makes the title a real heading (when the chart replaces a titled section, keep its heading or use this).
// Colours: --ink, --muted, --line, --accent from the page. The title is the answer, not the name of the data.
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (u) => /^[₺$€£]$/.test(u.trim()); // ₺24.300, but 24 adet
export function ticks(min, max, about = 4) { // round values that cover the data
  const raw = (max - min || Math.abs(max) || 1) / about, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw * 0.999);
  const out = []; for (let i = Math.floor(min / step + 1e-9); i <= Math.ceil(max / step - 1e-9); i++) out.push(+(i * step).toPrecision(12)); return out;
}
export function draw({ type = 'line', labels, values, before, name = '', beforeName = '', unit = '', openLast = false, fromZero = type === 'bar', lang = 'tr' }, W = 640, H = 280) {
  const nf = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }), n = labels.length, all = [...values, ...(before || [])].filter((v) => v != null);
  if (!all.length) return { svg: '' };
  const t = ticks(fromZero ? Math.min(0, ...all) : Math.min(...all), Math.max(fromZero ? 0 : -Infinity, ...all)), lo = t[0], hi = t.at(-1);
  const L = Math.max(...t.map((v) => nf.format(v).length)) * 7.5 + 12, R = type === 'line' ? Math.max(name.length, beforeName.length) * 7.2 + 14 : 4, T = 24, B = 26;
  const col = (W - L - R) / n, x = (i) => L + col * (i + 0.5), y = (v) => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1)), f = (v) => v.toFixed(1);
  let s = t.map((v, i) => `<line x1="${L}" x2="${W - R}" y1="${f(y(v))}" y2="${f(y(v))}" stroke="var(--line)"${v === 0 ? ' stroke-width="1.5"' : ''}/><text x="${L - 8}" y="${f(y(v) + 4)}" text-anchor="end">${nf.format(v)}${i === t.length - 1 ? `<tspan x="${L}" dy="-14" text-anchor="start">${esc(unit.trim())}</tspan>` : ''}</text>`).join('');
  const every = Math.ceil((Math.max(...labels.map((l) => l.length)) * 7.5 + 10) / col); // as many labels as fit, counted from the newest
  s += labels.map((l, i) => ((n - 1 - i) % every ? '' : `<text x="${f(x(i))}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`)).join('');
  const path = (a, from = 0, to = n) => { let d = '', pen = false; for (let i = from; i < to; i++) { if (a[i] == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${f(x(i))} ${f(y(a[i]))}`; pen = true; } return d; };
  const alone = (a) => a.map((v, i) => (v != null && a[i - 1] == null && a[i + 1] == null ? `<circle cx="${f(x(i))}" cy="${f(y(v))}" r="3"/>` : '')).join('');
  const lastOf = (a) => a.reduce((k, v, i) => (v != null ? i : k), -1);
  if (type === 'bar') {
    const w = Math.min(col * 0.72, 48);
    values.forEach((v, i) => { if (v == null) return; const open = openLast && i === n - 1; s += `<rect x="${f(x(i) - w / 2)}" y="${f(Math.min(y(v), y(0)))}" width="${f(w)}" height="${f(Math.abs(y(v) - y(0)))}" fill="${open ? 'url(#acik)' : 'var(--accent)'}"${open ? ' stroke="var(--accent)"' : ''}/>`; });
    if (before) s += before.map((v, i) => (v == null ? '' : `<line x1="${f(x(i) - w / 2 - 3)}" x2="${f(x(i) + w / 2 + 3)}" y1="${f(y(v))}" y2="${f(y(v))}" stroke="var(--ink)" stroke-width="2"/>`)).join('');
  } else {
    const end = openLast ? n - 1 : n;
    if (before) s += `<g stroke="var(--muted)" fill="none" stroke-width="1.5"><path d="${path(before)}"/></g>`;
    s += `<g stroke="var(--accent)" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="${path(values, 0, end)}"/></g><g fill="var(--accent)">${alone(values.slice(0, end))}</g>`;
    // A day that isn't over is an open dot, not joined: joined, every morning looks like a collapse.
    if (openLast && values[n - 1] != null) s += `<circle cx="${f(x(n - 1))}" cy="${f(y(values[n - 1]))}" r="4" fill="none" stroke="var(--accent)" stroke-width="2"/>`;
    const ya = y(values[lastOf(values.slice(0, end))]), yb = before ? y(before[lastOf(before)]) : 0, apart = before && Math.abs(ya - yb) < 16 ? (16 - Math.abs(ya - yb)) / 2 * (ya <= yb ? 1 : -1) : 0; // two names never overlap
    s += `${Number.isNaN(ya) ? '' : `<text class="ad" x="${W - R + 8}" y="${f(ya + 4 - (apart || 0))}">${esc(name)}</text>`}${before && !Number.isNaN(yb) ? `<text x="${W - R + 8}" y="${f(yb + 4 + (apart || 0))}">${esc(beforeName)}</text>` : ''}`;
  }
  return { svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" font-size="12" fill="var(--muted)" style="display:block;font-variant-numeric:tabular-nums"><defs><pattern id="acik" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="var(--accent)"/></pattern></defs>${s}<line class="iz" y1="${T}" y2="${H - B}" stroke="var(--ink)" visibility="hidden"/></svg>`, x, L, R, col, nf };
}
export function chart(host, o) {
  const { labels, values, before, unit = '', name = '', beforeName = '', openLast } = o, fig = document.createElement('figure'); fig.style.margin = 0;
  const nf = new Intl.NumberFormat(o.lang || 'tr', { maximumFractionDigits: 2 }), show = (v) => (v == null ? 'veri yok' : money(unit) ? unit.trim() + nf.format(v) : nf.format(v) + unit), empty = ![...values, ...(before || [])].some((v) => v != null);
  fig.innerHTML = `<figcaption>${/^h[2-6]$/.test(o.heading) ? `<${o.heading}>${esc(o.title)}</${o.heading}>` : `<strong>${esc(o.title)}</strong>`}</figcaption><p class="oku" role="status" style="min-height:1.5em;margin:4px 0"></p><div class="cizim" tabindex="0" role="group" aria-label="${esc(o.title)}. Ok tuşlarıyla değerleri okuyun."></div>
    <details><summary style="padding:13px 0;cursor:pointer">Tablo olarak göster</summary><table><thead><tr><th></th><th>${esc(name)}</th>${before ? `<th>${esc(beforeName)}</th>` : ''}</tr></thead><tbody>${labels.map((l, i) => `<tr><th scope="row">${esc(l)}</th><td style="text-align:right;font-variant-numeric:tabular-nums">${esc(show(values[i]))}</td>${before ? `<td style="text-align:right;font-variant-numeric:tabular-nums">${esc(show(before[i]))}</td>` : ''}</tr>`).join('')}</tbody></table></details>`;
  host.replaceChildren(fig); const area = fig.querySelector('.cizim'), read = fig.querySelector('.oku'); let d, at = -1;
  const rest = () => { at = -1; read.textContent = empty ? 'Henüz veri yok.' : [before && o.type === 'bar' ? `Kısa çizgi: ${beforeName}.` : '', openLast ? `${labels.at(-1)} henüz bitmedi.` : ''].filter(Boolean).join(' '); area.querySelector('.iz')?.setAttribute('visibility', 'hidden'); };
  const go = (i) => { if (empty) return; at = Math.max(0, Math.min(labels.length - 1, i)); const l = area.querySelector('.iz'); l.setAttribute('x1', d.x(at)); l.setAttribute('x2', d.x(at)); l.setAttribute('visibility', 'visible');
    read.textContent = `${labels[at]}: ${show(values[at])}${openLast && at === labels.length - 1 ? ', henüz bitmedi' : ''}${before ? `. ${beforeName}: ${show(before[at])}` : ''}`; };
  const paint = () => { const w = Math.floor(area.clientWidth); if (!w) return; d = draw(o, w, w < 480 ? 220 : 280); area.innerHTML = d.svg; if (at > -1) go(at); };
  area.addEventListener('pointermove', (e) => go(Math.floor((e.clientX - area.getBoundingClientRect().left - d.L) / d.col)));
  area.addEventListener('pointerdown', (e) => go(Math.floor((e.clientX - area.getBoundingClientRect().left - d.L) / d.col)));
  area.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') rest(); }); area.addEventListener('blur', rest);
  area.addEventListener('keydown', (e) => { const n = labels.length, k = { ArrowLeft: at < 0 ? n - 1 : at - 1, ArrowRight: at + 1, Home: 0, End: n - 1 }[e.key]; if (k == null) return; e.preventDefault(); go(k); });
  rest(); paint(); new ResizeObserver(paint).observe(area); return fig;
}
