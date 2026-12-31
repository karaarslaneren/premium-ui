// premium-ui keeps check (references/redesign.md §3). Paste into the browser
// tool's JavaScript runner on a page of the project, like verify.js.
//
// Before the redesign: run it as is on each route. The result is the page's
// inventory (links, forms, fields, bindings, handlers, test ids, ids,
// headings, images, scripts). Save it as .premium-ui/before/<route>.json.
//
// After the redesign: prepend `window.__PUI_BEFORE = <that JSON>;` and run it
// on the same route. The result lists what the new page lost:
//   fail — links (also one of several that share an address, like "#"), buttons,
//          forms, fields, bindings, handler attributes, test ids, ids that links or
//          aria point to: scripts, tests or users depend on them.
//   warn — facts: numbers and table cells that are nowhere on the new page; renamed
//          buttons; other ids, headings, images, scripts, framework handler counts.
// Public pages also get `seo` (redesign.md §3b): title, description, canonical, robots, headings, structured
// data, encoding, the words people find the page by, and dates a visitor can see are over.
//   fail: title, description, h1 or a structured-data type is gone; noindex appeared; canonical on a test host;
//         JSON-LD that doesn't parse or states a phone or price the page doesn't show; the page's address changed;
//         a dead old address. warn: before → after for each changed title, description or canonical; found-by words lost.
// Old addresses: set window.__PUI_ADDRESSES = ['/eski.html', '/hizmet.html#fiyat', '/liste.pdf'] (sitemap, Search
// Console, the server's log) in the after run. Each is requested once (GET), so leave out /logout and the like.
// Every loss is restored, or recorded with a reason the user agrees to.
// Closed menus and dialogs count only if they are in the DOM: open them, or
// run once with them open, when they render on demand.
(() => {
  const norm = (href) => {
    if (/^#?$/.test(href.trim())) return '#'; // a placeholder link stays one, whatever the page is called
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
  // Links that share an address are told apart by their words: seven menu items on "#" are seven links.
  const linkNames = {}; document.querySelectorAll('a[href]').forEach((a) => { const h = norm(a.getAttribute('href')), n = label(a) || a.querySelector('img[alt]')?.alt || ''; (linkNames[h] ||= []).includes(n) || linkNames[h].push(n); });
  // Everything a reader could look up: words with a digit in them, and table cells. Closed menus and SVG text count too.
  const facts = new Set(), tidy = (t) => t.replace(/\s+/g, ' ').trim();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode; if (n.parentElement.closest('script, style, noscript, template')) continue; for (const w of n.data.match(/\S*\d\S*/g) || []) facts.add(w.replace(/^[^\p{L}\d₺$€£%+-]+|[^\p{L}\d₺$€£%]+$/gu, '')); }
  document.querySelectorAll('td, tbody th').forEach((c) => { const t = tidy(c.textContent); if (t && t.length <= 60) facts.add(t); });

  const inv = {
    url: location.pathname,
    linkNames, buttons: uniq([...document.querySelectorAll('button, [role=button], input[type=submit], input[type=button], summary')].map(label).filter(Boolean)), facts: [...facts].filter(Boolean),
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

  // What a search engine reads. Kept apart from the rest, so an old record without it still compares.
  const low = (t) => t.toLocaleLowerCase('tr'), meta = (n) => document.querySelector(`meta[name="${n}" i]`)?.content.trim() || '';
  const canonOf = (d) => d.querySelector('link[rel~="canonical" i]')?.getAttribute('href') || '';
  const bodyText = (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script, style, noscript, template').forEach((e) => e.remove()); c.querySelectorAll('*').forEach((e) => e.append(' ')); return tidy(c.textContent); })();
  const words = (t) => low(t).match(/[\p{L}\d]{4,}/gu) || [], types = [], broken = [], unseen = [];
  const digits = bodyText.replace(/[\s.()/-]/g, '');
  const visit = (o, k = '') => {
    if (Array.isArray(o)) return o.forEach((x) => visit(x, k));
    if (o && typeof o === 'object') { if (o['@type']) types.push(...[o['@type']].flat()); return Object.entries(o).forEach(([n, v]) => visit(v, n)); }
    if (/^(telephone|faxNumber|price|lowPrice|highPrice)$/.test(k)) { const d = k.match(/Price|price/) ? String(o).replace(/[.,]00$/, '').replace(/\D/g, '') : String(o).replace(/\D/g, '').slice(-10); if (d && !digits.includes(d)) unseen.push(`${k}: ${o}`); }
  };
  document.querySelectorAll('script[type="application/ld+json" i]').forEach((s, i) => { try { visit(JSON.parse(s.textContent)); } catch (e) { broken.push(`block ${i + 1}: ${e.message}`); } });
  document.querySelectorAll('[itemtype]').forEach((e) => types.push(e.getAttribute('itemtype').split('/').pop()));
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), stale = [];
  const dated = [...document.querySelectorAll('td, p, li, dd, time, h1, h2, h3, div, span')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /\d/.test(n.data)));
  for (const e of dated) for (const m of e.textContent.matchAll(/\b(\d{1,2})[./](\d{1,2})[./]((?:19|20)\d\d)\b/g)) if (new Date(+m[3], m[2] - 1, +m[1]) < today && !/^\S{0,5}\s*(tarihinden\s+)?(itibaren|beri)/.test(e.textContent.slice(m.index + m[0].length))) stale.push(`${m[0]} in "${tidy(e.closest('tr') ? [...e.closest('tr').cells].map((c) => c.textContent).join(' ') : e.textContent).slice(0, 90)}"`);
  for (const m of bodyText.matchAll(/(?:©|copyright)[^\d]{0,12}((?:19|20)\d\d)(?!\s*[-–]\s*\d)/gi)) if (+m[1] < now.getFullYear()) stale.push(m[0]);
  const heads = [...document.querySelectorAll('h1, h2, h3')].map((h) => `${h.tagName.toLowerCase()} ${tidy(h.textContent)}`).filter((h) => h.length > 3);
  for (const t of [document.title, meta('description'), ...heads]) for (const y of t.match(/\b20\d\d\b/g) || []) if (+y <= now.getFullYear()) stale.push(`year ${y} in "${t.slice(0, 70)}"`);
  inv.seo = {
    title: tidy(document.title), description: meta('description'), robots: meta('robots'), canonical: canonOf(document), lang: document.documentElement.lang, charset: document.characterSet,
    headings: heads, types: uniq(types), words: bodyText.split(' ').length,
    foundBy: uniq(words([document.title, meta('description'), ...heads].join(' '))), stale: uniq(stale),
  };

  const before = window.__PUI_BEFORE;
  if (!before) return inv;

  // Compare with the record taken before the redesign.
  // MENÜ, Menü and "Menü:" are one label: a redesign that drops the capitals has lost nothing.
  const fold = (t) => t.toLocaleLowerCase('tr').replace(/\s*:$/, ''), foldAll = (a) => uniq((a || []).map(fold)), byWords = new Set(['buttons', 'headings']);
  const lost = (k) => { if (!byWords.has(k)) return (before[k] || []).filter((x) => !(inv[k] || []).includes(x)); const has = foldAll(inv[k]); return (before[k] || []).filter((x) => !has.includes(fold(x))); };
  const tell = (names) => { const n = foldAll(names); return n.length > 1 ? n.filter(Boolean) : n; }; // a picture link without a name beside a named one to the same address
  const fail = {}, warn = {}, kept = {};
  for (const k of ['links', 'forms', 'fields', 'bindings', 'handlers', 'testIds']) {
    const l = lost(k); if (l.length) fail[k] = l;
    kept[k] = `${(before[k] || []).length - l.length}/${(before[k] || []).length}`;
  }
  for (const [h, names] of Object.entries(before.linkNames || {})) { // the address is still there, but fewer links lead to it: a fault for "#", where each one does its own job; for a real address two may become one
    const now = tell(inv.linkNames[h]), was = tell(names); if (!now.length || now.length >= was.length) continue;
    ((h === '#' ? fail : warn).links ||= []).push(...was.filter((n) => !now.includes(n)).map((n) => `"${names.find((x) => fold(x) === n)}" → ${h}`));
  }
  if (before.buttons) { const l = lost('buttons'), added = foldAll(inv.buttons).filter((x) => !foldAll(before.buttons).includes(x)); kept.buttons = `${before.buttons.length - l.length}/${before.buttons.length}`; if (l.length) (l.length > added.length ? fail : warn).buttons = l; }
  const shows = (text, x) => { // "20" is not on the page because "%20" or "2026" is
    const e = x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp((/^\d/.test(x) ? '(?<![\\d%]|\\d[.,:])' : '') + e + (/\d$/.test(x) ? '(?!\\d|[.,:]\\d)' : '')).test(text);
  };
  if (before.facts) { // a cell may have become a sentence: look for it anywhere in the new page's text
    const text = tidy(document.body.textContent).toLocaleLowerCase('tr'), l = lost('facts').filter((x) => !shows(text, fold(x)) && !shows(text, fold(x).replace(/['’]\p{L}+$/u, ''))); /* "2001'de" stands there as "2001" */ kept.facts = `${before.facts.length - l.length}/${before.facts.length}`; if (l.length) warn.facts = l;
  }
  const names = Object.entries(before.linkNames || {}), total = names.reduce((n, [, v]) => n + tell(v).length, 0);
  if (total) kept.links = `${total - names.reduce((n, [h, v]) => n + Math.max(0, tell(v).length - tell(inv.linkNames[h]).length), 0)}/${total}`;
  const refLost = (before.referencedIds || []).filter((id) => (before.ids || []).includes(id) && !inv.ids.includes(id));
  if (refLost.length) fail.referencedIds = refLost;
  const idLost = lost('ids').filter((id) => !refLost.includes(id));
  if (idLost.length) warn.ids = idLost;
  for (const k of ['headings', 'images', 'scripts']) { const l = lost(k); if (l.length) warn[k] = l; }
  const fw = Object.entries(before.framework || {}).filter(([k, n]) => (inv.framework[k] || 0) < n).map(([k, n]) => `${k}: ${n} → ${inv.framework[k] || 0}`);
  if (fw.length) warn.framework = fw;
  let seo;
  if (before.seo) {
    const a = before.seo, b = inv.seo, f = [], w = [], h1 = (s) => s.headings.filter((h) => h.startsWith('h1 ')), same = (x, y) => low(x) === low(y);
    const count = (list, has) => `${list.filter(has).length}/${list.length}`, text = low(bodyText), nowHeads = b.headings.map((h) => low(h.slice(3)));
    if (before.url !== location.pathname) f.push(`address: ${before.url} → ${location.pathname} (keep the old one, or answer it with a 301 to this page)`);
    for (const k of ['title', 'description', 'canonical']) if (a[k] !== b[k]) (a[k] && !b[k] ? f : w).push(`${k}: "${a[k]}" → "${b[k]}"`);
    if (h1(a).length && !h1(b).length) f.push('h1: gone'); else if (h1(a)[0] && !same(h1(a)[0], h1(b)[0])) w.push(`h1: "${h1(a)[0].slice(3)}" → "${h1(b)[0].slice(3)}"`);
    if (/noindex|none/i.test(b.robots) && !/noindex|none/i.test(a.robots)) f.push(`robots: "${b.robots}" hides the page from search`);
    if (b.canonical) { const u = new URL(b.canonical, location.href); if (/^(localhost|127\.|\[::1\])|\.(local|test)$|(^|[.-])(staging|preview|dev|test)[.-]/i.test(u.hostname)) f.push(`canonical: points at a test host (${u.hostname})`); else if (u.pathname !== location.pathname) w.push(`canonical: names another page (${u.pathname})`); }
    a.types.filter((t) => !b.types.includes(t)).forEach((t) => f.push(`structured data: ${t} gone`));
    broken.forEach((x) => f.push(`structured data does not parse, ${x}`)); unseen.forEach((x) => f.push(`structured data says what the page doesn't show: ${x}`));
    if (/�|Ã[¼¶§‡œ–]|Ä[±Ÿ°ž]|Å[Ÿž]/.test(bodyText + b.title)) f.push('letters broken by a wrong encoding');
    const gone = a.foundBy.filter((x) => !text.includes(x) && !low(b.title + b.description).includes(x)); if (gone.length) w.push(`words people could find the page by, now nowhere on it: ${gone.join(', ')}`);
    if (b.words < a.words * 0.7) w.push(`text: ${a.words} → ${b.words} words`);
    b.stale.forEach((x) => w.push(`over or ending, ask the owner: ${x}`));
    seo = { fail: f, warn: w, headings: count(a.headings, (h) => nowHeads.includes(low(h.slice(3)))), foundBy: `${a.foundBy.length - gone.length}/${a.foundBy.length}`, added: b.types.filter((t) => !a.types.includes(t)).map((t) => `structured data: ${t}`) };
    if (window.__PUI_ADDRESSES) { // synchronous on purpose: the result stays a plain value for every runner
      const pages = {}, dead = [], moved = [];
      const get = (path) => (pages[path] ||= (() => { const x = new XMLHttpRequest(); try { x.open('GET', path, false); x.send(); } catch { return { status: 0 }; } const u = x.responseURL ? new URL(x.responseURL) : 0; return { status: x.status, at: u && u.pathname + u.search, doc: /html/.test(x.getResponseHeader('content-type') || '') && new DOMParser().parseFromString(x.responseText, 'text/html') }; })());
      for (const raw of window.__PUI_ADDRESSES) {
        const u = new URL(raw, location.href), p = u.pathname + u.search, r = get(p), id = decodeURIComponent(u.hash.slice(1));
        if (r.status !== 200) dead.push(`${raw} → ${r.status || 'no answer'}`); else if (id && r.doc && !r.doc.getElementById(id) && !r.doc.getElementsByName(id).length) dead.push(`${raw} → page answers, #${id} is gone`);
        if (r.status === 200 && r.at !== p) moved.push(`${raw} → ${r.at}`);
      }
      const n = window.__PUI_ADDRESSES.length; seo.addresses = `${n - dead.length}/${n}`; dead.forEach((x) => f.push(`old address: ${x}`));
      if (moved.length) { seo.moved = moved; if (moved.length > 2 && uniq(moved.map((m) => m.split(' → ')[1])).length === 1) w.push(`${moved.length} old addresses all lead to one page: send each to its own successor`); }
      const titles = {}; for (const [p, r] of Object.entries(pages)) if (r.doc && r.status === 200 && r.at === p) (titles[tidy(r.doc.title)] ||= []).push(p);
      for (const [t, ps] of Object.entries(titles)) if (ps.length > 1) w.push(`the same title "${t}" on ${ps.join(', ')}`);
    }
    if (f.length) fail.seo = f; if (w.length) warn.seo = w; delete seo.fail; delete seo.warn;
  }
  return {
    url: location.pathname, before: before.url,
    status: Object.keys(fail).length ? 'fail' : Object.keys(warn).length ? 'warn' : 'pass',
    kept, ...(seo && { seo }), lost: { fail, warn },
    note: 'fail: restore it, or record why it is gone (.premium-ui/dropped.md) and tell the user; warn: confirm each by eye; a missing fact is restored unless the user agreed. Headings and images may change on purpose in a full redesign.',
  };
})();
