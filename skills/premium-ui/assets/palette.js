// Ctrl K / ⌘K: jump to any page, record or action by typing. Rules: references/panel-patterns.md §9 (from ~10 destinations, never the only path).
//   palette({ items: [...document.querySelectorAll('nav a')].map((a) => ({ text: a.textContent.trim(), href: a.href, group: 'Sayfalar' })),
//     search: async (q, signal) => (await fetch('/ara?q=' + encodeURIComponent(q), { signal })).json(),   // records, optional: same shape
//     button: document.querySelector('#ara') });                                                         // a visible way in, needed on phones
// item = { text, hint?, group?, href } or { text, run() }. Give only what this role may open. Needs <script type="module"> (it exports).
// Style: .palet, .palet input, .palet li, [aria-selected=true]. Recent choices are kept in this browser by address, no names stored.
const fold = (t) => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
let made; // one per page: a second call (React's development mode) only replaces the entries
export function palette({ items = [], search, button, max = 8, placeholder = 'Sayfa, kayıt ya da işlem' }) {
  if (made) { made.set(items, search); return made; }
  const box = document.createElement('dialog'); box.className = 'palet'; box.setAttribute('aria-label', 'Hızlı geçiş');
  box.innerHTML = '<input type="text" role="combobox" aria-expanded="true" aria-controls="palet-liste" aria-autocomplete="list" autocomplete="off" autocorrect="off" spellcheck="false"><ul role="listbox" id="palet-liste" aria-label="Sonuçlar"></ul><p role="status"></p>';
  document.body.append(box); const [input, list, say] = box.children; input.placeholder = placeholder; input.setAttribute('aria-label', placeholder);
  let rows = [], at = 0, asked = null; const KEY = 'palet-son', recent = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const mark = (i) => { at = i; [...list.children].forEach((li, n) => li.setAttribute('aria-selected', n === i)); const li = list.children[i]; if (li) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant'); };
  const show = (found, note = '') => {
    rows = found.slice(0, max); list.replaceChildren(...rows.map((r, i) => { const li = document.createElement('li'); li.id = `palet-${i}`; li.setAttribute('role', 'option'); li.append(r.text); const s = [r.hint, r.group].filter(Boolean).join(', '); if (s) { const e = document.createElement('small'); e.textContent = s; li.append(' ', e); } return li; }));
    say.textContent = note || (rows.length ? `${rows.length} sonuç` : 'Sonuç yok'); mark(rows.length ? 0 : -1);
  };
  const local = (q) => { // every typed word must be in it, in any order; a match at the start of a word first
    const w = fold(q).split(/\s+/).filter(Boolean), score = (k) => (k.startsWith(w[0]) ? 0 : k.includes(` ${w[0]}`) ? 1 : 2);
    return items.map((r) => [r, fold(`${r.text} ${r.hint || ''}`)]).filter(([, k]) => w.every((x) => k.includes(x))).sort((a, b) => score(a[1]) - score(b[1])).map(([r]) => r);
  };
  const update = async () => {
    const q = input.value.trim(); asked?.abort(); asked = null;
    if (!q) { const last = recent(); return show([...last.map((h) => items.find((r) => r.href === h)).filter(Boolean), ...items.filter((r) => !last.includes(r.href))], ' '); }
    const here = local(q); show(here, search && q.length > 1 ? 'Kayıtlar aranıyor…' : ''); if (!search || q.length < 2) return;
    const mine = asked = new AbortController(); await new Promise((ok) => setTimeout(ok, 180)); if (mine.signal.aborted) return; // typing goes on: don't ask yet
    try { const more = await search(q, mine.signal); if (!mine.signal.aborted) { const keep = rows[at]; show([...here, ...more]); const i = rows.indexOf(keep); if (i > 0) mark(i); } } // late answers never move the chosen row
    catch { if (!mine.signal.aborted) show(here, 'Kayıtlara ulaşılamadı, sayfalar listeleniyor.'); }
  };
  const go = (r, away) => { if (!r) return; if (r.href) { try { localStorage.setItem(KEY, JSON.stringify([r.href, ...recent().filter((h) => h !== r.href)].slice(0, 5))); } catch {} } box.close(); if (r.run) r.run(); else if (away) open(r.href, '_blank'); else location.assign(r.href); };
  const start = () => { if (box.open) return box.close(); if (document.querySelector('dialog:modal')) return; input.value = ''; update(); box.showModal(); input.focus(); };
  addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); start(); } });
  button?.addEventListener('click', start); input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => { if (e.isComposing) return; const n = rows.length, d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && n) { e.preventDefault(); mark((at + d + n) % n); } else if (e.key === 'Enter') { e.preventDefault(); go(rows[at], e.ctrlKey || e.metaKey); } });
  list.addEventListener('click', (e) => { const i = [...list.children].indexOf(e.target.closest('li')); if (i > -1) go(rows[i], e.ctrlKey || e.metaKey); });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); // outside
  return made = { open: start, set: (i, s) => { items = i; search = s; } };
}
