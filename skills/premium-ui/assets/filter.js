// Filtered list with live counts, URL state and a way out of an empty result.
// Markup and rules: references/recipes.md, "Filtered list". Needs <script type="module">. After a page swap without a load (wire:navigate): call filterList() again.
// Each <li> carries its values per group, several with a space between: data-tur="masa" data-model="nv7120 tr814". Change the Turkish strings to the site's own.
const done = new WeakSet();
export function filterList() {
  const flt = document.getElementById('flt'), sum = document.getElementById('sum'); if (!flt || done.has(flt)) return; done.add(flt);
  const items = [...document.querySelectorAll('#list > li')], boxes = [...flt.querySelectorAll('input')];
  const groups = [...new Set(boxes.map((b) => b.name))], label = (b) => b.parentElement.firstElementChild.nextSibling.textContent.trim();
  const chosen = () => Object.fromEntries(groups.map((g) => [g, boxes.filter((b) => b.name === g && b.checked).map((b) => b.value)]));
  const hits = (c) => items.filter((li) => groups.every((g) => !c[g].length || (li.dataset[g] || '').split(' ').some((v) => c[g].includes(v)))); // "or" inside a group, "and" between groups
  function draw() {
    const c = chosen(), left = hits(c);
    items.forEach((li) => { li.hidden = !left.includes(li); });
    boxes.forEach((b) => { const n = hits({ ...c, [b.name]: [b.value] }).length; b.parentElement.querySelector('span').textContent = n; b.parentElement.classList.toggle('none', !n && !b.checked); });
    sum.textContent = `${left.length} ürün`;
    if (left.length || !items.length) return;
    const way = groups.filter((g) => c[g].length).map((g) => [g, hits({ ...c, [g]: [] }).length]).sort((x, y) => y[1] - x[1])[0];
    const btn = Object.assign(document.createElement('button'), { type: 'button', textContent: `${boxes.filter((b) => b.name === way[0] && b.checked).map(label).join(', ')} seçimini kaldır (${way[1]} ürün)` });
    btn.onclick = () => { boxes.forEach((b) => { if (b.name === way[0]) b.checked = false; }); go(); boxes.find((b) => b.name === way[0]).focus(); };
    sum.textContent = 'Bu seçimlerin hepsine uyan ürün yok. '; sum.append(btn);
  }
  const go = () => { const p = new URLSearchParams(location.search); groups.forEach((g) => p.delete(g)); new FormData(flt).forEach((v, k) => p.append(k, v)); p.delete('sayfa'); const q = p.toString(); /* ?q= stays */ history.pushState(null, '', q ? '?' + q : location.pathname); draw(); };
  const read = () => { const q = new URLSearchParams(location.search); boxes.forEach((b) => { b.checked = q.getAll(b.name).includes(b.value); }); draw(); };
  flt.addEventListener('change', go); addEventListener('popstate', () => { if (flt.isConnected) read(); }); flt.querySelector('button').hidden = true; read();
}
filterList();
