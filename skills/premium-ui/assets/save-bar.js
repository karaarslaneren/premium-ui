// Settings and long forms: a bar that appears on the first change, names what changed and goes away when it is undone.
//   <form data-save> … <div data-bar><p role="status"></p><button type="reset">Vazgeç</button><button>Kaydet</button></div></form>
// Rules: references/panel-patterns.md §11. Styles: pieces.css. Without JavaScript the two buttons simply stay visible.
// Each control is compared with its own default (the value the server printed), so fields the browser refilled on Back
// count as unsaved. If the server prints a rejected value back, give the stored one in data-stored="…".
// Saving with fetch: preventDefault on submit, and once the server says yes call saveBar(form).saved().
// Not seen: hidden inputs, added or removed rows, controlled React inputs (compare your own state there).
const bars = new WeakMap(), one = (n) => n.toLocaleString('tr');
const box = (el) => el.type === 'checkbox' || el.type === 'radio', pick = (el) => el.tagName === 'SELECT';
const read = (el) => (box(el) ? el.checked : pick(el) ? [...el.options].map((o) => o.selected) : el.type === 'file' ? el.files.length : el.value);
function stored(el) {
  if (box(el)) return el.defaultChecked; if (el.type === 'file') return 0;
  if (el.tagName === 'INPUT') { const f = document.createElement('form'); f.append(el.cloneNode()); f.reset(); return f.firstChild.value; } // as the browser rewrites it: #FF0000 → #ff0000, an empty range → 50
  if (!pick(el)) return el.defaultValue;
  const o = [...el.options], d = o.map((x) => x.defaultSelected), last = d.lastIndexOf(true); if (el.multiple) return d;
  const at = last >= 0 ? last : o.findIndex((x) => !x.disabled); return o.map((_, i) => i === at); // what a reset would choose
}
function write(el, v) { if (box(el)) el.checked = v; else if (pick(el)) v.forEach((s, i) => { if (el.options[i]) el.options[i].selected = s; }); else if (el.type !== 'file') el.value = v; }
function store(el, v) { // make v the new default without touching what is on screen now
  const now = read(el);
  if (box(el)) el.defaultChecked = v; else if (pick(el)) v.forEach((s, i) => { if (el.options[i]) el.options[i].defaultSelected = s; }); else if (el.type !== 'file') el.defaultValue = v;
  write(el, now);
}
export function saveBar(form) {
  if (bars.has(form)) return bars.get(form);
  const bar = form.querySelector('[data-bar]'), say = bar.querySelector('[role=status]'), buttons = [...bar.querySelectorAll('button')];
  const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Geri getir', hidden: true }); bar.append(back); say.tabIndex = -1;
  let sent = null, dropped = null;
  const fields = () => [...form.elements].filter((el) => /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(hidden|submit|button|reset|image)$/.test(el.type));
  const changed = () => fields().filter((el) => String(read(el)) !== String(stored(el)));
  const name = (el) => { const l = (el.type === 'radio' && el.closest('fieldset')?.querySelector('legend')) || el.labels?.[0]; const t = l?.cloneNode(true); t?.querySelectorAll('input, select, textarea, button').forEach((x) => x.remove()); return (t?.textContent || el.getAttribute('aria-label') || el.name).trim().replace(/\s+/g, ' '); };
  const ask = (e) => { e.preventDefault(); e.returnValue = true; };
  function show(state, text) {
    const held = document.activeElement; if (!back.isConnected) bar.append(back); // a server update took it away
    bar.dataset.state = state; if (say.textContent !== text) say.textContent = text;
    buttons.forEach((b) => { b.hidden = state !== 'dirty'; }); back.hidden = state !== 'dropped';
    if (held?.hidden && bar.contains(held)) say.focus(); // the pressed button is gone: keep the place
    if (state === 'dirty') addEventListener('beforeunload', ask); else removeEventListener('beforeunload', ask); // only while there is something to lose
  }
  function check() {
    const names = [...new Set(changed().map(name))], n = names.length;
    if (n) { dropped = null; show('dirty', `${one(n)} değişiklik: ${names.slice(0, 2).join(', ')}${n > 2 ? ` ve ${one(n - 2)} alan daha` : ''}`); }
    else if (bar.dataset.state === 'dirty' || !bar.dataset.state) show('clean', '');
  }
  const api = {
    check,
    saved(at = new Date()) { // what was sent is stored; anything typed while it was on its way stays unsaved
      (sent || new Map(fields().map((el) => [el, read(el)]))).forEach((v, el) => store(el, v)); sent = null;
      show('saved', `Kaydedildi · ${at.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })}`); check();
    },
  };
  form.addEventListener('input', check); form.addEventListener('change', check);
  form.addEventListener('reset', () => {
    const was = changed().map((el) => [el, read(el)]), n = new Set(was.map(([el]) => name(el))).size;
    setTimeout(() => { if (changed().length) return check(); dropped = was; if (n) show('dropped', `${one(n)} değişiklikten vazgeçildi`); });
  });
  back.addEventListener('click', () => { const list = dropped || []; list.forEach(([el, v]) => write(el, v)); list.forEach(([el]) => el.dispatchEvent(new Event('change', { bubbles: true }))); check(); });
  addEventListener('submit', (e) => { // last in line: a handler on the form has already decided
    if (e.target !== form) return; sent = new Map(fields().map((el) => [el, read(el)]));
    if (!e.defaultPrevented) removeEventListener('beforeunload', ask); // a normal post leaves the page on purpose
  });
  addEventListener('pageshow', check); // values the browser filled back in
  form.querySelectorAll('[data-stored]').forEach((el) => store(el, box(el) ? el.dataset.stored === '1' : pick(el) ? [...el.options].map((o) => o.value === el.dataset.stored) : el.dataset.stored));
  bars.set(form, api); check(); return api;
}
document.querySelectorAll('form[data-save]').forEach(saveBar);
