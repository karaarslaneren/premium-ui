// Sorting and bulk selection for a real <table>. Rules: references/panel-patterns.md §8. Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
//   <div data-bulk hidden><span></span> <button name="etiket">Etiket bas</button></div>
//   <table data-table data-total="1240">
//     <thead><tr><th><input type="checkbox" aria-label="Bu sayfadakilerin tümünü seç"></th><th data-sort="text">Müşteri</th><th data-sort="number">Tutar</th></tr></thead>
//     <tbody><tr data-id="4821"><td><input type="checkbox" aria-label="4821'i seç"></td><th scope="row">…</th><td data-value="1249.9">₺1.249,90</td></tr> …
// data-sort: text, number or date (ISO in data-value). data-value on a cell is what gets sorted when it differs from the text.
// A preset aria-sort on a header states the order the rows already have. Ranked words (Gecikti, Yolda, Teslim edildi): data-sort="text"
// with data-value="1", "2", "3", so the first press shows the most urgent.
// data-total: rows matching the filter on all pages; more than on this page → offers to take them all.
// Events on the table, bubbling: "table:sort" { column, direction }, "table:select" { ids, all }. For server-side sorting, set
// data-remote and answer "table:sort" yourself. Rows keep their selection by id: after replacing <tbody> call table.refresh().
const num = (s) => { const t = s.replace(/[^\d.,-]/g, ''); return +(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t); }; // '₺1.249,90', '1.250', '12.5'
export function enhance(table) {
  if (table.refresh) return table.refresh(); // set up already: put back what a server update removed
  const body = () => table.tBodies[0], rows = () => [...body().rows], seen = () => rows().filter((r) => !r.hidden), box = (r) => r.querySelector('input[type=checkbox]'), heads = () => [...table.tHead.rows[0].cells];
  const bulk = (table.closest('[data-table-area]') || document).querySelector('[data-bulk]'), top = table.tHead.querySelector('input[type=checkbox]'), chosen = new Set(), total = () => +table.dataset.total || 0;
  let all = false, last = null; const word = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' }), nf = new Intl.NumberFormat('tr');
  // Sorting: a button in the header, the arrow only as decoration, equal rows stay in the order they were in.
  const sortable = () => heads().forEach((th, i) => {
    const kind = th.dataset.sort; if (!kind || th.querySelector('.sirala')) return;
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'sirala' }); b.append(...th.childNodes); th.append(b);
    const first = kind === 'text' ? 'ascending' : 'descending'; // biggest and newest first, names from A
    b.onclick = () => {
      const now = th.getAttribute('aria-sort'), dir = now ? (now === 'ascending' ? 'descending' : 'ascending') : first;
      heads().forEach((h) => h.removeAttribute('aria-sort')); th.setAttribute('aria-sort', dir);
      if (!('remote' in table.dataset)) {
        const val = (r) => { const c = r.cells[i], v = c.dataset.value ?? c.textContent.trim(); return v === '' || v === '-' ? null : kind === 'number' ? (c.dataset.value ? +v : num(v)) : v; }, s = dir === 'ascending' ? 1 : -1;
        body().append(...rows().map((r) => [r, val(r)]).sort(([, a], [, c]) => (a === null || c === null ? (a === null) - (c === null) : s * (kind === 'text' ? word.compare(a, c) : a < c ? -1 : a > c ? 1 : 0))).map(([r]) => r)); // empty cells last, both ways
      }
      table.dispatchEvent(new CustomEvent('table:sort', { bubbles: true, detail: { column: i, direction: dir } }));
    };
  });
  const show = (tell = true) => {
    const list = seen(), on = list.filter((r) => chosen.has(r.dataset.id)).length;
    rows().forEach((r) => { const b = box(r), v = all || chosen.has(r.dataset.id); if (b) b.checked = v; r.toggleAttribute('data-chosen', v); });
    if (top) { top.checked = all || (on > 0 && on === list.length); top.indeterminate = !all && on > 0 && on < list.length; }
    if (bulk) {
      const n = all ? total() : chosen.size, out = bulk.querySelector('span'); bulk.hidden = !n; out.setAttribute('role', 'status'); out.textContent = n ? `${nf.format(n)} kayıt seçili` : '';
      bulk.querySelector('[data-more]')?.remove();
      if (n && !all && on === list.length && total() > list.length) { const m = Object.assign(document.createElement('button'), { type: 'button', textContent: `Süzgece uyan ${nf.format(total())} kaydın tümünü seç` }); m.dataset.more = ''; m.onclick = () => { all = true; show(); }; out.after(m); }
    }
    if (tell) table.dispatchEvent(new CustomEvent('table:select', { bubbles: true, detail: { ids: [...chosen], all } }));
  };
  const set = (r, v) => { if (r.dataset.id) chosen[v ? 'add' : 'delete'](r.dataset.id); };
  table.addEventListener('click', (e) => {
    if (e.target !== top && (!e.target.matches('input[type=checkbox]') || e.target !== box(e.target.closest('tr')))) return; // a "Yayında" box in the row is not the selection
    const v = e.target.checked;
    if (all) { all = false; chosen.clear(); seen().forEach((r) => set(r, true)); } // leaving "all 1.240": this page stays chosen
    if (e.target === top) seen().forEach((r) => set(r, v));
    else { const r = e.target.closest('tr'), list = seen(), a = list.indexOf(last), z = list.indexOf(r); // Shift: everything between
      (e.shiftKey && a > -1 ? list.slice(Math.min(a, z), Math.max(a, z) + 1) : [r]).forEach((x) => set(x, v)); last = r; }
    show();
  });
  table.addEventListener('mousedown', (e) => { if (e.shiftKey && e.target.closest('td, th')) e.preventDefault(); }); // no text selection while picking a range
  table.clearChosen = () => { all = false; chosen.clear(); show(); }; (table.refresh = () => { sortable(); show(false); })();
}
document.querySelectorAll('[data-table]').forEach(enhance);
