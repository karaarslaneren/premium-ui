// Type-to-find list on top of a native <select data-search>. The select keeps the value, so the form posts as before
// and works without JavaScript. Rules: references/component-craft.md, "Choosing the control". Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
// Style .cb, .cb input, .cb ul, .cb li, [aria-selected=true] (the row the arrows are on), .cb li[data-now] (the chosen one).
const fold = (t) => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
// Model numbers (data-search="kod"): spaces and dashes don't count, O = 0, I = L = 1, as people misread a type plate.
const code = (t) => fold(t).replace(/[^a-z0-9]/g, '').replace(/o/g, '0').replace(/[il]/g, '1');
export function combobox(select, { max = 50, none = 'Eşleşen yok' } = {}) {
  if (select.nextElementSibling?.matches('.cb')) return select.nextElementSibling.querySelector('input'); // set up already (React's development mode runs effects twice)
  const id = select.id || `cb${Math.random().toString(36).slice(2, 8)}`, box = document.createElement('div'), list = document.createElement('ul');
  const input = Object.assign(document.createElement('input'), { type: 'text', id, autocomplete: 'off', required: select.required, disabled: select.disabled, placeholder: select.dataset.placeholder || '' });
  const say = Object.assign(document.createElement('span'), { className: 'cb-say' }); say.setAttribute('role', 'status');
  say.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  box.className = 'cb'; box.style.position = 'relative'; list.id = `${id}-list`; list.hidden = true; list.setAttribute('role', 'listbox');
  for (const [k, v] of Object.entries({ role: 'combobox', autocorrect: 'off', spellcheck: 'false', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id })) input.setAttribute(k, v);
  for (const a of ['aria-describedby', 'aria-invalid', 'aria-label']) if (select.hasAttribute(a)) input.setAttribute(a, select.getAttribute(a));
  const label = select.labels?.[0]; if (label) { label.id ||= `${id}-label`; list.setAttribute('aria-labelledby', label.id); }
  select.id = `${id}-value`; if (label) label.htmlFor = id;
  select.hidden = true; select.required = false; select.tabIndex = -1; select.after(box); box.append(input, list, say);

  const read = () => [...select.options].filter((o) => o.value !== '' && !o.disabled).map((o) => ({ o, text: o.text, key: fold(o.text) })); let options = read();
  new MutationObserver(() => { options = read(); if (list.hidden) input.value = chosen(); }).observe(select, { childList: true, subtree: true }); // il changed, the ilçe list is new
  let rows = [], at = -1;
  const chosen = () => (select.value === '' ? '' : select.selectedOptions[0]?.text || '');
  const mark = (i) => { at = i; [...list.children].forEach((li, n) => li.setAttribute('aria-selected', n === i)); const li = list.children[i];
    if (li?.id) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant'); };
  const open = (all) => {
    const q = all ? '' : fold(input.value.trim());
    // Names that start with the text come first, then words that do, then the rest.
    const rank = (k) => (k.startsWith(q) ? 0 : k.includes(` ${q}`) ? 1 : 2);
    const c = select.dataset.search === 'kod' ? code(q) : '';
    const found = options.filter(({ key }) => key.includes(q) || (c.length > 1 && code(key).includes(c))); if (q) found.sort((a, b) => rank(a.key) - rank(b.key));
    rows = found.slice(0, max);
    list.replaceChildren(...rows.map(({ o, text }, i) => { const li = document.createElement('li'); li.id = `${list.id}-${i}`; li.setAttribute('role', 'option'); li.textContent = text; if (o.selected) li.dataset.now = ''; return li; }));
    if (!rows.length) { const li = document.createElement('li'); li.textContent = none; li.setAttribute('role', 'presentation'); list.append(li); }
    say.textContent = rows.length ? `${found.length} sonuç` : none;
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    // Above the field when there is no room below (keyboard open on a phone).
    const r = input.getBoundingClientRect(), room = (visualViewport?.height ?? innerHeight) - r.bottom; list.classList.toggle('up', room < Math.min(list.offsetHeight, 220) && r.top > room);
    mark(all ? rows.findIndex(({ o }) => o.selected) : q && rows.length ? 0 : -1);
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); mark(-1); };
  const take = (row) => { const before = select.value; select.value = row ? row.o.value : ''; input.value = chosen(); close(); if (select.value !== before) select.dispatchEvent(new Event('change', { bubbles: true })); };
  input.value = chosen();
  input.addEventListener('input', () => open());
  input.addEventListener('click', () => { if (list.hidden) { open(true); input.select(); } });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const n = rows.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) return open(true); if (n) mark(e.key === 'ArrowDown' ? (at + 1) % n : (at <= 0 ? n : at) - 1); }
    else if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); if (at > -1) take(rows[at]); } // the list is open: Enter picks, it doesn't send the form
    else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); input.value = chosen(); close(); }
  });
  // Leaving: an exact name counts, an emptied field clears, half a word goes back to what was chosen.
  input.addEventListener('blur', () => { const q = fold(input.value.trim()); if (!q) take(null); else if (input.value === chosen()) close(); /* two customers may share a name */ else { const hit = options.find(({ key }) => key === q); if (hit) take(hit); else { input.value = chosen(); close(); } } });
  select.addEventListener('change', () => { if (list.hidden) input.value = chosen(); }); // value set from outside: fire change on the select
  list.addEventListener('mousedown', (e) => e.preventDefault()); // keeps focus in the field
  list.addEventListener('click', (e) => { const i = [...list.children].indexOf(e.target.closest('[role=option]')); if (i > -1) take(rows[i]); });
  select.form?.addEventListener('reset', () => setTimeout(() => { input.value = chosen(); close(); }));
  return input;
}
document.querySelectorAll('select[data-search]').forEach((s) => combobox(s));
