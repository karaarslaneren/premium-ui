// premium-ui keeps check (references/redesign.md §3). Paste into the browser
// tool's JavaScript runner on a page of the project, like verify.js.
//
// Before the redesign: run it as is on each route. The result is the page's
// inventory (links, forms, fields, bindings, handlers, test ids, ids,
// headings, images, scripts). Save it as .premium-ui/before/<route>.json.
//
// After the redesign: prepend `window.__PUI_BEFORE = <that JSON>;` and run it
// on the same route. The result lists what the new page lost:
//   fail — links, forms, fields, bindings, handler attributes, test ids, ids
//          that links or aria point to: scripts, tests or users depend on them.
//   warn — other ids, headings, images, scripts, framework handler counts.
// Every loss is restored, or recorded with a reason the user agrees to.
// Closed menus and dialogs count only if they are in the DOM: open them, or
// run once with them open, when they render on demand.
(() => {
  const norm = (href) => {
    try {
      const u = new URL(href, location.href);
      if (u.origin !== location.origin) return u.href;
      // A jump within this page is kept as the bare #anchor, so it survives a route rename.
      if (u.hash && u.pathname === location.pathname && u.search === location.search) return u.hash;
      return u.pathname + u.search + u.hash;
    } catch { return href; }
  };
  const label = (el) => (el.innerText || el.getAttribute('aria-label') || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const uniq = (a) => [...new Set(a)];
  const handlerAttr = /^(on[a-z]+|wire:(?!model|key|ignore|loading|target|init)[a-z.:-]+|x-on:|@[a-z]|v-on:|hx-(get|post|put|patch|delete|trigger|target|swap)|phx-[a-z-]+|data-action|ng-click|\(click\))/i;
  const bindAttr = /^(wire:model[a-z.]*|x-model[a-z.]*|v-model[a-z.:]*|\[\(ngModel\)\])$/i;
  const all = [...document.querySelectorAll('body *')];

  const inv = {
    url: location.pathname,
    links: uniq([...document.querySelectorAll('a[href]')].map((a) => norm(a.getAttribute('href')))),
    forms: uniq([...document.forms].map((f) => `${(f.getAttribute('method') || 'get').toLowerCase()} ${f.getAttribute('action') ? norm(f.getAttribute('action')) : '(this page)'}`)),
    fields: uniq([...document.querySelectorAll('input, select, textarea')].filter((f) => f.type !== 'submit' && f.type !== 'button').map((f) => f.name ? `name=${f.name}` : f.id ? `#${f.id}` : `${f.type || f.tagName.toLowerCase()} "${f.placeholder || f.getAttribute('aria-label') || ''}"`)),
    bindings: [], handlers: [],
    testIds: uniq(all.flatMap((el) => ['data-testid', 'data-test', 'data-cy', 'data-qa'].map((a) => el.getAttribute(a) && `${a}=${el.getAttribute(a)}`).filter(Boolean))),
    ids: uniq(all.filter((el) => el.id).map((el) => el.id)),
    referencedIds: [],
    headings: uniq([...document.querySelectorAll('h1, h2, h3')].map((h) => h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)).filter(Boolean)),
    images: uniq([...document.images].map((i) => (i.getAttribute('src') || '').split('?')[0].split('/').pop()).filter(Boolean)),
    scripts: uniq([...document.scripts].map((s) => s.getAttribute('src')).filter(Boolean).map((s) => s.split('?')[0])),
    framework: {},
  };
  for (const el of all) {
    for (const a of el.attributes) {
      if (bindAttr.test(a.name)) inv.bindings.push(`${a.name}="${a.value}"`);
      else if (handlerAttr.test(a.name)) inv.handlers.push(`${a.name}="${a.value.slice(0, 60)}"`);
    }
    // React and Vue keep handlers on the node, not in attributes: count them per event.
    const rk = Object.keys(el).find((k) => k.startsWith('__reactProps$'));
    if (rk) for (const p of Object.keys(el[rk] || {})) if (/^on[A-Z]/.test(p)) inv.framework[`react ${p}`] = (inv.framework[`react ${p}`] || 0) + 1;
    if (el._vei) for (const p of Object.keys(el._vei)) inv.framework[`vue ${p}`] = (inv.framework[`vue ${p}`] || 0) + 1;
    for (const a of ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for']) (el.getAttribute(a) || '').split(/\s+/).filter(Boolean).forEach((id) => inv.referencedIds.push(id));
  }
  inv.links.filter((h) => h.startsWith('#')).forEach((h) => inv.referencedIds.push(h.slice(1)));
  inv.bindings = uniq(inv.bindings); inv.handlers = uniq(inv.handlers); inv.referencedIds = uniq(inv.referencedIds.filter(Boolean));

  const before = window.__PUI_BEFORE;
  if (!before) return inv;

  // Compare with the record taken before the redesign.
  const lost = (k) => (before[k] || []).filter((x) => !(inv[k] || []).includes(x));
  const fail = {}, warn = {}, kept = {};
  for (const k of ['links', 'forms', 'fields', 'bindings', 'handlers', 'testIds']) {
    const l = lost(k); if (l.length) fail[k] = l;
    kept[k] = `${(before[k] || []).length - l.length}/${(before[k] || []).length}`;
  }
  const refLost = (before.referencedIds || []).filter((id) => (before.ids || []).includes(id) && !inv.ids.includes(id));
  if (refLost.length) fail.referencedIds = refLost;
  const idLost = lost('ids').filter((id) => !refLost.includes(id));
  if (idLost.length) warn.ids = idLost;
  for (const k of ['headings', 'images', 'scripts']) { const l = lost(k); if (l.length) warn[k] = l; }
  const fw = Object.entries(before.framework || {}).filter(([k, n]) => (inv.framework[k] || 0) < n).map(([k, n]) => `${k}: ${n} → ${inv.framework[k] || 0}`);
  if (fw.length) warn.framework = fw;
  return {
    url: location.pathname, before: before.url,
    status: Object.keys(fail).length ? 'fail' : Object.keys(warn).length ? 'warn' : 'pass',
    kept, lost: { fail, warn },
    note: 'fail: restore it, or record why it is gone (.premium-ui/dropped.md) and tell the user; warn: confirm each by eye. Headings and images may change on purpose in a full redesign.',
  };
})();
