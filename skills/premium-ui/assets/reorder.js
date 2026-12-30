// Reorder a list by dragging a handle, with the arrow keys on the handle, or with a "Sıra" select in each row.
// Rules: references/interaction.md §3. Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
//   <ol data-reorder> <li data-id="7"> <button type="button" class="tut" hidden aria-label="Liman Otel, sırasını değiştir">⠿</button>
//     <select name="sira[7]" aria-label="Liman Otel, sıra">…1, 2, 3…</select> Liman Otel </li> … </ol>
// Without JavaScript the selects are the way to do it: when two rows claim one place, the server lets the changed one win.
// Events on the list, both bubbling: "reorder:move" while dragging (show the consequence now), "reorder" when it is settled.
// detail = { ids, id, from, to }. CSS: .tut { touch-action: none; min-width: 44px; min-height: 44px; cursor: grab } .tasinan { position: relative; z-index: 1 }
const ready = new WeakSet();
export function reorder(list) {
  if (ready.has(list)) return; ready.add(list); // React's development mode runs effects twice
  const rows = () => [...list.children], ids = () => rows().map((r) => r.dataset.id), still = matchMedia('(prefers-reduced-motion: reduce)');
  const say = Object.assign(document.createElement('p'), { style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0' }); say.setAttribute('role', 'status'); list.after(say);
  const number = () => rows().forEach((r, i) => { const h = r.querySelector('.tut'), s = r.querySelector('select'); if (h) h.hidden = false; if (!s) return; while (s.options.length < list.children.length) s.add(new Option(s.options.length + 1)); s.selectedIndex = i; });
  const tell = (type, id, from) => list.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { ids: ids(), id, from, to: ids().indexOf(id) } }));
  // Move a row; the others glide from where they were. The row itself stays in the document and its neighbours step over it:
  // a node that is taken out, even for an instant, loses its pointer capture, and a finger that then leaves the list is never heard again.
  const place = (row, i, skip) => {
    const was = new Map(rows().map((r) => [r, r.getBoundingClientRect().top])), others = rows().filter((r) => r !== row), at = rows().indexOf(row);
    if (i > at) row.before(...others.slice(at, i)); else row.after(...others.slice(i, at));
    if (!still.matches) rows().forEach((r) => { const d = was.get(r) - r.getBoundingClientRect().top; if (d && r !== skip) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  };
  const done = (row, from) => { number(); const to = rows().indexOf(row); if (to === from) return; say.textContent = `${to + 1}. sıraya taşındı`; tell('reorder', row.dataset.id, from); };
  let g = null; // the row in hand
  const follow = () => { // the hand owns the row 1:1
    if (!g) return; g.row.style.transform = ''; const r = g.row.getBoundingClientRect(); g.row.style.transform = `translateY(${g.y - g.grip - r.top}px)`;
  };
  const settle = () => { // put the row where the hand is
    const mid = g.y - g.grip + g.row.offsetHeight / 2, others = rows().filter((r) => r !== g.row);
    const i = others.filter((r) => { const b = r.getBoundingClientRect(); return b.top + b.height / 2 < mid; }).length;
    if (i !== rows().indexOf(g.row)) { place(g.row, i, g.row); number(); tell('reorder:move', g.row.dataset.id, g.from); }
  };
  const step = () => {
    if (!g) return;
    const edge = 70, v = g.y < edge ? g.y - edge : g.y > innerHeight - edge ? g.y - innerHeight + edge : 0; if (v) scrollBy(0, v / 5); // near the screen's edge the page comes along
    settle(); follow(); g.raf = requestAnimationFrame(step);
  };
  const drop = (keep) => {
    if (!g) return; const { row, from, raf } = g; cancelAnimationFrame(raf); g = null; row.style.transform = ''; row.classList.remove('tasinan');
    if (!keep) { place(row, from); number(); tell('reorder:move', row.dataset.id, from); } else done(row, from);
  };
  list.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.tut'); if (!h || e.button || g) return;
    const row = h.closest('li'); h.setPointerCapture(e.pointerId); g = { row, id: e.pointerId, from: rows().indexOf(row), y: e.clientY, grip: e.clientY - row.getBoundingClientRect().top };
    row.classList.add('tasinan'); g.raf = requestAnimationFrame(step);
  });
  list.addEventListener('pointermove', (e) => { if (g?.id === e.pointerId) g.y = e.clientY; });
  list.addEventListener('pointerup', (e) => { if (g?.id === e.pointerId) { g.y = e.clientY; settle(); drop(true); } }); // a quick flick ends before the next frame
  list.addEventListener('pointercancel', (e) => { if (g?.id === e.pointerId) drop(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && g) { e.preventDefault(); return drop(false); }
    const h = e.target.closest?.('.tut'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!h || !d || g || !list.contains(h)) return;
    e.preventDefault(); const row = h.closest('li'), from = rows().indexOf(row), to = from + d; if (to < 0 || to >= rows().length) return;
    place(row, to); done(row, from);
  });
  list.addEventListener('change', (e) => { const row = e.target.closest('li'); if (!row || e.target !== row.querySelector('select')) return; /* a status select may follow it */ const from = rows().indexOf(row); place(row, e.target.selectedIndex); done(row, from); });
  number();
  new MutationObserver(() => { if (!g) number(); }).observe(list, { childList: true }); // rows changed from outside (a framework, an undo)
}
document.querySelectorAll('[data-reorder]').forEach(reorder);
