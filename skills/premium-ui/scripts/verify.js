// premium-ui page audit. Paste the whole file into the browser tool's
// JavaScript runner (or DevTools console) on the page under test; the last
// expression is the JSON report. Run it after animations have settled, once
// at 1440×900 and once at 375×812, light and dark.
//
// Deterministic checks: horizontal overflow, centred content cut at its start
// (`outOfReach`), small hit areas, text contrast
// (WCAG AA), infinite animations under reduced motion, non-composited
// animated properties, large areas redrawn without end (`endlessPaint`), images without alt / size, blurry or squashed, fonts without swap,
// document basics, performance (LCP, CLS, weight, long frames; lab numbers, warn only).
// Font match (`fontMatch`): weights used but not loaded, letters outside the
// loaded subset, form controls on the system face, a second face that looks
// shrunk in its line, too many families.
// Heuristic: focus styles (confirm with the Tab key), and the countable AI
// tells from visual-critique.md §2b (`ai*` checks, warn only), hijacked
// scroll (`nativeScroll`) and per-letter split text (`splitText`).
// Page shape (§10, warn only): first screen (`aiFold`), words per screen
// (`aiWordBudget`), cards inside cards, grid tracks that can't shrink,
// `overflow-x: hidden` / 100vw, and unverifiable proof (`aiProof`).
// Forms, panels, phones (§11, warn only except `controlNames`): field labels,
// types and borders, controls with no name or out of the keyboard's reach,
// numbers in tables, equal stat tiles (`aiStatTiles`), unnamed charts, text
// under 12px, Turkish capitals and stiff copy, fixed bars trapped in a
// transformed parent, sticky parts that never stick (`stickyStuck`), shortened names that
// read the same (`cutAlike`), a line clamp that leaks (`clampBroken`), a table column
// hidden by its box (`tableCut`), the same in every row (`sameColumn`), rows as tall cards on a phone (`cardRows`), Tab running against the eye (`tabOrder`),
// a link that calls another number than it shows (`wrongNumber`), a discount its two prices don't give (`wrongDiscount`),
// text against the screen edge (`textAtEdge`), links to a spot on the page that is missing or lands under the
// bar (`jumpLinks`), fixed bars eating a phone screen, color-scheme.
//
// Optional inputs, set before this file runs (prepend the line):
//   window.__PUI_WAIVERS = [{ check, match?, page?, reason }]  — the project's
//     `.premium-ui/waivers.json`; a warn the design answers on purpose.
//     Fails can't be waived; weak, boilerplate or reused reasons are rejected.
//   window.__PUI_MARKS = true  — tag each element named in a warn or fail with
//     data-pui-mark="<check> …", for `story.mjs` to draw redlines on.
//   window.__PUI_PROBE = true  — also list text whose background is an image,
//     gradient or media (`contrastProbe`), for `scenes.mjs --contrast` to
//     measure on real pixels.
(() => {
  const MAX = 12; // items listed per check
  if (!innerWidth || !innerHeight || document.visibilityState === 'hidden') {
    return { error: `page is not visible (viewport ${innerWidth}×${innerHeight}, ${document.visibilityState}): bring the tab to the front and run again` };
  }
  if (!document.body) return { error: 'the page is still loading (no <body> yet): wait for it and run again' };
  const vw = document.documentElement.clientWidth;
  const report = { url: location.href, viewport: `${innerWidth}×${innerHeight}`, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, checks: {} };

  const named = new Map(); // selector text → element, for __PUI_MARKS
  const sel = (el) => {
    if (!el || el === document) return 'document';
    let s = el.tagName.toLowerCase();
    if (el.id) s = `${s}#${el.id}`;
    else {
      const cls = [...el.classList].filter((c) => !/[:[\]/]/.test(c)).slice(0, 3);
      if (cls.length) s += '.' + cls.join('.');
      const text = (el.innerText || (el.closest('svg') && !el.children.length && el.textContent) || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (text) s = `${s} "${text}"`;
    }
    if (window.__PUI_MARKS && el.nodeType === 1) named.set(s, el);
    return s;
  };
  // Open shadow roots (web components) are part of the page: contrast, targets, focus and images look inside them.
  const roots = [document]; for (const root of roots) for (const el of root.querySelectorAll('*')) if (el.shadowRoot) roots.push(el.shadowRoot);
  const deep = (q) => roots.flatMap((root) => [...root.querySelectorAll(q)]);
  const parentOf = (el) => el.assignedSlot || el.parentElement || el.getRootNode().host || null;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  // Text for screen readers only (sr-only, a skip link at rest): there is nothing to see or tap.
  const srOnly = (el) => {
    for (let p = el, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) {
      const cs = getComputedStyle(p); if (!/absolute|fixed/.test(cs.position)) continue;
      const r = p.getBoundingClientRect();
      if ((r.width <= 1 || r.height <= 1) && cs.overflow !== 'visible') return true;
      if (/^inset\((50|100)%/.test(cs.clipPath) || /^rect\((0px|1px)(, ?(0px|1px)){3}\)$/.test(cs.clip)) return true;
    }
    return false;
  };
  // What a finger can hit: the box plus an absolute ::before / ::after that enlarges it.
  const hitBox = (el) => {
    const r = el.getBoundingClientRect(), box = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, own = getComputedStyle(el);
    if (own.position !== 'static' && own.pointerEvents !== 'none' && !/hidden|clip/.test(own.overflow)) for (const w of ['::before', '::after']) {
      const s = getComputedStyle(el, w);
      if (s.content === 'none' || s.position !== 'absolute' || s.display === 'none' || s.pointerEvents === 'none') continue;
      const m = new DOMMatrix(s.transform === 'none' ? '' : s.transform), x = r.left + el.clientLeft + parseFloat(s.left) + m.e, y = r.top + el.clientTop + parseFloat(s.top) + m.f;
      const wide = parseFloat(s.width), high = parseFloat(s.height);
      if ([x, y, wide, high].some(Number.isNaN)) continue;
      box.left = Math.min(box.left, x); box.top = Math.min(box.top, y); box.right = Math.max(box.right, x + wide); box.bottom = Math.max(box.bottom, y + high);
    }
    return { ...box, width: box.right - box.left, height: box.bottom - box.top };
  };
  // Twelve identical lines hide the other findings: one line, "×12".
  const fold = (items) => { const n = new Map(); items.forEach((i) => n.set(i, (n.get(i) || 0) + 1)); return [...n].map(([i, c]) => (c > 1 ? `${i} ×${c}` : i)); };
  const add = (name, status, items = [], note) => {
    report.checks[name] = { status, count: items.length, items: fold(items).slice(0, MAX), ...(note ? { note } : {}) };
    if (window.__PUI_MARKS && (status === 'warn' || status === 'fail')) {
      for (const item of items) for (const [s, el] of named) {
        const at = String(item).indexOf(s), before = String(item)[at - 1], after = String(item)[at + s.length];
        if (at < 0 || (at > 0 && !/[\s(]/.test(before)) || (after !== undefined && !/[\s):,]/.test(after))) continue;
        const had = (el.getAttribute('data-pui-mark') || '').split(' ').filter(Boolean);
        if (!had.includes(name)) el.setAttribute('data-pui-mark', [...had, name].join(' '));
      }
    }
    named.clear();
  };

  // Colour parsing through canvas handles rgb(), oklch(), color(), named colours.
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const rgba = (str) => {
    if (cache.has(str)) return cache.get(str);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000'; ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const out = { r, g, b, a: a / 255 };
    cache.set(str, out);
    return out;
  };
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a), a: 1,
  });
  const lum = ({ r, g, b }) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

  // 1. Horizontal overflow, and who causes it: a box, a hidden label that left its scroller, a long word, a ::before / ::after
  {
    const items = [];
    const holds = (s, fixed) => s.transform !== 'none' || s.translate !== 'none' || s.scale !== 'none' || s.rotate !== 'none' || s.filter !== 'none' || s.perspective !== 'none'
      || /paint|layout|strict|content/.test(s.contain) || /transform|filter|perspective/.test(s.willChange) || (!fixed && s.position !== 'static');
    // An absolute box is cut only by ancestors that hold it: a scroller without `position` lets it out.
    const cutBy = (el, pos = getComputedStyle(el).position) => {
      let escaped = null;
      for (let p = el; (p = p.parentElement) && p !== document.body;) {
        const s = getComputedStyle(p), out = /absolute|fixed/.test(pos) && !holds(s, pos === 'fixed'), cuts = /(hidden|auto|scroll|clip)/.test(s.overflowX);
        if (cuts && !out) return { cut: true };
        if (cuts) escaped ||= p;
        if (!out) pos = s.position;
      }
      return { cut: pos === 'fixed', escaped }; // a fixed box never widens the page
    };
    if (document.documentElement.scrollWidth > vw) {
      const seen = new Set(), all = document.body.querySelectorAll('*');
      for (const el of all) {
        if (items.length >= MAX) break;
        if ([...seen].some((s) => s.contains(el))) continue;
        const r = el.getBoundingClientRect(); if (!r.width || r.right <= vw + 1) continue;
        const { cut, escaped } = cutBy(el); if (cut) continue;
        seen.add(el); items.push(`${sel(el)} right=${Math.round(r.right)} > ${vw}${escaped ? `: absolute, so ${sel(escaped)} doesn't cut it; give that box position: relative` : ''}`);
      }
      if (!items.length) for (const el of all) { // every box fits: something inside one sticks out
        if (items.length >= MAX) break;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (cs.display === 'none') continue;
        const open = cs.overflowX === 'visible' || cs.display === 'inline';
        if (open && !cutBy(el).cut) for (const t of el.childNodes) {
          if (t.nodeType !== 3 || !t.data.trim()) continue;
          const range = document.createRange(); range.selectNodeContents(t);
          const right = Math.max(...[...range.getClientRects()].map((q) => q.right));
          if (right > vw + 1) { items.push(`${sel(el)}: its text reaches ${Math.round(right)} > ${vw} (a long word, or nowrap)`); break; }
        }
        for (const w of ['::before', '::after']) {
          const s = getComputedStyle(el, w); if (s.content === 'none' || s.display === 'none' || s.position !== 'absolute') continue;
          let box = el; while (box && box !== document.body && !holds(getComputedStyle(box))) box = box.parentElement;
          if (!box || (box !== document.body && (getComputedStyle(box).overflowX !== 'visible' || cutBy(box).cut))) continue;
          const wide = parseFloat(s.width), high = parseFloat(s.height), m = new DOMMatrix(s.transform === 'none' ? '' : s.transform);
          const right = (box === el ? r : box.getBoundingClientRect()).left + box.clientLeft + parseFloat(s.left) + wide / 2 + m.e + (Math.abs(m.a) * wide + Math.abs(m.c) * high) / 2;
          if (right > vw + 1) items.push(`${sel(el)}${w} right=${Math.round(right)} > ${vw}: overflow: clip on the section that holds it`);
        }
      }
    }
    add('horizontalOverflow', document.documentElement.scrollWidth > vw + (items.length ? 0 : 1) ? 'fail' : 'pass', items,
      `scrollWidth ${document.documentElement.scrollWidth} vs viewport ${vw}`);
  }

  // 1b. Out of reach: a centred or end-aligned row that is wider (or a column taller) than its box spills past the START
  // edge too, and nothing scrolls there. The first tab or a dialog's title is gone for everyone. `safe center` fixes it.
  {
    const items = [], centred = (v) => /center|end|right/.test(v) && !/safe/.test(v.replace('unsafe', ''));
    // Where scrolling back stops, in viewport pixels; null when the box cuts on purpose or is moved by a transform.
    const start = (box, x) => {
      for (let p = box; p && p !== document.body && p !== document.documentElement; p = parentOf(p)) {
        const s = getComputedStyle(p), o = x ? s.overflowX : s.overflowY, r = p.getBoundingClientRect();
        if (/auto|scroll/.test(o)) return x ? r.left + p.clientLeft - p.scrollLeft : r.top + p.clientTop - p.scrollTop;
        if (/hidden|clip/.test(o) || s.transform !== 'none') return null;
        if (s.position === 'fixed') return 0;
      }
      for (const p of [document.body, document.documentElement]) if (/hidden|clip/.test(getComputedStyle(p)[x ? 'overflowX' : 'overflowY'])) return null;
      return x ? -scrollX : -scrollY;
    };
    for (const box of deep('*')) {
      const s = getComputedStyle(box), flex = /flex/.test(s.display);
      if (!(flex || /grid/.test(s.display)) || !visible(box) || box.closest('[aria-hidden=true]') || (flex && /reverse/.test(s.flexDirection))) continue;
      const row = flex && !/column/.test(s.flexDirection);
      for (const x of [true, false]) {
        if (x && s.direction === 'rtl') continue;
        const main = flex ? row === x : false, content = x ? s.justifyContent : s.alignContent;
        let from, lost = 0, first = null;
        for (const el of box.children) {
          const c = getComputedStyle(el);
          if (!/static|relative/.test(c.position) || c.transform !== 'none') continue;
          const self = x && !flex ? c.justifySelf : c.alignSelf, items = x && !flex ? s.justifyItems : s.alignItems;
          if (!(main ? centred(s.justifyContent) : centred(self === 'auto' ? items : self) || (!flex && centred(content)))) continue;
          if (!visible(el) || srOnly(el) || !((el.innerText || '').trim() || el.matches('a, button, input, select, textarea') || el.querySelector('input, button, a[href]'))) continue;
          if (from === undefined) from = start(box, x);
          if (from === null) break;
          const range = document.createRange(); range.selectNodeContents(el);
          let r = range.getBoundingClientRect(); if (!r.width || !r.height) r = el.getBoundingClientRect();
          const own = box.getBoundingClientRect(), at = x ? r.left : r.top;
          const gone = Math.min(from, box === document.body ? from : x ? own.left + box.clientLeft : own.top + box.clientTop) - at; // a drawer parked off screen spills nothing
          if (gone > Math.max(lost, 4)) { lost = gone; first = el; }
        }
        if (first) items.push(`${sel(first)}: ${Math.round(lost)}px past the ${x ? 'left' : 'top'} edge, where nothing scrolls: use \`safe center\` / \`safe end\` or an auto margin`);
      }
    }
    add('outOfReach', items.length ? 'fail' : 'pass', items);
  }

  // 2. Hit areas: fail under 22px, warn under 24 (the WCAG 2.5.8 minimum). Exempt (as in WCAG 2.5.8): inline links inside running
  // text, and small targets with enough free space — a 24×24 box centred on
  // the target touches no other target.
  // Inside a closed menu or accordion (height: 0; overflow: hidden, or scaleY(0)) there is nothing to tap.
  const collapsed = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const r = p.getBoundingClientRect(); if ((r.width < 1 && p.offsetWidth > 0) || (r.height < 1 && p.offsetHeight > 0) || ((r.width < 1 || r.height < 1) && getComputedStyle(p).overflow !== 'visible')) return true; } return false; };
  const focusables = [...deep('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => visible(el) && !el.disabled && !collapsed(el));
  {
    const items = [], roomy = [];
    const rects = focusables.map((el) => [el, el.getBoundingClientRect()]);
    const spaced = (el, r) => {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const box = { left: Math.min(r.left, cx - 12), right: Math.max(r.right, cx + 12), top: Math.min(r.top, cy - 12), bottom: Math.max(r.bottom, cy + 12) };
      return !rects.some(([o, q]) => o !== el && !o.contains(el) && !el.contains(o) && q.left < box.right && q.right > box.left && q.top < box.bottom && q.bottom > box.top);
    };
    for (const [el, r] of rects) {
      if (Math.min(r.width, r.height) >= 24) continue;
      const hit = hitBox(el); if (Math.min(hit.width, hit.height) >= 24) continue;
      if (!/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && srOnly(el)) continue;
      if (r.height < 8 && [...el.querySelectorAll('img')].some((i) => !i.complete || !i.naturalWidth)) continue; // its photo has not come yet
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.innerText || '').length > (el.innerText || '').length + 10) continue;
      if (el.type === 'checkbox' || el.type === 'radio') { const label = el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`)); if (label && Math.min(label.getBoundingClientRect().height, 99) >= 24) continue; }
      (spaced(el, r) || Math.min(r.width, r.height) >= 22 ? roomy : items).push(`${sel(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    add('hitAreas', items.length ? 'fail' : 'pass', items, 'targets under 22×22px that crowd other targets');
    add('smallTargets', roomy.length ? 'warn' : 'pass', roomy, 'under 24×24px (WCAG 2.5.8) with free space around, or 22–24px in a crowd; enlarge controls you own, e.g. with padding');
  }

  // Stylesheets we cannot read (cross-origin) make the CSS-based checks below uncertain.
  const sheets = [...new Set(roots.flatMap((root) => [...root.styleSheets, ...(root.adoptedStyleSheets || [])]))].map((s) => { try { return s.cssRules; } catch { return null; } });
  const unreadable = sheets.filter((s) => !s).length;
  const walkRules = (fn) => { const walk = (list) => { for (const r of list) { fn(r); if (r.cssRules) walk(r.cssRules); } }; sheets.forEach((s) => s && walk(s)); };

  // An app screen: said so (<html data-app>, probe.mjs --panel), a tall side rail, or a data table. Landing-page rules don't apply to it.
  const app = window.__PUI_PANEL || document.documentElement.hasAttribute('data-app')
    || [...document.querySelectorAll('nav, aside, [role=navigation]')].some((el) => { const q = el.getBoundingClientRect(); return visible(el) && q.height >= innerHeight * 0.7 && q.width <= 360 && q.width < vw * 0.5; })
    || [...document.querySelectorAll('table')].some((t) => t.rows.length > 5 && visible(t) // a price or timetable on a site is no data table: the page has a footer, the rows hold nothing to press
      && (!document.querySelector('body > footer, [role=contentinfo], body > * > footer') || t.querySelector('button, input, select, [role=button]')));

  // Text printed over other text: a number too long for its column, two buttons set by hand. A layer with its own ground covers; that is a menu, not a fault.
  {
    const lines = [], over = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = new Map();
    const solid = (el) => { if (!seen.has(el)) { let o = 1; for (let p = el; p && p.nodeType === 1; p = p.parentElement) o *= +getComputedStyle(p).opacity; seen.set(el, o > 0.3 && visible(el) && !el.closest('[aria-hidden="true"], script, style, noscript, option') && !srOnly(el)); } return seen.get(el); };
    while (walk.nextNode() && lines.length < 4000) {
      const n = walk.currentNode, el = n.parentElement; if (!n.data.trim() || !solid(el)) continue;
      const range = document.createRange(); range.selectNodeContents(n); const size = parseFloat(getComputedStyle(el).fontSize);
      for (const r of range.getClientRects()) if (r.width > 4 && r.height > 4) { const mid = r.top + r.height / 2; lines.push({ el, n, l: r.left, r: r.right, t: mid - size * 0.35 + scrollY, b: mid + size * 0.35 + scrollY }); } // the letters, not the line box
    }
    lines.sort((a, b) => a.t - b.t); const pairs = new Map(), sx = scrollX, sy = scrollY;
    lines.forEach((a, i) => { for (let j = i + 1; j < lines.length && lines[j].t < a.b; j++) { const b = lines[j], w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - b.t;
      if (a.n === b.n || w < 6 || h < 4 || h < Math.min(a.b - a.t, b.b - b.t) * 0.3 || a.n.data.trim() === b.n.data.trim() || (a.el.closest('h1, h2, h3, h4, p') ?? a) === (b.el.closest('h1, h2, h3, h4, p') ?? b)) continue;
      const key = `${sel(a.el)}|${sel(b.el)}`; if (!pairs.has(key) && pairs.size < 40) pairs.set(key, [a, b, (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2, (b.t + Math.min(a.b, b.b)) / 2]); } });
    if (pairs.size) {
      const all = new CSSStyleSheet(); all.replaceSync('*, ::before, ::after { pointer-events: auto !important }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, all];
      for (const [a, b, x, y] of pairs.values()) {
        const at = () => document.elementsFromPoint(x, y - scrollY); if (y - scrollY < 0 || y - scrollY > innerHeight) scrollTo({ top: y - innerHeight / 2, behavior: 'instant' });
        const stack = at(), i = stack.indexOf(a.el), j = stack.indexOf(b.el); let upper = stack.slice(Math.min(i, j), Math.max(i, j));
        if (i < 0 || j < 0) { // Chrome doesn't hit text that hangs out of its box: it shows unless something cuts it off or covers it
          const lost = i < 0 ? a.el : b.el; if (i < 0 && j < 0) continue; let cut = false;
          for (let p = lost; p && p !== document.body; p = p.parentElement) { const q = p.getBoundingClientRect(); if (getComputedStyle(p).overflowX !== 'visible' && (x < q.left || x > q.right || y - scrollY < q.top || y - scrollY > q.bottom)) cut = true; }
          if (cut || lost.getBoundingClientRect().width >= x - lost.getBoundingClientRect().left) continue; upper = stack.filter((e) => !e.contains(lost));
        }
        if (upper.some((e) => { const c = getComputedStyle(e); return rgba(c.backgroundColor).a > 0.7 || c.backgroundImage !== 'none' || /^(IMG|VIDEO|CANVAS)$/.test(e.tagName); })) continue;
        over.push(`"${a.n.data.trim().slice(0, 30)}" and "${b.n.data.trim().slice(0, 30)}" are printed over each other (${sel(b.el)})`);
      }
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== all); scrollTo({ left: sx, top: sy, behavior: 'instant' });
    }
    add('textOverText', over.length ? 'warn' : 'pass', [...new Set(over)].slice(0, MAX), 'minmax(0, 1fr) and a size that follows its column (cqi), or let it wrap');
  }

  // 3. Text contrast (WCAG AA: 4.5, large text 3)
  {
    const items = []; let checked = 0, skipped = 0;
    // Hit testing skips pointer-events: none, which is how a canvas, photo or tint behind text is
    // usually set: without this the text is judged against the page colour instead.
    const hit = new CSSStyleSheet(); hit.replaceSync('*, ::before, ::after { pointer-events: auto !important }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, hit];
    const effectiveOpacity = (el) => { let o = 1; for (let p = el; p && p.nodeType === 1; p = parentOf(p)) o *= +getComputedStyle(p).opacity; return o; };
    const MEDIA = new Set(['CANVAS', 'VIDEO', 'IMG', 'IFRAME', 'svg', 'PICTURE']);
    // Layers painted behind the text: what is really under its centre when it is
    // on screen (catches absolutely positioned backgrounds that aren't ancestors),
    // otherwise its ancestors. null = can't judge (image, gradient, media, unknown).
    const background = (el) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + Math.min(r.width / 2, 12), cy = r.top + r.height / 2;
      const onScreen = cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight;
      let stack = [];
      if (onScreen) {
        const all = el.getRootNode().elementsFromPoint(cx, cy).filter((p) => p === el || effectiveOpacity(p) > 0.02); const i = all.indexOf(el);
        // Covered by another layer with its own text or an opaque fill (e.g. a duplicate
        // heading used for an effect): what the reader sees isn't this element.
        const hasText = (p) => [...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (all.slice(0, Math.max(i, 0)).some((p) => !el.contains(p) && (hasText(p) || rgba(getComputedStyle(p).backgroundColor).a >= 1))) return null;
        stack = i >= 0 ? all.slice(i) : [];
      }
      if (!stack.length) for (let p = el; p && p.nodeType === 1; p = parentOf(p)) stack.push(p);
      if (el.getRootNode() !== document) for (let p = el; p; p = parentOf(p)) if (!stack.includes(p)) stack.push(p); // hosts and the page behind them
      // Hit testing returns the cell but never its row: a zebra, selected or hovered <tr> would go unseen.
      stack = stack.flatMap((p) => { if (!/^T[DH]$/.test(p.tagName)) return [p]; const up = [p]; for (let q = p.parentElement; q && q.tagName !== 'TABLE'; q = q.parentElement) if (!stack.includes(q)) up.push(q); return up; });
      const layers = []; let opaque = false;
      for (const p of stack) {
        if (p !== el && MEDIA.has(p.tagName)) return null;
        const cs = getComputedStyle(p);
        if (cs.backgroundImage !== 'none') return null;
        // A fill painted by a pseudo-element (sliding hover, tab pill) is under the
        // text too, but its box can't be read: leave it to the pixel probe.
        for (const w of ['::before', '::after']) {
          const ps = getComputedStyle(p, w);
          if (ps.content !== 'none' && ps.position === 'absolute' && ps.display !== 'none' && +ps.opacity > 0 && (rgba(ps.backgroundColor).a > 0 || ps.backgroundImage !== 'none') && parseFloat(ps.width) > p.offsetWidth * 0.5 && parseFloat(ps.height) > p.offsetHeight * 0.5) return null;
        }
        const c = rgba(cs.backgroundColor);
        if (c.a > 0) { layers.push(c); if (c.a >= 1) { opaque = true; break; } }
      }
      if (!opaque) {
        if (!onScreen) return null; // off-screen with no opaque ancestor: something else may paint it
        layers.push({ r: 255, g: 255, b: 255, a: 1 }); // canvas default
      }
      let color = layers[layers.length - 1];
      for (let i = layers.length - 2; i >= 0; i--) color = over(layers[i], color);
      return color;
    };
    // Text whose colour isn't what gets painted: gradient text, blend modes.
    const unmeasurable = (el) => {
      for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text' || cs.mixBlendMode !== 'normal') return true;
      }
      return rgba(getComputedStyle(el).webkitTextFillColor || 'black').a === 0;
    };
    const measure = (el, ink) => {
      const bg = background(el);
      if (!bg) return null;
      const cs = getComputedStyle(el);
      const fg = over(ink || rgba(cs.color), bg);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
      const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
      return { r: ratio(fg, bg), need, text: `${ink ? `rgb(${ink.r} ${ink.g} ${ink.b}${ink.a < 1 ? ` / ${ink.a.toFixed(2)}` : ''})` : cs.color} on rgb(${Math.round(bg.r)} ${Math.round(bg.g)} ${Math.round(bg.b)})` };
    };
    const offScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; };
    // A caption in a slide that waits outside its carousel can't be hit-tested, and its photo is a sibling, not an ancestor: look for one by its box.
    const onPhoto = (el) => {
      const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 12), y = r.top + r.height / 2;
      if (el.getRootNode().elementsFromPoint(x, y).includes(el)) return false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if ([...p.querySelectorAll('img, picture, video, canvas')].some((m) => { const q = m.getBoundingClientRect(); return !el.contains(m) && q.left <= x && q.right >= x && q.top <= y && q.bottom >= y; })) return true;
        if (rgba(getComputedStyle(p).backgroundColor).a >= 1) return false;
      }
      return false;
    };
    const els = new Set();
    for (const root of roots) {
      const walker = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
      while (walker.nextNode()) if (walker.currentNode.parentElement) els.add(walker.currentNode.parentElement);
    }
    const sx = scrollX, sy = scrollY;
    const probe = [];
    for (const el of els) {
      if (!visible(el) || el.closest('[aria-hidden="true"], script, style, noscript, svg')) continue;
      if (srOnly(el)) continue;
      if (el.closest(':disabled, [aria-disabled="true"]')) continue; // inactive controls are exempt (WCAG 1.4.3)
      if (effectiveOpacity(el) < 0.99 || unmeasurable(el)) { skipped++; continue; } // mid-reveal, decorative, gradient/blended text
      let m = measure(el);
      // An off-screen failure may only look like one because whatever paints its
      // background isn't an ancestor: scroll it into view and measure what's really behind it.
      if (m && m.r < m.need && offScreen(el)) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); m = measure(el); }
      if (m && m.r < m.need && onPhoto(el)) m = null;
      if (!m) {
        skipped++;
        // Text over an image, gradient or video: hand it to scenes.mjs --contrast,
        // which reads the pixels behind it from a screenshot.
        if (window.__PUI_PROBE && probe.length < 60) {
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el), c = rgba(cs.color);
          const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
          if (r.width >= 4 && r.height >= 4 && c.a >= 0.99) el.setAttribute('data-pui-probe', probe.length), probe.push({ sel: sel(el), x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), fg: [c.r, c.g, c.b], need: size >= 24 || (bold && size >= 18.66) ? 3 : 4.5 });
        }
        continue;
      }
      checked++;
      if (m.r < m.need) items.push(`${sel(el)} ${m.r.toFixed(2)}:1 (need ${m.need}) ${m.text}`);
    }
    // Typed values and placeholders are not text nodes, so the walk above never sees them.
    for (const el of deep('input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image], [type=submit], [type=button], [type=reset]), textarea')) {
      if (!visible(el) || el.matches(':disabled, [aria-disabled="true"]') || el.closest('[aria-hidden="true"]') || effectiveOpacity(el) < 0.99) continue;
      const inks = [];
      if (el.value) inks.push(['value', rgba(getComputedStyle(el).color)]);
      if (el.placeholder.trim()) { const ps = getComputedStyle(el, '::placeholder'), c = rgba(ps.color); inks.push(['placeholder', { ...c, a: c.a * +ps.opacity }]); }
      for (const [what, ink] of inks) {
        let m = measure(el, ink);
        if (m && m.r < m.need && offScreen(el)) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); m = measure(el, ink); }
        if (!m) { skipped++; continue; }
        checked++;
        if (m.r < m.need) items.push(`${sel(el)} ${what} ${m.r.toFixed(2)}:1 (need ${m.need}) ${m.text}`);
      }
    }
    scrollTo({ left: sx, top: sy, behavior: 'instant' });
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((x) => x !== hit);
    if (window.__PUI_PROBE) report.contrastProbe = probe;
    add('contrast', items.length ? 'fail' : 'pass', items, `${checked} text elements checked, ${skipped} skipped (image/gradient/media behind, gradient text, opacity < 1, or off-screen with an unknown background — scroll and re-run, and check those by eye)`);
    if (window.__PUI_ALL) report.checks.contrast.all = items;
  }

  // 4. Focus styles (heuristic: programmatic focus may not trigger :focus-visible everywhere)
  {
    const items = []; const prev = document.activeElement;
    // outline: 0 changes the computed width without drawing anything: an undrawn outline is no outline.
    const snap = (el) => { const cs = getComputedStyle(el); return [cs.outlineStyle === 'none' || cs.outlineWidth === '0px' ? '' : cs.outlineStyle + cs.outlineWidth + cs.outlineColor, cs.boxShadow, cs.borderColor, cs.backgroundColor, cs.textDecorationLine].join('|'); };
    // Selectors of authored :focus / :focus-visible rules, with the pseudo-class stripped,
    // so an element that has such a rule counts even if programmatic focus doesn't apply it.
    // A :focus-within rule on a wrapper (input inside a styled field) also counts for its descendants.
    const focusSelectors = [];
    const withinSelectors = [];
    // Commas inside :is() / :where() don't separate selectors; a nested rule needs its parents'.
    const list = (str) => { const out = ['']; let depth = 0; for (const ch of str) { depth += ch === '(' ? 1 : ch === ')' ? -1 : 0; if (ch === ',' && !depth) out.push(''); else out[out.length - 1] += ch; } return out; };
    const full = (r, s) => { let p = r.parentRule; while (p && !p.selectorText) p = p.parentRule; if (!p) return s; const up = `:is(${full(p, p.selectorText)})`; return s.includes('&') ? s.replaceAll('&', up) : `${up} ${s}`; };
    // A rule that only removes the ring (outline: none) is not a focus style.
    const shows = (st) => [...st].some((k) => /^(outline-(style|width)|box-shadow|border|background|text-decoration|color|fill|stroke|transform|filter|--)/.test(k) && !/^(none|0(px)?|initial|unset)$/.test(st.getPropertyValue(k).trim()))
      && !(st.length && [...st].every((k) => /^outline/.test(k)) && (st.outlineStyle === 'none' || /^0(px)?$/.test(st.outlineWidth)));
    // The ring may be drawn on a pseudo-element, a child or the label beside it: keep only the part up to the focused element.
    const upToFocus = (s) => { let depth = 0, seen = false, last = -1; for (const m of s.matchAll(/:focus(-visible|-within)?/g)) last = m.index; for (let i = 0; i < s.length; i++) { depth += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0; seen ||= i >= last; if (seen && !depth && /[\s>+~]/.test(s[i])) return s.slice(0, i); } return s; };
    walkRules((r) => { if (!r.selectorText || !shows(r.style)) return; list(r.selectorText).map((one) => full(r, one)).filter((s) => s.includes(':focus')).forEach((one) => {
      const s = upToFocus(one).replace(/::[\w-]+(\([^)]*\))?/g, '').replace(/:has\([^()]*:focus(-visible)?\s*\)/g, ':focus-within');
      const bare = s.replace(/:focus(-visible|-within)?/g, '').trim() || '*';
      (/:focus-within\s*$/.test(s.trim()) ? withinSelectors : focusSelectors).push(bare);
    }); });
    const hasRule = (el) => focusSelectors.some((s) => { try { return el.matches(s); } catch { return false; } })
      || withinSelectors.some((s) => { try { return !!el.closest(s); } catch { return false; } });
    // A ring that is drawn but cut away: the element's own clip-path, or a box around it that clips, leaves it no room on three sides.
    const inside = (el) => { const cs = getComputedStyle(el); return [cs.borderColor, cs.backgroundColor, cs.backgroundImage, cs.color, cs.textDecorationLine, /inset/.test(cs.boxShadow) && cs.boxShadow, ...['::before', '::after'].map((w) => { const p = getComputedStyle(el, w); return p.content === 'none' ? '' : [p.outlineStyle, p.outlineWidth, p.borderStyle, p.borderWidth, p.borderColor, p.boxShadow, p.backgroundColor, p.opacity].join(); })].join('|'); };
    const clips = (cs) => /^(polygon|path|shape|inset|circle|ellipse|rect|xywh)\(/.test(cs.clipPath) && !/(^|[\s(,])-\d/.test(cs.clipPath); // a negative number: made larger than the box on purpose
    const cutBy = (el) => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(), drawn = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, from = drawn ? parseFloat(cs.outlineOffset) || 0 : 0;
      if (from < 0 || (!drawn && (cs.boxShadow === 'none' || /inset/.test(cs.boxShadow)))) return null;
      if (clips(cs)) return el;
      for (let p = el.parentElement, pos = cs.position; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const c = getComputedStyle(p), b = p.getBoundingClientRect(), flows = pos !== 'fixed' && (pos !== 'absolute' || c.position !== 'static');
        const box = flows && c.overflowX !== 'visible' && c.overflowY !== 'visible', extra = c.overflowX === 'clip' ? parseFloat(c.overflowClipMargin) || 0 : 0;
        if (box || clips(c)) {
          const edge = (k) => (box ? parseFloat(c[`border${k}Width`]) - extra : 0);
          const room = [r.top - b.top - edge('Top'), b.right - r.right - edge('Right'), b.bottom - r.bottom - edge('Bottom'), r.left - b.left - edge('Left')];
          if (room.every((x) => x > -1) && room.filter((x) => x - from < 1).length > 2) return p; // further out: the control itself is cut or scrolled away
        }
        if (flows) pos = c.position;
      }
      return null;
    };
    for (const el of focusables.slice(0, 40)) {
      const before = snap(el), within = inside(el);
      el.focus({ preventScroll: true, focusVisible: true });
      if (el.getRootNode().activeElement !== el) continue;
      if (snap(el) === before) { if (!hasRule(el)) items.push(sel(el)); continue; }
      const by = inside(el) === within && !withinSelectors.some((s) => { try { return !!el.closest(s); } catch { return false; } }) && cutBy(el);
      if (by) items.push(`${sel(el)}: the ring is drawn but cut away by ${by === el ? 'its own clip-path (corner-shape, craft-baseline.md §2)' : `${sel(by)}, which clips: use a negative outline-offset`}`);
    }
    prev?.focus?.({ preventScroll: true });
    if (prev === document.body) document.activeElement?.blur?.();
    add('focusStyles', items.length ? (unreadable ? 'unverified' : 'warn') : 'pass', items,
      `no visible change on programmatic focus, or a ring cut away${unreadable ? ` (${unreadable} cross-origin stylesheets unreadable, so their :focus-visible rules could not be seen)` : ''} — confirm by pressing Tab in a real browser`);
  }

  // 5. Motion: infinite loops, reduced-motion support, animated layout properties
  {
    let reducedRule = false;
    walkRules((r) => { if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) reducedRule = true; });
    const anims = document.getAnimations().filter((a) => a.playState === 'running');
    const loops = anims.filter((a) => a.effect?.getTiming().iterations === Infinity);
    // Composited or paint-only properties; anything else (width, height, top, margin, max-height…) causes layout.
    const ok = new Set(['offset', 'composite', 'easing', 'computedOffset', 'transform', 'opacity', 'filter', 'backdropFilter', 'translate', 'scale', 'rotate', 'offsetDistance', 'offsetRotate', 'strokeDashoffset', 'strokeDasharray', 'clipPath', 'fill', 'stroke', 'boxShadow', 'textShadow', 'visibility', 'backgroundPosition', 'backgroundImage', 'maskPosition', 'display', 'overlay', 'contentVisibility']);
    const paintOnly = (k) => ok.has(k) || /^outline|Radius$|^(background|mask)Position/.test(k) || /Color$/.test(k) || k === 'color' || k === 'all';
    const layout = [], repaint = [];
    // A custom property has no cost of its own: what counts is where it is used, and how many inherit it.
    const setsLayout = (k) => { let hit = false; const use = new RegExp(`(^|[;{\\s])((min-|max-)?(width|height)|top|right|bottom|left|inset|margin|padding|font-size|flex-basis|gap)[a-z-]*\\s*:[^;}]*var\\(\\s*${k}\\s*[,)]`);
      walkRules((r) => { if (!hit && r.style && !(r instanceof CSSKeyframesRule) && use.test(r.cssText)) hit = true; }); return hit; };
    const handedDown = new Set(); walkRules((r) => { if (window.CSSPropertyRule && r instanceof CSSPropertyRule && r.inherits) handedDown.add(r.name); });
    const own = new Map(); // @keyframes name → custom properties it changes: getKeyframes() leaves them out
    walkRules((r) => { if (r instanceof CSSKeyframesRule) own.set(r.name, [...new Set([...r.cssRules].flatMap((k) => [...k.style]).filter((k) => /^--/.test(k)))]); });
    for (const a of loops) {
      const el = a.effect?.target, frames = a.effect?.getKeyframes?.() || []; if (!el || !frames.length || frames.every((f) => /^steps?\b|step-/.test(f.easing))) continue; // a few jumps, not 60 a second
      const drawn = [...new Set([...frames.flatMap(Object.keys), ...(own.get(a.animationName) || [])])].filter((k) => /^(--|background|mask|clipPath|boxShadow$)/.test(k)), q = el.getBoundingClientRect();
      const share = Math.min(q.width, innerWidth) * Math.min(q.height, innerHeight) / (innerWidth * innerHeight), heirs = el.querySelectorAll('*').length;
      if (drawn.length && share > 0.25) repaint.push(`${sel(el)} redraws ${Math.round(share * 100)}% of the screen without end (${drawn.join(', ')})`);
      else if (heirs > 300 && drawn.some((k) => handedDown.has(k))) repaint.push(`${sel(el)}: ${heirs} elements inherit ${drawn.find((k) => handedDown.has(k))} and are restyled every frame; inherits: false`);
    }
    for (const a of anims) {
      const keys = new Set([...(a.effect?.getKeyframes?.() || []).flatMap(Object.keys), ...(own.get(a.animationName) || [])]);
      if (a.transitionProperty) keys.add(a.transitionProperty.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
      const bad = [...keys].filter((k) => (/^--/.test(k) ? setsLayout(k) : !paintOnly(k)));
      if (bad.length) layout.push(`${sel(a.effect?.target)} animates ${bad.join(', ')}`);
    }
    // Declared but idle: a hover, an accordion or a progress bar isn't running while we look.
    const LAYOUT = /^((min-|max-)?(width|height|inline-size|block-size)|top|right|bottom|left|inset.*|margin.*|padding.*|grid-template.*|flex-basis|gap|row-gap|column-gap|font-size|line-height|letter-spacing)$/;
    const frames = new Map(); // @keyframes name → layout properties it changes
    walkRules((r) => { if (r instanceof CSSKeyframesRule) { const bad = [...new Set([...r.cssRules].flatMap((k) => [...k.style]).filter((k) => LAYOUT.test(k)))]; if (bad.length) frames.set(r.name, bad); } });
    const told = new Set();
    for (const el of document.body.querySelectorAll('*')) {
      if (el.matches('a[href^="#"]') && el.getBoundingClientRect().bottom <= 0) continue; // a skip link comes in once, on focus
      const cs = getComputedStyle(el), times = cs.transitionDuration.split(', ').map(parseFloat);
      const bad = cs.transitionProperty.split(', ').filter((k, i) => LAYOUT.test(k) && times[i % times.length] > 0);
      for (const n of cs.animationName.split(', ')) if (frames.has(n)) bad.push(...frames.get(n));
      const key = `${el.tagName}.${el.getAttribute('class') || ''}|${bad}`; // one line per kind, not per row
      if (bad.length && !told.has(key) && !anims.some((a) => a.effect?.target === el)) { told.add(key); layout.push(`${sel(el)} declares ${[...new Set(bad)].join(', ')}`); }
    }
    const noRule = !reducedRule && (anims.length || document.querySelector('animate, animateMotion, animateTransform'));
    // SMIL loops don't show up in getAnimations() and ignore the media query.
    const smil = [...document.querySelectorAll('animate, animateMotion, animateTransform')].filter((a) => {
      const svg = a.ownerSVGElement;
      return a.getAttribute('repeatCount') === 'indefinite' && svg && visible(svg) && !svg.animationsPaused();
    });
    add('reducedMotion', report.reducedMotion && (loops.length || smil.length) ? 'fail' : (noRule ? (unreadable ? 'unverified' : 'warn') : 'pass'),
      [...loops.map((a) => `${sel(a.effect?.target)} ${a.animationName || a.transitionProperty || 'WAAPI'} (infinite)`), ...smil.map((a) => `${sel(a.ownerSVGElement)} <${a.tagName}> SMIL (infinite; svg.pauseAnimations() under reduced motion)`)],
      `${reducedRule ? 'has' : 'no readable'} prefers-reduced-motion rule${unreadable ? ` (${unreadable} cross-origin stylesheets unreadable)` : ''}; ${anims.length} running animations, ${loops.length + smil.length} infinite. Re-run with reduced motion emulated: infinite loops must be 0.`);
    add('endlessPaint', repaint.length ? 'warn' : 'pass', [...new Set(repaint)].slice(0, MAX), 'the same look moved with transform costs a quarter (motion-engine.md §7)');
    add('layoutAnimations', layout.length ? 'warn' : 'pass', layout, 'animate transform/opacity/filter/stroke-dash only');
  }

  // 6. Images and fonts (CLS / LCP hygiene)
  {
    const imgs = deep('img');
    const nothing = imgs.filter((i) => /^(img|dsc|dscn|pxl|screenshot|ekran[ _-]?görüntüsü|whatsapp image)[ _-]?\d|\.(jpe?g|png|webp|avif|gif|svg|heic)$|^(image|picture|photo|resim|görsel|foto(ğraf)?|untitled|adsız)\s?\d*$/i.test((i.alt || '').trim())); // read aloud: "IMG 2034 nokta jpg"
    add('imageAlt', imgs.some((i) => !i.hasAttribute('alt')) ? 'fail' : nothing.length ? 'warn' : 'pass', [...imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.currentSrc || i.src), ...nothing.map((i) => `alt="${i.alt.trim().slice(0, 40)}" says nothing about the picture`)], 'decorative images need alt=""; the others what is to be seen');
    const squeezed = imgs.filter((i) => { const c = getComputedStyle(i), w = i.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), h = i.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); return c.objectFit === 'fill' && i.naturalWidth > 8 && i.naturalHeight > 8 && w > 40 && h > 24 && Math.abs(w / h / (i.naturalWidth / i.naturalHeight) - 1) > .1 && visible(i); });
    add('squeezed', squeezed.length ? 'warn' : 'pass', squeezed.slice(0, MAX).map((i) => `${sel(i)} "${(i.alt || i.src.split('/').pop()).slice(0, 40)}": ${i.naturalWidth}×${i.naturalHeight} shown as ${i.clientWidth}×${i.clientHeight}`), 'height: auto, or object-fit: cover: people and products look pressed flat');
    // A box fixed in CSS (both sides, no percent height) or out of the flow keeps its place without the attributes.
    const held = (i) => { if (/absolute|fixed/.test(getComputedStyle(i).position)) return true; const m = i.computedStyleMap?.(), side = (k) => String(m?.get(k) ?? 'auto'); return side('width') !== 'auto' && !/auto|content|%/.test(side('height')); };
    const unsized = imgs.filter((i) => !held(i) && !(i.getAttribute('width') && i.getAttribute('height')) && !getComputedStyle(i).aspectRatio.match(/\d/) && visible(i));
    add('imageSize', unsized.length ? 'warn' : 'pass', unsized.map((i) => i.currentSrc || i.src), 'set width/height or aspect-ratio to avoid layout shift');
    const lazyAbove = imgs.filter((i) => { const r = i.getBoundingClientRect(); return i.loading === 'lazy' && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 && visible(i) && i.checkVisibility({ opacityProperty: true }); }); // the next slides of a carousel may wait
    // Blurry (drawn larger than the file's pixels) and squashed pictures. naturalWidth is already divided by the srcset density.
    const poor = [];
    for (const i of imgs) {
      const src = i.currentSrc || i.src, cs = getComputedStyle(i), w = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = i.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (!i.complete || !i.naturalWidth || w < 48 || h < 24 || !visible(i) || /\.svg([?#]|$)|^data:image\/svg/i.test(src) || cs.imageRendering === 'pixelated') continue;
      const nw = i.naturalWidth, nh = i.naturalHeight, by = { cover: Math.max(w / nw, h / nh), contain: Math.min(w / nw, h / nh), 'scale-down': Math.min(1, w / nw, h / nh), none: 1 }[cs.objectFit];
      const sets = [i.srcset, ...[...(i.closest('picture')?.querySelectorAll('source') || [])].map((s) => s.srcset)].join(', ');
      const [, n, unit] = [...sets.matchAll(/(\S+)\s+([\d.]+)([wx])/g)].map((m) => [URL.parse?.(m[1].replace(/^,+/, ''), document.baseURI)?.href, +m[2], m[3]]).find((m) => m[0] === src) || [];
      if (sets.replace(/[,\s]/g, '') && !unit && src !== i.src) continue; // which file this is can't be told
      const real = unit === 'w' ? n : unit === 'x' ? nw * n : nw, drawn = by === undefined ? w : nw * by, stretch = (w / h) / (nw / nh);
      if (by === undefined && (stretch > 1.05 || stretch < 0.95)) poor.push(`${sel(i)}: squashed, file ${nw}×${nh}, shown ${Math.round(w)}×${Math.round(h)}`);
      if (real > 40 && drawn / real > 1.15) /* a few pixels: the blurred stand-in until the photo arrives */ poor.push(`${sel(i)}: blurry, ${Math.round(real)} px wide file drawn at ${Math.round(drawn)} px`);
    }
    for (const el of deep('body, body *')) { // the same for a photo set as a CSS background
      const w = el.clientWidth, h = el.clientHeight; if (w < 200 || h < 100) continue;
      const cs = getComputedStyle(el), src = cs.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
      if (!src || /image-set|\.svg([?#]|$)|^url\("data:image\/svg/i.test(cs.backgroundImage) || /\.svg([?#]|$)|^data:image\/svg/i.test(src) || !visible(el)) continue;
      const file = new Image(); file.src = src; const nw = file.naturalWidth, nh = file.naturalHeight; if (!nw) continue; // not in the cache: nothing to say
      const size = cs.backgroundSize.split(',').at(-1).trim(), one = size.match(/^([\d.]+)(px|%)/), scale = size === 'cover' ? Math.max(w / nw, h / nh) : size === 'contain' ? Math.min(w / nw, h / nh) : one ? (one[2] === '%' ? w * one[1] / 100 : +one[1]) / nw : 1;
      if (nw > 40 && scale > 1.15) poor.push(`${sel(el)}: blurry background, ${nw} px wide file drawn at ${Math.round(nw * scale)} px`);
    }
    add('imageQuality', poor.length ? 'warn' : 'pass', poor, 'show a small photo small, or get a larger file (art-direction.md §2b)');
    add('lazyAboveFold', lazyAbove.length ? 'warn' : 'pass', lazyAbove.map((i) => i.currentSrc || i.src), 'above-the-fold (likely LCP) images should not be loading="lazy"');
    const fonts = [...document.fonts].filter((f) => f.status === 'loaded' && !['swap', 'optional', 'fallback'].includes(f.display) && !/ fallback$/i.test(f.family.replace(/["']/g, ''))); // a local() stand-in downloads nothing
    add('fontDisplay', fonts.length ? 'warn' : 'pass', fonts.map((f) => `${f.family} ${f.weight} display=${f.display}`), 'use font-display: swap (Google Fonts: &display=swap)');
  }

  // 6a. Font match: what the CSS asks for vs what actually renders (type-library.md "Wiring the faces").
  {
    const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|-apple-system|blinkmacsystemfont|emoji|math|fangsong|inherit|initial)$/i;
    const iconFont = /icon|awesome|material symbols|material icons|symbols|glyph/i;
    const clean = (s) => s.replace(/["']/g, '').trim();
    const famOf = (cs) => clean(cs.fontFamily.split(',')[0]);
    const declared = new Map();
    for (const f of document.fonts) { const k = clean(f.family).toLowerCase(); if (!declared.has(k)) declared.set(k, []); declared.get(k).push(f); }
    // A glyph test that needs no font file: if a string measures differently with
    // two different fallbacks, the browser is drawing it from the fallback.
    const mctx = document.createElement('canvas').getContext('2d');
    const fallsBack = (fam, weight, style, str) => {
      const w = (fb) => { mctx.font = `${style} ${weight} 40px "${fam}", ${fb}`; return mctx.measureText(str).width; };
      return Math.abs(w('monospace') - w('serif')) > 0.5;
    };
    // Text in use: family → weights/styles and the non-ASCII letters it has to draw.
    const used = new Map();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const el = tw.currentNode.parentElement, t = tw.currentNode.textContent;
      if (!el || !t.trim() || !visible(el) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
      const cs = getComputedStyle(el), fam = famOf(cs);
      if (generic.test(fam) || iconFont.test(fam)) continue;
      if (!used.has(fam)) used.set(fam, { combos: new Map(), chars: new Set(), el });
      const u = used.get(fam), style = cs.fontStyle === 'normal' ? 'normal' : 'italic';
      const key = `${cs.fontWeight}|${style}`;
      if (!u.combos.has(key)) u.combos.set(key, el);
      for (const ch of t) if (ch.charCodeAt(0) > 127 && /\p{L}/u.test(ch)) u.chars.add(ch);
      if (t.includes('₺')) u.lira ??= el;
    }
    const items = [];
    // These draw another currency where ₺ should be: a price in roubles.
    for (const [fam, u] of used) if (u.lira && /^(PT Sans|PT Serif|Schibsted Grotesk)\b/i.test(fam)) items.push(`"${fam}" draws ₺ as ${/^PT/i.test(fam) ? '₽ (rouble)' : '₤'}: ${sel(u.lira)}. Take ₺ from another face or write TL (type-library.md)`);
    const wr = (f) => { const [a, b] = String(f.weight).split(' ').map((n) => parseFloat(n) || 400); return [a, b ?? a]; };
    for (const [fam, u] of used) {
      const faces = declared.get(fam.toLowerCase());
      if (!faces) {
        if (fallsBack(fam, 400, 'normal', 'Hamburgefonstiv')) items.push(`"${fam}" is asked for but neither loaded nor installed: ${sel(u.el)} renders in the fallback`);
        continue; // an installed system face: nothing more to compare
      }
      if (!faces.some((f) => f.status === 'loaded')) { items.push(`"${fam}" is declared but never loaded (${[...new Set(faces.map((f) => f.status))].join('/')})`); continue; }
      for (const [key, el] of u.combos) {
        const [w, style] = key.split('|'), wn = +w;
        const ok = faces.some((f) => { const [a, b] = wr(f); return wn >= a && wn <= b && (style === 'normal' ? f.style === 'normal' : f.style !== 'normal'); });
        if (!ok) {
          const have = [...new Set(faces.filter((f) => (style === 'normal') === (f.style === 'normal')).map((f) => f.weight))].join(', ') || 'none';
          items.push(`"${fam}" ${w}${style === 'italic' ? ' italic' : ''} is used (${sel(el)}) but not loaded; loaded: ${have}. The browser fakes or swaps it`);
        }
      }
      if (u.chars.size) {
        const missing = [...u.chars].filter((ch) => fallsBack(fam, 400, 'normal', ch));
        if (missing.length) items.push(`"${fam}" lacks ${missing.join(' ')} (subset or glyph missing): those letters render in the fallback face`);
      }
    }
    // Form controls don't inherit font by default and drop to the system face.
    const bodyFam = famOf(getComputedStyle(document.body));
    if (!generic.test(bodyFam)) {
      const systemFace = /^(arial|helvetica|helvetica neue|segoe ui|roboto|-apple-system|system-ui|sans-serif|serif)$/i;
      const controls = [...document.querySelectorAll('button, input:not([type=hidden]), select, textarea')].filter((c) => {
        const f = famOf(getComputedStyle(c));
        return visible(c) && f.toLowerCase() !== bodyFam.toLowerCase() && systemFace.test(f);
      });
      if (controls.length) items.push(`${controls.length} form controls use "${famOf(getComputedStyle(controls[0]))}" instead of "${bodyFam}" (${sel(controls[0])}): add button, input, select, textarea { font: inherit }`);
    }
    // A second face inside a line, set at the same size but with much lower small letters: the word looks shrunk.
    const xOf = (cs) => { const px = parseFloat(cs.fontSize), set = cs.fontSizeAdjust ?? 'none'; if (set !== 'none') return +set * px; // "cap-height .7" gives NaN: matched by capitals on purpose
      mctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`; return mctx.measureText('x').actualBoundingBoxAscent * px / 100; };
    const small = new Map();
    for (const el of document.querySelectorAll('p *, li *, h1 *, h2 *, h3 *, h4 *, blockquote *, dd *, td *')) {
      const cs = getComputedStyle(el), up = el.parentElement, ps = getComputedStyle(up), key = `${famOf(cs)} in ${famOf(ps)}`;
      if (small.has(key) || cs.display !== 'inline' || famOf(cs) === famOf(ps) || iconFont.test(famOf(cs)) || Math.abs(parseFloat(cs.fontSize) / parseFloat(ps.fontSize) - 1) > .02 || cs.textTransform === 'uppercase') continue;
      const words = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && /\p{Ll}{3}/u.test(n.data));
      if (!words(el) || !words(up) || !visible(el)) continue;
      const part = xOf(cs) / xOf(ps); if (part < .85) small.set(key, `"${famOf(cs)}" inside a "${famOf(ps)}" line looks ${Math.round((1 - part) * 100)} % smaller at the same size: ${sel(el)}. Give it font-size-adjust: ${(xOf(ps) / parseFloat(ps.fontSize)).toFixed(2)} (type-library.md, "Wiring the faces")`);
    }
    items.push(...small.values());
    const families = [...used.keys()];
    if (families.length > 3) items.push(`${families.length} text families in use (${families.join(', ')}): a page needs 1–2, plus a mono at most`);
    add('fontMatch', items.length ? 'warn' : 'pass', items, 'missing weights (faux bold), letters outside the loaded subset, form controls on the system face, a second face that looks shrunk in its line, too many families');
  }

  // 6b. Performance (lab numbers from this load; warn only — confirm at 4× CPU slowdown in DevTools)
  {
    const take = (type) => { try { const o = new PerformanceObserver(() => {}); o.observe({ type, buffered: true }); const r = o.takeRecords(); o.disconnect(); return r; } catch { return []; } };
    const lcpE = take('largest-contentful-paint').at(-1);
    const cls = take('layout-shift').filter((e) => !e.hadRecentInput).reduce((s, e) => s + e.value, 0);
    const res = performance.getEntriesByType('resource');
    const kb = (f) => Math.round(res.filter(f).reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0) / 1024);
    const nav = performance.getEntriesByType('navigation')[0];
    // long frames after load only: parsing and first render are covered by LCP
    const loaf = take('long-animation-frame').filter((e) => e.duration > 50 && e.startTime > (nav?.loadEventEnd || 0));
    const total = kb(() => true) + Math.round((nav?.transferSize || 0) / 1024);
    const js = kb((e) => e.initiatorType === 'script' || /\.m?js(\?|$)/.test(e.name));
    const img = kb((e) => e.initiatorType === 'img' || /\.(avif|webp|jpe?g|png|gif|svg)(\?|$)/.test(e.name));
    const font = kb((e) => /\.(woff2?|ttf|otf)(\?|$)/.test(e.name));
    const items = [];
    if (lcpE && lcpE.startTime > 2500) items.push(`LCP ${Math.round(lcpE.startTime)} ms (${sel(lcpE.element)}) > 2500`);
    if (cls > 0.05) items.push(`CLS ${cls.toFixed(3)} > 0.05`);
    if (total > 3072) items.push(`page weight ${total} kB > 3 MB`);
    if (js > 500) items.push(`JS ${js} kB > 500 kB`);
    if (loaf.length) items.push(`${loaf.length} long animation frames > 50 ms (longest ${Math.round(Math.max(...loaf.map((e) => e.duration)))} ms)`);
    if (document.querySelectorAll('*').length > 3000) items.push(`${document.querySelectorAll('*').length} DOM nodes > 3000`);
    add('performance', items.length ? 'warn' : 'pass', items,
      `lab: LCP ${lcpE ? Math.round(lcpE.startTime) + ' ms' : 'n/a'}, CLS ${cls.toFixed(3)}, weight ${total} kB (JS ${js}, img ${img}, fonts ${font}); cross-origin sizes may read 0. Scroll the page at 4× CPU slowdown before trusting it.`);
  }

  // 7. Document basics
  {
    const items = [];
    const tongue = document.documentElement.lang, words = document.body.innerText;
    if (!tongue) items.push('<html> has no lang');
    else if (!/^(tr|az|crh|tt|ku)/i.test(tongue) && (words.match(/[ğşıİ]/g) || []).length > 5 && (words.match(/(?<!\p{L})(ve|bir|için|ile|değil|kadar)(?!\p{L})/giu) || []).length > 2) items.push(`<html lang="${tongue}"> on a Turkish page: read aloud with an English voice, capitals lose their İ`);
    if (!document.querySelector('meta[name=viewport]')) items.push('no viewport meta');
    if (!document.title.trim()) items.push('empty <title>');
    else if (/^(vite( \+ \w+)*( app)?|react app|create next app|next\.?js( app)?|nuxt( app)?|laravel|document|untitled( document)?|my app|home ?page|index)$/i.test(document.title.trim())) items.push(`the tab says "${document.title.trim()}"`);
    const h1s = [...document.querySelectorAll('h1')].filter((h) => h.checkVisibility?.() !== false).length; // a second state of the page may wait hidden
    if (h1s !== 1) items.push(`${h1s} <h1> elements`);
    // A step left out in the outline is a chapter somebody who listens looks for in vain.
    let level = 0; for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) { if (!h.checkVisibility?.() || !h.textContent.trim() || h.closest('dialog, aside, nav, footer')) continue; const n = +h.tagName[1]; if (level && n > level + 1) { items.push(`h${level} is followed by h${n} "${h.textContent.trim().slice(0, 30)}": h${level + 1}, and its size in CSS`); break; } level = n; }
    add('document', items.length ? 'warn' : 'pass', items);
    // What a chat shows when somebody sends the link. App screens and pages kept out of search have no need for it.
    const tag = (n) => document.querySelector(`meta[property="${n}"], meta[name="${n}"]`)?.content?.trim() || '', card = [];
    if (!app && !document.documentElement.hasAttribute('data-board') && !/noindex/i.test(tag('robots'))) {
      if (!tag('og:image')) card.push('no og:image: the link arrives in WhatsApp without a picture (scripts/share.mjs makes one)');
      else if (!/^https?:\/\//.test(tag('og:image'))) card.push(`og:image "${tag('og:image').slice(0, 60)}" is not a full https address`);
      if (!tag('og:title')) card.push('no og:title');
      if (!tag('og:description') && !tag('description')) card.push('no description');
      if (!document.querySelector('link[rel~="icon" i]')) card.push('no icon for the browser tab');
    }
    // Sample data still in the page: fine in a draft, embarrassing on launch day.
    const left = [], said = `${document.title}\n${document.body.innerText || ''}`, reach = [...document.querySelectorAll('a[href], form[action], img[src], iframe[src]')].map((e) => e.getAttribute('href') || e.getAttribute('action') || e.getAttribute('src') || '');
    for (const [re, what] of [[/lorem ipsum|dolor sit amet/i, 'filler text'], [/(?<!\d)(?:\+?90\s?|0)?\(?\d{3}\)?(?:\s000\s\d\d\s?\d\d|0000000)(?!\d)|(?<!\d)0?\s?5\d\d\s?123\s?45\s?67(?!\d)/, 'sample phone number'], [/örnek veri|sample data|buraya (metin|başlık|yazı)|(başlık|metin) gelecek/i, 'a note about sample content'], [/\S+@(ornek|örnek|example|test|domain|site|firma)\.(com|com\.tr|org|net)\b/i, 'sample e-mail'], [/CANLI-ADRES|\{\{\s*[\w.$]+\s*\}\}|\bundefined\b|\bNaN\b|\bInvalid Date\b|\[object Object\]/, 'a value nobody filled in']]) { const m = said.match(re); if (m) left.push(`${what}: "${m[0].trim().slice(0, 40)}"`); }
    // "ORDER_PENDING", "siparis.durum.beklemede": the name in the code, where the word should stand.
    const shownCode = [...document.querySelectorAll('code, pre, kbd, samp')].map((e) => e.innerText).join(' ');
    for (const m of said.match(/(?<![\w./@-])[A-ZÇĞİÖŞÜ]{3,}(?:_[A-ZÇĞİÖŞÜ0-9]{2,})+(?![\w./@-])|(?<![\w./@-])(?!www\.)[a-z_]{3,}(?:\.[a-z_]{3,}){2,}(?![\w/@-]|\.\w)/g) || []) if (!/\.(com|net|org|gov|edu|app|dev|info|html?|css|json|shop|store)$/.test(m) && !shownCode.includes(m)) left.push(`a name from the code: "${m.slice(0, 40)}"`);
    const dev = reach.filter((h) => /^https?:\/\/(localhost|127\.|192\.168\.|[^/]*\.(test|local)(?=[:/]|$)|(www\.)?example\.(com|org))|CANLI-ADRES/i.test(h)); if (dev.length) left.push(`links to an address visitors can't reach: ${dev.slice(0, 3).join(', ').slice(0, 120)}`);
    // The theme's own icons: they open the network's front page, not the shop's.
    const front = app ? [] : reach.filter((h) => /^(https?:)?\/\/(www\.)?(instagram|facebook|twitter|x|youtube|tiktok|linkedin|pinterest)\.com\/?#?$/i.test(h.trim())); if (front.length) left.push(`links to a network's front page, not to an account: ${[...new Set(front)].slice(0, 3).join(', ')}`);
    add('sampleData', left.length ? 'warn' : 'pass', left, 'replace before launch (recipes.md "Launch day"); in a draft say so on the page and in the reply');
    // The page says one number and the link calls another: the old one stayed in the href. Nobody sees it by looking.
    const wrong = [];
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href').trim(), says = (a.innerText || a.textContent || '').trim(); let to = href; try { to = decodeURIComponent(href); } catch {}
      if (/^mailto:/i.test(to)) { const box = to.slice(7).split('?')[0].toLowerCase(), seen = says.toLowerCase().match(/[^\s<>():,;]+@[^\s<>():,;]+\.[a-z]{2,}/); if (box && seen && !box.includes(seen[0])) wrong.push(`"${seen[0]}" writes to ${box.slice(0, 50)}`); continue; }
      const chat = to.match(/^(?:(?:https?:)?\/\/)?(?:wa\.me\/|(?:api|web)\.whatsapp\.com\/send\/?\?(?:.*&)?phone=)\+?([\d\s()-]{7,})(?=$|[/?&#])/i), dial = chat ? chat[1] : /^tel:/i.test(to) ? to.slice(4).split(/[,;p]/i)[0] : '';
      const digits = dial.replace(/\D/g, ''); if (digits.length < 7) continue;
      if (chat && (/^0[1-9]\d{9}$/.test(digits) || (/^tr/i.test(tongue) && /^5\d{9}$/.test(digits)))) wrong.push(`WhatsApp link to ${digits} opens no chat: country code first, no 0 (wa.me/90${digits.replace(/^0/, '')})`);
      const home = digits.replace(/^(90)?0?(?=[2-58]\d{9}$)/, ''), key = home.length === 10 ? home : digits.slice(-6);
      const runs = (says.replace(/\d{1,2}[./]\d{1,2}[./]\d{4}/g, ' : ').match(/\+?\(?\d[\d \u00a0()./-]{5,}\d/g) || []).filter((r) => { const d = r.replace(/\D/g, ''); return d.length >= 10 || /^444\d{4}$/.test(d); });
      if (runs.length && !runs.some((r) => r.replace(/\D/g, '').includes(key))) wrong.push(`"${runs[0].trim()}" ${chat ? 'opens a chat with' : 'calls'} ${digits}`);
    }
    add('wrongNumber', wrong.length ? 'warn' : 'pass', [...new Set(wrong)].slice(0, MAX), 'the link must reach the number or address it shows: print both from one value');
    // An option without value sends its text: the visitor's browser translates the page, and the server gets "South" for "Güney".
    const loose = [...document.querySelectorAll('select[name]')].filter((s) => !s.closest('[translate="no"]')).flatMap((s) => { const o = [...s.options].filter((x) => !x.hasAttribute('value') && /\p{L}{3}/u.test(x.text)); return o.length ? [`select "${s.name}": ${o.slice(0, 3).map((x) => x.text.trim().slice(0, 24)).join(', ')}`] : []; });
    add('optionValues', loose.length ? 'warn' : 'pass', loose, 'write value="…" on each: without it the text is sent, translated if the browser translated the page');
    // --- films people start themselves, with sound and no captions (WCAG 1.2.2). A muted clip is a picture; an embedded player can't be read from here
    const spoken = [...document.querySelectorAll('video[controls]')].filter((v) => !v.muted && !v.defaultMuted && ![...v.textTracks].some((t) => /captions|subtitles/.test(t.kind)))
      .map((v) => `${sel(v)} ${(v.currentSrc || v.src || v.querySelector('source')?.src || '').split(/[?#]/)[0].split('/').pop().slice(0, 40)}`.trim());
    add('videoCaptions', spoken.length ? 'warn' : 'pass', spoken, 'add <track kind="captions" srclang="tr" label="Türkçe" src="….vtt" default>; no sound in it: muted; captions burned into the picture: a waiver (craft-baseline.md §2)');
    const loud = [...document.querySelectorAll('audio, video')].filter((m) => m.autoplay && !m.muted && !m.defaultMuted);
    add('autoSound', loud.length ? 'warn' : 'pass', loud.map((m) => `${sel(m)} starts by itself with sound`), 'browsers block it, and where they don\'t it is the reason people close the page: a play button, or muted');

    // Words that only a mouse can bring out: on a phone nobody ever reads them.
    const OPEN = /\.(?:is-|has-|js-)?(?:open|opened|active|show|shown|visible|expanded)(?![\w-])|\[(?:open|aria-expanded|data-(?:state|open))[^\]]*\]/g; // a script opens it on a tap
    const bring = [], own = [], other = []; walkRules((r) => { if (!r.selectorText || !/:hover|:focus|:active/.test(r.selectorText) && r.selectorText.search(OPEN) < 0) return; const s = r.style; if (!(parseFloat(s.opacity) > .5 || s.visibility === 'visible' || s.display && s.display !== 'none')) return;
      for (let p = r.parentRule; p; p = p.parentRule) if (/hover|pointer/.test(p.conditionText || '')) return; // made for mice only, on purpose
      for (const part of r.selectorText.split(/,(?![^(]*\))/)) if (!/::/.test(part)) (!/:hover/.test(part) || /:focus|:active/.test(part) ? other : /:hover[^\s>+~]*$/.test(part.trim()) ? own : bring).push((/:hover/.test(part) ? part : part.replace(OPEN, '')).replace(/:(hover|focus-within|focus-visible|focus|active)/g, '').trim()); });
    const find = (q) => { try { return [...document.querySelectorAll(q)]; } catch { return []; } }, also = new Set(other.flatMap(find)), mice = new Set();
    const by = new Set(bring.flatMap(find)); for (const el of new Set([...by, ...own.flatMap(find)])) { const s = getComputedStyle(el); if (!by.has(el) && (s.visibility === 'hidden' || s.display === 'none')) continue; // nobody can point at what isn't there
      const words = el.textContent.trim().replace(/\s+/g, ' '); if (words.length < 3 || !(+s.opacity < .1 || s.visibility === 'hidden' || s.display === 'none') || also.has(el) || el.closest('nav, header, [aria-hidden="true"], [role="tooltip"], .tooltip')) continue;
      if (![...document.querySelectorAll('[aria-label], [title]')].some((x) => [x.ariaLabel, x.title].includes(words))) mice.add(`${sel(el)} "${words.slice(0, 40)}"`); }
    add('hoverOnly', mice.size ? 'warn' : 'pass', [...mice].slice(0, MAX), 'shown by :hover alone: a phone has none. Always visible, or on a tap as well (:focus-within on something that takes focus)');
    add('shareCard', card.length ? 'warn' : 'pass', card, 'recipes.md "When the link is shared"');
  }

  // 8. Countable AI tells (visual-critique.md §2b). Heuristic, warn only: a
  // listed item is a prompt to look, not proof. Each check reports what it found.
  {
    const desktop = innerWidth >= 1024;
    const textOf = (el) => (el.innerText || '').trim().replace(/\s+/g, ' ');
    // Case-fold in the page's language: Turkish maps I↔ı, English I↔i.
    const lang = document.documentElement.lang || undefined;
    const shown = (el) => visible(el) && !el.closest('[aria-hidden="true"], script, style, noscript, svg, code, pre');
    // Distinct line boxes of an element's own text (wrapping). Only text that
    // paints inside the element's box counts: hover "text roll" labels keep a
    // second copy clipped outside it, and icons above a label aren't lines.
    const lines = (el) => {
      const box = el.getBoundingClientRect(), range = document.createRange(), tops = [];
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
      while (tw.nextNode()) {
        range.selectNodeContents(tw.currentNode);
        for (const r of range.getClientRects()) {
          const midY = r.top + r.height / 2;
          if (r.width > 1 && r.height > 1 && midY > box.top && midY < box.bottom) tops.push(Math.round(r.top));
        }
      }
      tops.sort((a, b) => a - b);
      const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.2;
      return tops.filter((t, i) => i === 0 || Math.abs(t - tops[i - 1]) > lh * 0.5).length;
    };
    const all = [...document.body.querySelectorAll('*')].filter((el) => !/^(SCRIPT|STYLE|SVG|PATH|NOSCRIPT)$/i.test(el.tagName));

    // Scenes: <section>s, else main's children, else viewport-heights of the page.
    let scenes = [...document.querySelectorAll('main section, body > section, [data-scene]')].filter((s) => visible(s) && !s.parentElement.closest('section')).length;
    if (!scenes) scenes = document.querySelector('main')?.children.length || 0;
    // Virtual-scroll pages keep scrollHeight at one viewport; their height lives in a tall container.
    const tallest = Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll('body > *, body > * > *')].map((e) => e.getBoundingClientRect().height));
    if (!scenes) scenes = Math.max(1, Math.round(tallest / innerHeight));

    // Eyebrows: short tracked caps right before a heading.
    const isCaps = (el, cs) => cs.textTransform === 'uppercase' || (/[A-ZÇĞİÖŞÜ]{3}/.test(textOf(el)) && textOf(el) === textOf(el).toLocaleUpperCase(lang));
    const eyebrows = all.filter((el) => {
      if (!shown(el) || el.children.length > 2) return false;
      const t = textOf(el); if (!t || t.length < 3 || t.length > 40 || !/\p{L}{2}/u.test(t)) return false;
      const cs = getComputedStyle(el);
      if (parseFloat(cs.fontSize) > 15 || !isCaps(el, cs) || parseFloat(cs.letterSpacing || 0) / parseFloat(cs.fontSize) < 0.04) return false;
      const next = el.nextElementSibling || el.parentElement?.nextElementSibling;
      return !!next && (/^H[1-3]$/.test(next.tagName) || !!next.querySelector?.(':scope > h1, :scope > h2, :scope > h3'));
    });
    const maxEyebrows = Math.ceil(scenes / 3);
    add('aiEyebrows', eyebrows.length > maxEyebrows ? 'warn' : 'pass', eyebrows.map((e) => sel(e)),
      `${eyebrows.length} eyebrow labels for ${scenes} scenes (max ${maxEyebrows})`);
    const numbered = eyebrows.filter((e) => /^\s*\(?\d{1,2}\)?\s*[—–·/|.:-]|[—–·/|]\s*\d{1,2}\s*$/.test(textOf(e)));
    // A "01" set as its own element, or printed by CSS (content: "01", counter(…, decimal-leading-zero)).
    // An <ol> says the order is real.
    const zero = all.filter((el) => {
      if (!shown(el) || el.closest('ol, table, time, form')) return false;
      if (!el.children.length && /^\(?0[1-9]\)?[.)]?$/.test(textOf(el))) return true;
      return ['::before', '::after'].some((w) => /^"\(?0[1-9]\)?[.)]?"$|decimal-leading-zero/.test(getComputedStyle(el, w).content));
    });
    if (zero.length > 1) numbered.push(...zero);
    if (app) numbered.length = 0; // unit and order numbers
    add('aiNumberedEyebrows', numbered.length ? 'warn' : 'pass', numbered.map((e) => sel(e)), 'numbered eyebrows ("02 — Konum") only when the page is a real numbered sequence');

    // Sentence moulds: one is a choice, a page full of them reads as generated.
    const mould = [], contrast = [];
    for (const el of all) {
      if (!/^(H[1-6]|P|LI|BLOCKQUOTE|FIGCAPTION|DD)$/.test(el.tagName) || !shown(el) || el.closest('footer, article')) continue;
      const t = textOf(el), head = /^H[1-3]$/.test(el.tagName); if (!t || t.length > 260) continue;
      if (/\p{L}{2,} değil[,;:]\s+\p{L}/u.test(t) || /\bnot (just|only|merely) [^.]{2,40}[,.;—–]\s*(it|but|they)\b|\b(isn't|aren't|is not) [^.,]{2,40}[.,;—–]\s*(it's|it is|they're)\b/i.test(t)) contrast.push(el);
      if (head && /^\p{L}+, \p{L}+(,| ve| and|, and) \p{L}+[.!]?$/u.test(t)) mould.push(`${sel(el)}: three words in a row`);
      const stock = head && `${t.toLocaleLowerCase(lang)}\n${t.toLowerCase()}`.match(/geleceğ[ei]\S*|dijital dönüşüm\S*|yenilikçi çözüm\S*|yeni nesil|fark yarat\S*|bir adım önde|kusursuz deneyim\S*|sınırları zorla\S*|tek platformda her şey|seamless\S*|next-level|unlock\S*|elevate\S*|buluşma noktası|buluştuğu (yer|nokta)|en unutulmaz|unutulmaz (deneyim|anı|lezzet)\S*|yenilikçi teknoloji\S*|zamansız (zarafet|şıklık)\S*|(sektörün|türkiye'nin|türkiye’nin) (lider|öncü)\S*|güvenilir (çözüm )?ortağı\S*|çözüm ortağı\S*|kalitenin adresi|en iyi seçim\S*|timeless elegance|your (best choice|future)|tomorrow['’]s \p{L}+|leader in|solution partner|innovative solutions|memories are made/u);
      if (stock) mould.push(`${sel(el)}: "${stock[0]}"`);
    }
    if (contrast.length > 1) mould.push(...contrast.map((el) => `${sel(el)}: "X değil, Y"`));
    add('aiCopyMoulds', mould.length ? 'warn' : 'pass', mould, 'headline stock phrases, three words in a row, or "X değil, Y" more than once (copy.md §3)');

    // Dash separators and dot chains in visible copy.
    const dashes = [], dots = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode, el = n.parentElement, t = n.textContent;
      if (!el || !t.trim() || !shown(el)) continue;
      // Separators live in short copy (headings, labels, list items). A parenthetical
      // dash inside running prose ("the case — with a speaker — finds itself") is punctuation.
      const block = el.closest('p, li, h1, h2, h3, h4, h5, h6, a, button, td, figcaption') || el;
      // "6 Oca – 9 Oca", "09:00 – 18:00": a range between two numbers or dates is what the en dash is for.
      if (textOf(block).length <= 90 && /\s[—–]\s|^\s*[—–]\s|\s[—–]\s*$/.test(t.replace(/(\d[\d.,:\/]*(?:\s\p{L}+\.?)?(?:\s\d{4})?)\s–\s(?=[₺$€]?\d)/gu, '$1–'))) dashes.push(`${sel(el)}`);
      if ((t.match(/·/g) || []).length > 1) dots.push(`${sel(el)}`);
    }
    add('aiDashSeparators', dashes.length ? 'warn' : 'pass', [...new Set(dashes)], 'em/en dash used as a separator in visible copy: rewrite with a period or a line break');
    add('aiDotChains', dots.length ? 'warn' : 'pass', [...new Set(dots)], 'more than one middle dot (·) in one line');

    // CTAs: wrapping labels at desktop, and how many distinct labels there are.
    const ctas = [...document.querySelectorAll('button, a[href], [role=button]')].filter((el) => {
      if (!shown(el) || el.closest('nav, footer, header, [class*="cookie" i], [id*="cookie" i], [class*="consent" i], [id*="consent" i]')) return false; // a consent bar's "OK" is not the page's action
      const cs = getComputedStyle(el), t = textOf(el);
      // Button-sized only: a whole clickable card (bento tile) isn't a CTA label.
      const r = el.getBoundingClientRect();
      return t && t.length <= 40 && /\p{L}{2}/u.test(t) && r.height <= 72 && (r.width <= 480 || rgba(cs.backgroundColor).a > .5 && (el.tagName === 'BUTTON' || /center/.test(cs.textAlign + cs.justifyContent + cs.justifyItems))) /* a wide one with its words in the middle is still a button */ && (el.tagName === 'BUTTON' || rgba(cs.backgroundColor).a > 0.5 || parseFloat(cs.borderTopWidth) >= 1 || cs.display.includes('flex') || cs.display === 'inline-block');
    });
    // A name over a detail (calendar block, thumbnail button) is two lines by design: only a
    // block of text that itself runs over one line has wrapped.
    const blocks = (el) => { const out = new Set(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) { if (!tw.currentNode.textContent.trim()) continue; let p = tw.currentNode.parentElement; while (p !== el && /^(inline|contents)$/.test(getComputedStyle(p).display)) p = p.parentElement; out.add(p); }
      return [...out]; };
    const ownLines = (box) => (box.children.length ? new Set([...box.childNodes].flatMap((n) => { if (n.nodeType === 1 && !/^(inline|contents)$/.test(getComputedStyle(n).display)) return []; const r = document.createRange(); r.selectNodeContents(n); return n.textContent.trim() ? [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1).map((q) => Math.round((q.top + q.height / 2) / 8)) : []; })).size : lines(box));
    const wrapped = desktop ? ctas.filter((el) => lines(el) > 1 && blocks(el).some((b) => ownLines(b) > 1)) : [];
    add('aiCtaWrap', wrapped.length ? 'warn' : 'pass', wrapped.map((e) => sel(e)), desktop ? 'button labels that wrap at desktop width' : 'checked only at ≥ 1024px wide');
    const labels = [...new Set(ctas.map((el) => textOf(el).toLocaleLowerCase(lang)))];
    add('aiCtaLabels', 'pass', labels, `${labels.length} distinct button labels outside nav/footer: read the list, one label per intent ("İletişime geç" + "Bize yaz" for one action = too many)`);

    // Nav: height and wrapping.
    // A real nav: near the top (a cookie, locale or promo strip may sit above it)
    // and holding at least two links (a title block isn't one).
    const nav = [...document.querySelectorAll('header, nav, [role=banner]')].find((el) => shown(el) && el.getBoundingClientRect().top < Math.min(160, innerHeight * 0.2) && el.querySelectorAll('a[href]').length >= 2);
    const navItems = [];
    const rail = nav && desktop && nav.getBoundingClientRect().width < vw * 0.35; // a sidebar, not a bar
    if (nav && !rail) {
      // Measure the bar, not a closed menu panel inside it (pointer-events: none / opacity 0).
      const live = [...nav.querySelectorAll('a, button')].filter((a) => { const cs = getComputedStyle(a); return visible(a) && cs.pointerEvents !== 'none' && +cs.opacity > 0; });
      let bar = nav;
      if (live.length && live.length < nav.querySelectorAll('a, button').length) {
        bar = live[0].parentElement;
        while (bar !== nav && !live.every((a) => bar.contains(a))) bar = bar.parentElement;
      }
      const h = Math.round(bar.getBoundingClientRect().height);
      if (h > 120 && h < innerHeight * 0.5) navItems.push(`${sel(nav)} is ${h}px tall (> 120)`);
      // One list of links breaking over two lines is a wrap; a logo row above a link row is not.
      const lists = new Map();
      for (const a of live) { const r = a.getBoundingClientRect(), home = a.parentElement.tagName === 'LI' ? a.parentElement.parentElement : a.parentElement;
        if (textOf(a) && r.width > 1 && r.bottom > bar.getBoundingClientRect().top && r.top < bar.getBoundingClientRect().bottom) lists.set(home, [...(lists.get(home) || []), r]); }
      const broken = [...lists].find(([home, r]) => r.length > 2 && !/column/.test(getComputedStyle(home).flexDirection) && r.some((q, i) => i && q.top >= r[i - 1].bottom - 2 && q.left < r[i - 1].left));
      if (desktop && h < innerHeight * 0.5 && broken) navItems.push(`the links of ${sel(broken[0])} break onto a second line`);
    }
    add('aiNav', navItems.length ? 'warn' : 'pass', navItems, rail ? 'side rail: not measured' : nav ? 'nav ≤ 120px, its links on one line' : 'no header/nav at the top found');

    // Said aloud, or a site taken for a panel looks clean because nothing was measured.
    const guessed = app && !window.__PUI_PANEL && !document.documentElement.hasAttribute('data-app');
    add('takenForPanel', guessed ? 'unverified' : 'pass', guessed ? ['a side rail or a long table: the checks for sites (hero, first screen, the page as a whole) were left out. Is it a site? Then look at those by eye. Is it a panel? <html data-app> or --panel'] : []);

    // Hero: headline lines, sub-text length, text elements in the first screen.
    const h1 = document.querySelector('h1');
    // Three or more linked goods with a price: a shop window. It is one thing to look at, and the goods are the way in.
    const priced = (li) => /(₺|€|\$)\s?\d|\d\s?(₺|€|TL\b)/.test(textOf(li)) && (li.matches('a[href], details') || li.querySelector('a[href], summary'));
    const goodsIn = (root) => [...root.querySelectorAll('ul, ol, div'), root].find((l) => l.children.length > 2 && [...l.children].filter((c) => shown(c) && priced(c)).length > 2);
    const inner = !/\/(index\.\w+)?$/.test(location.pathname) && document.querySelector('a[href="/"], a[href="./"], a[href$="index.html"], a[rel=home]'); // questions, about us: read, not sold
    const heroItems = [];
    if (h1 && shown(h1)) {
      const n = lines(h1);
      const maxLines = desktop ? 3 : 5;
      if (n > maxLines) heroItems.push(`h1 runs ${n} lines (≤ ${maxLines} at this width; aim for 2 on desktop)`);
      const hero = h1.closest('section, header, [data-scene]') || h1.parentElement;
      const sub = [...hero.querySelectorAll('p')].find((p) => shown(p) && p.getBoundingClientRect().top > h1.getBoundingClientRect().top);
      const goods = goodsIn(hero), words = sub && !goods?.contains(sub) ? textOf(sub).split(' ').length : 0;
      if (words > 20) heroItems.push(`hero sub-text ${words} words (≤ 20)`);
      // No section around the headline: its hero ends where the page's content begins, or a whole list counts as clutter.
      const ends = hero.matches('body, main') && [...hero.querySelectorAll('h2, ul, ol, table, form')].find((e) => (e.matches('h2, table, form') || e.children.length > 2) && h1.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
      // An order box, a calculator: the words between its controls belong to the tool.
      const tools = [...hero.querySelectorAll('form, div, section, ul, fieldset')].filter((x) => !x.contains(h1) && x.querySelectorAll('button, input, select').length > 2);
      const texts = [...hero.querySelectorAll('h1, h2, h3, p, li, small, [class*=eyebrow], [class*=badge], [class*=pill]')].filter((e) => shown(e) && textOf(e) && e.getBoundingClientRect().top < innerHeight && !e.querySelector('h1, h2, h3, p') && !goods?.contains(e) && !tools.some((x) => x.contains(e)) && !(ends && (ends.contains(e) || ends.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)));
      if (texts.length > 4 && !inner) heroItems.push(`${texts.length} text elements in the first screen's hero (≤ 4)`);
    }
    // A checkout, sign-up or settings form has a task on its first screen, not a hero.
    const task = scenes <= 3 && [...document.forms].some((f) => { const r = f.getBoundingClientRect(); return r.top + scrollY < innerHeight && [...f.elements].filter((x) => /^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName) && visible(x) && x.type !== 'submit').length >= 4; });
    if (task || app) heroItems.length = 0;
    add('aiHero', heroItems.length ? 'warn' : 'pass', heroItems, app ? 'app screen: not measured' : task ? 'form page: not measured' : h1 ? 'headline ≤ 2 lines, sub-text ≤ 20 words, ≤ 4 text elements' : 'no h1 found');

    // First screen: headline, one sentence and the primary action are all
    // visible before any scroll. Positions are page positions, so this holds
    // wherever the page is scrolled to now.
    const foldItems = [];
    if (desktop && h1 && shown(h1)) {
      const bottom = (el) => el.getBoundingClientRect().bottom + scrollY;
      const hero = h1.closest('section, header, [data-scene]') || h1.parentElement; const goods = goodsIn(hero);
      const sub = [...hero.querySelectorAll('p')].find((p) => shown(p) && textOf(p) && p.getBoundingClientRect().top > h1.getBoundingClientRect().top);
      const cta = ctas.find((el) => hero.contains(el) && !goods?.contains(el)) || (!goods && ctas[0]);
      if (bottom(h1) > innerHeight) foldItems.push(`headline ends at ${Math.round(bottom(h1))}px, below the ${innerHeight}px fold`);
      if (sub && !goods?.contains(sub) && bottom(sub) > innerHeight) foldItems.push(`first sentence ends at ${Math.round(bottom(sub))}px (${sel(sub)})`);
      if (goods && !cta) { const top = Math.round(goods.getBoundingClientRect().top + scrollY); if (top > innerHeight - 80) foldItems.push(`the goods start at ${top}px, below the ${innerHeight}px fold (${sel(goods)})`); }
      else if (!cta) inner || foldItems.push('no primary action found near the headline');
      else if (bottom(cta) > innerHeight) foldItems.push(`primary action ends at ${Math.round(bottom(cta))}px (${sel(cta)})`);
    }
    if (task || app) foldItems.length = 0;
    add('aiFold', foldItems.length ? 'warn' : 'pass', foldItems, desktop ? `landing pages: headline, one sentence and the primary action above the fold at ${innerWidth}×${innerHeight}; run once more at 1280×800` : 'checked only at ≥ 1024px wide');

    // Proof nobody can check: counts of customers, "trusted by", star rows, scores.
    const proofRe = [
      /\b(trusted|used|loved|chosen) by\b/i,
      /(tarafından (güveniliyor|tercih ediliyor|kullanılıyor)|bize güvenen|güvenen \d)/i,
      // A count of people or companies: "10.000+", "500", "2k" — not a plan limit like "3 kullanıcı".
      /(\d[\d.,]*\s*\+|\d{1,3}([.,]\d{3})+|\d{3,}|\d+([.,]\d)?\s*[kKbBmM]\b)\s*(mutlu |memnun |aktif )?(kullanıcı|müşteri|firma|şirket|ekip|işletme|mağaza|marka|users|customers|teams|companies|businesses|brands)/i,
      /\b(mutlu|memnun) (kullanıcı|müşteri)|\bhappy (users|customers)/i,
      /\b(binlerce|yüzlerce|milyonlarca|thousands of|millions of)\s+\p{L}+/iu,
      /[★⭐]{4,}/,
      /\b[3-5][.,]\d\s*\/\s*5\b/,
      /(%\s?\d{2,3}([.,]\d+)?|\d{2,3}([.,]\d+)?\s?%)\s*(memnun|müşteri memnuniyeti|satisfaction|uptime|başarı)/i,
    ];
    const proof = [];
    for (const el of all) {
      if (!shown(el) || el.closest('footer [data-credits], code, pre, table, form')) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
      if (!own) continue;
      const t = textOf(el);
      if (t.length <= 160 && proofRe.some((re) => re.test(t))) proof.push(`${sel(el)}`);
    }
    add('aiProof', proof.length ? 'warn' : 'pass', [...new Set(proof)], 'customer counts, "trusted by", star rows, scores: each must come from config, the database or the user; otherwise remove it (SKILL.md step 1)');

    // Phrases and badges: scroll cues, BETA/version strips, decorative "live" dots.
    const phrase = [];
    for (const el of all) {
      if (!shown(el) || el.children.length) continue;
      const t = textOf(el);
      if (!t || t.length > 30) continue;
      if (/^(scroll|kaydır|aşağı kaydır|keşfetmek için kaydır)\b/i.test(t)) phrase.push(`scroll cue: ${sel(el)}`);
      else if (/^(beta|alpha|v\d+(\.\d+)+)$/i.test(t) || /\bv\d+\.\d+(\.\d+)?\b/.test(t)) phrase.push(`badge/version: ${sel(el)}`);
      else if (/^(canlı|live|online|çevrimiçi|aktif)$/i.test(t)) {
        const dot = el.previousElementSibling || el.parentElement?.querySelector('span:empty, i:empty');
        if (dot && Math.max(dot.getBoundingClientRect().width, dot.getBoundingClientRect().height) <= 14 && getComputedStyle(dot).borderRadius !== '0px') phrase.push(`status dot: ${sel(el)} (keep only if something is really live)`);
      }
    }
    add('aiPhrases', phrase.length ? 'warn' : 'pass', phrase, 'scroll cues, BETA/version strips, decorative status dots');

    // Emoji as icons: in headings, buttons, nav, labels and badges (a sparkle for "AI",
    // a rocket for "fast"). Emoji inside running prose or user content are not counted.
    const emoji = [];
    for (const el of all) {
      if (!shown(el) || !el.matches('h1, h2, h3, h4, h5, h6, a, button, label, nav *, li, dt, th, [class*=badge], [class*=pill], [class*=tag], [class*=icon]') || el.closest('[contenteditable], blockquote, .prose, article p')) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
      if (/(?![©®™])\p{Extended_Pictographic}/u.test(own) && textOf(el).length <= 80) emoji.push(sel(el));
    }
    add('aiEmoji', emoji.length ? 'warn' : 'pass', [...new Set(emoji)], 'emoji used as icons or decoration: one line-icon set, or nothing');

    // Gradient-filled headline text (background-clip: text over a gradient).
    const gradText = [...document.querySelectorAll('h1, h2, h3, [class*=title], [class*=headline]')].filter((el) => {
      if (!shown(el)) return false;
      for (let p = el; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if ((cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') && /gradient/.test(cs.backgroundImage)) return true;
      }
      return false;
    });
    add('aiGradientText', gradText.length ? 'warn' : 'pass', gradText.map((e) => sel(e)), 'gradient-filled heading text: solid ink; colour belongs to one signal, not the headline');
    // Indigo into violet into pink: the ground nobody chose, it came with the template.
    const hue = (c) => { const { r, g, b, a } = rgba(c), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (a < .5 || d < 70) return null; const h = hi === r ? (g - b) / d % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
    const purple = [...document.querySelectorAll('body, body *')].filter((e) => { if (!shown(e) && e !== document.body) return false; const g = getComputedStyle(e).backgroundImage, box = e.getBoundingClientRect(); if (!/gradient/.test(g) || /url\(/.test(g) || box.width * box.height < 4000) return false;
      const hs = (g.match(/(?:rgba?|hsla?|oklch|oklab|color|lab|lch)\([^)]*\)/g) || []).map(hue).filter((h) => h !== null); return hs.length > 1 && hs.every((h) => h > 205 && h < 345) && hs.some((h) => h > 238 && h < 300) && Math.max(...hs) - Math.min(...hs) > 14; });
    add('aiPurple', purple.length ? 'warn' : 'pass', purple.slice(0, MAX).map((e) => `${sel(e)}: a gradient from indigo or violet`), 'the look people name first when they say "yapay zekâ yapmış": a colour from the product instead (direction-finding.md); their own brand colour: a waiver');
  }

  // 9. Scroll and split text (craft-baseline.md "Viewport hygiene"). Hard to see by eye.
  {
    // Hijacked scroll: the document can't scroll, but a transformed container
    // holds pages of content. Keyboard (Space, PageDown, arrows), find-in-page
    // and anchor links then do nothing. Lenis-style smooth scroll keeps native scroll and passes.
    const root = document.scrollingElement || document.documentElement;
    const locked = root.scrollHeight <= innerHeight + 2 && [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowY));
    const holder = locked && [...document.querySelectorAll('body *')].find((e) => e.getBoundingClientRect().height > innerHeight * 2 && getComputedStyle(e).overflowY === 'visible' && getComputedStyle(e).transform !== 'none');
    add('nativeScroll', holder ? 'warn' : 'pass', holder ? [`${sel(holder)} is ${Math.round(holder.getBoundingClientRect().height / innerHeight)} viewports tall inside a page that cannot scroll`] : [],
      'scroll is hijacked: keep native scroll (Lenis-style) so keys, find-in-page and anchors work');

    // Split text: headings cut into per-letter elements read as "L e t ' s" in screen
    // readers unless the parent carries the whole phrase (aria-label) and the pieces are aria-hidden.
    const split = [];
    for (const el of document.querySelectorAll('body *')) {
      const kids = [...el.children];
      if (kids.length < 4 || /^(TR|SELECT|OPTGROUP|DATALIST|OL|UL)$/.test(el.tagName) || !visible(el)) continue; // a row or a list of 1, 6, 20 is data
      const single = kids.filter((k) => !k.children.length && !/^(BUTTON|INPUT|OUTPUT)$/.test(k.tagName) && (k.textContent || '').trim().length === 1).length;
      if (single / kids.length < 0.6) continue;
      if (el.closest('[aria-hidden="true"]') || kids.every((k) => k.getAttribute('aria-hidden') === 'true')) continue;
      // Report the phrase (heading, link, paragraph), not every split word inside it.
      const block = el.closest('h1, h2, h3, h4, h5, h6, p, a, button, li') || el;
      if (!split.includes(block)) split.push(block);
    }
    add('splitText', split.length ? 'warn' : 'pass', split.map((e) => sel(e)),
      'per-letter spans: keep the phrase once as readable text (visually hidden span) and put aria-hidden="true" on the letters');
  }

  // 10. Page shape (warn only).
  {
    const shown = (el) => visible(el) && !el.closest('[aria-hidden="true"], script, style, noscript, svg');

    // Words per screen: landing pages read in seconds. Nav, footer, code,
    // tables and forms don't count. Panels and docs are exempt: read the note.
    const perScreen = Math.round(80 * innerHeight / 900);
    const buckets = new Map();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    while (tw.nextNode()) {
      const el = tw.currentNode.parentElement;
      if (!el || !shown(el) || el.closest('nav, header, footer, code, pre, table, form, [data-credits], [role=dialog]') || (el.closest('details:not([open])') && !el.closest('summary'))) continue;
      const words = (tw.currentNode.textContent.match(/\p{L}[\p{L}\p{N}'’-]*/gu) || []).length;
      const i = Math.floor((el.getBoundingClientRect().top + scrollY) / innerHeight);
      buckets.set(i, (buckets.get(i) || 0) + words);
    }
    const heavy = [...buckets].sort((a, b) => a[0] - b[0]).filter(([, n]) => n > perScreen).map(([i, n]) => `screen ${i + 1} (${i * innerHeight}–${(i + 1) * innerHeight}px): ${n} words`);
    add('aiWordBudget', heavy.length && !app ? 'warn' : 'pass', app ? [] : heavy, app ? 'app screen (side rail or data table): not counted' : `landing pages: ≤ ${perScreen} words per ${innerHeight}px screen outside nav/footer; panels, docs and legal pages are exempt`);

    // Machine-made as a whole. Each tell alone is taste; three together caught 62 of 83
    // generated pages; the same rule hit 0 of 38 established sites. 1440 × 900, landing pages only (human-look.md).
    if (innerWidth >= 1024 && !app && !document.documentElement.hasAttribute('data-board')) {
      const textOf = (el) => (el.innerText || '').trim().replace(/\s+/g, ' ');
      const tells = [], screens = document.documentElement.scrollHeight / innerHeight;
      const wordsOf = (t) => t.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || [];
      const spread = (n) => { const m = n.reduce((x, y) => x + y, 0) / n.length; return Math.sqrt(n.reduce((x, y) => x + (y - m) ** 2, 0) / n.length) / (m || 1); };
      const outside = (e) => !e.closest('nav, footer, dialog, [role=dialog]');
      const low = (t) => t.toLocaleLowerCase(document.documentElement.lang || undefined);
      // Links: a page that knows no other page.
      const links = [...document.querySelectorAll('a')].filter(shown), href = links.map((l) => l.getAttribute('href') || '');
      const real = new Set(href.filter((h) => h && h !== '#' && !/^javascript:/i.test(h))), dead = href.filter((h) => !h || h === '#' || /^javascript:/i.test(h)).length;
      if (screens >= 2.5 && real.size < 12) tells.push(`${real.size} link destinations on ${screens.toFixed(1)} screens: link the map, price list, product, register entry, person`);
      if (dead >= 2 && dead / links.length > 0.1) tells.push(`${dead} links go nowhere`);
      // Headings read as a list.
      const listed = (e) => { const r = e.closest('li, details, tr, dt'); return !!r && [...r.parentElement.children].filter((x) => x.tagName === r.tagName && x.querySelector('h2')).length > 2; }; // a programme, a menu: rows, not sections
      const heads = [...document.querySelectorAll('h1, h2')].filter((e) => shown(e) && outside(e) && !listed(e) && parseFloat(getComputedStyle(e).fontSize) >= 24).map(textOf).filter(Boolean);
      if (heads.length >= 3 && heads.filter((h) => /[^.]\.$/.test(h)).length / heads.length >= 0.75) tells.push('nearly every heading is a sentence with a full stop: mix in labels, names, questions');
      const sizes = heads.map((h) => wordsOf(h).length);
      if (heads.length >= 4 && spread(sizes) < 0.25) tells.push(`all headings are the same length (${sizes.join(', ')} words)`);
      const counted = heads.find((h) => wordsOf(h).length <= 5 && /^(two|three|four|five|six|seven|iki|üç|dört|beş|altı|yedi)\s+\p{L}/u.test(low(h)));
      if (counted) tells.push(`"${counted.slice(0, 40)}" counts the cards below it: name what they are`);
      const pair = heads.find((h) => { const x = h.split(/(?<=[.!?])\s+/); return x.length === 2 && x.every((y) => wordsOf(y).length <= 5); });
      if (pair) tells.push(`"${pair.slice(0, 50)}": two clipped halves`);
      const last = heads.length >= 3 ? heads.at(-1) : '';
      if (/^(start|begin|give|plant|open your|make room|bring|build your|go on)\b|\b(first|one) (note|line|card|step|day|notebook|order|visit)\b/i.test(last) || /^(hemen |bugün )?(başla|ilk )|ilk (adım|randevu|sipariş|gün)|başlayalım|tanışalım|sizi bekliyor|bir (adım|tık|mesaj) uza[ğk]/.test(low(last))) tells.push(`ends on a slogan ("${last.slice(0, 40)}"): end on a fact still needed (address, delivery day, who answers)`);
      // Ground colour and face.
      const under = {};
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { let e = document.elementFromPoint(vw * (x + 0.5) / 9, innerHeight * (y + 0.5) / 9); while (e && rgba(getComputedStyle(e).backgroundColor).a < 0.5) e = e.parentElement; const c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)'; under[c] = (under[c] || 0) + 1; }
      const ground = Object.entries(under).sort((x, y) => y[1] - x[1])[0][0], g = rgba(ground);
      const [r, gr, b] = [g.r, g.g, g.b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      const l3 = Math.cbrt(0.4122 * r + 0.5363 * gr + 0.0514 * b), m3 = Math.cbrt(0.2119 * r + 0.6807 * gr + 0.1074 * b), s3 = Math.cbrt(0.0883 * r + 0.2817 * gr + 0.63 * b);
      const L = 0.2105 * l3 + 0.7936 * m3 - 0.0041 * s3, A = 1.978 * l3 - 2.4286 * m3 + 0.4506 * s3, B = 0.0259 * l3 + 0.7828 * m3 - 0.8087 * s3, C = Math.hypot(A, B), hue = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
      if (L > 0.88 && C >= 0.004 && C <= 0.045) {
        tells.push(`whisper-tinted page ${ground}: white, or a colour strong enough to be a choice, unless a brand sheet gives it`);
        const face = document.querySelector('h1') ? getComputedStyle(document.querySelector('h1')).fontFamily : '';
        if (hue >= 50 && hue <= 115 && (/(^|[^-])\bserif\b/.test(face.replace(/sans-serif/g, '')) || /newsreader|fraunces|instrument serif|playfair|cormorant|lora|garamond|source serif|dm serif/i.test(face.split(',')[0]))) tells.push('serif headline on warm paper');
      }
      // Pictures. A labelled data drawing across half the page counts as one; decoration does not.
      const area = [...document.querySelectorAll('img, video, canvas')].filter(visible) // an aria-hidden scene is still a picture
       .map((e) => e.getBoundingClientRect()).map((q) => q.width * q.height).filter((q) => q > 8000).reduce((x, y) => x + y, 0) / (vw * document.documentElement.scrollHeight);
      const drawn = [...document.querySelectorAll('svg[role=img], figure svg')].some((e) => visible(e) && e.getBoundingClientRect().width > vw * 0.5 && e.querySelectorAll('text').length >= 6);
      if (screens >= 2 && area < 0.03 && !drawn) tells.push(`${(area * 100).toFixed(1)} % of the page is photo or video (drawings are not counted: generated pages have large ones too): ask for photos, or let one labelled data drawing carry a scene`);
      // Structure: cards that are only words, the filled + outlined pair, gradients where a photo belongs.
      const box = (e) => e.getBoundingClientRect(), css = (e) => getComputedStyle(e);
      const pinned = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (css(p).position === 'fixed') return true; return false; };
      const free = (e) => shown(e) && outside(e) && !e.closest('table, form') && !pinned(e); // banners and popups are fixed
      const pictured = (e) => [e, ...e.querySelectorAll('*')].some((x) => box(x).width >= 80 && (/^(img|video|canvas|picture|iframe)$/i.test(x.tagName) || (/^svg$/i.test(x.tagName) && box(x).width >= 100) || /url\(/.test(css(x).backgroundImage)));
      const every = [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg'));
      // How each section opens: a bare heading on the left with only text under it, three times running.
      const tops = [...document.querySelectorAll('h1, h2')].filter((e) => shown(e) && outside(e) && !listed(e) && !e.closest('dialog, [role=dialog]') && parseFloat(css(e).fontSize) >= 22), art = [...document.querySelectorAll('img, video, svg, canvas, iframe')].filter((e) => visible(e) && box(e).width > 120).map(box);
      const bare = tops.map((h, i) => { const g = document.createRange(); g.selectNodeContents(h); const q = g.getBoundingClientRect(), next = tops[i + 1] ? box(tops[i + 1]).top : q.bottom + 700;
        return Math.abs((q.left + q.right) / 2 - vw / 2) >= vw * 0.04 && q.left < vw * 0.35 && !art.some((m) => (m.height > 120 && m.top < q.bottom + 60 && m.bottom > q.top - 20) || (m.top >= q.bottom - 10 && m.top < next)); });
      let row = 0, longest = 0; bare.forEach((x) => { row = x ? row + 1 : 0; longest = Math.max(longest, row); });
      if (tops.length >= 4 && longest >= 3 && longest * 2 >= tops.length) tells.push(`${longest} sections in a row open alike: heading on the left, nothing beside it, only text below. Change the composition of every second one (high-end.md §1)`);
      const mute = every.filter((p) => {
        if (p.children.length < 3 || p.children.length > 12 || p.closest('header, table, form, nav, footer')) return false;
        const kids = [...p.children].filter(visible), q = kids.map(box);
        if (kids.length < 3 || q[0].width < 140 || q[0].height < 70 || q.filter((r) => Math.abs(r.top - q[0].top) < 4 && Math.abs(r.width - q[0].width) < 6).length < 3) return false;
        if (kids.filter((k) => /(₺|€|\$)\s?\d|\d\s?(₺|€|TL)(?!\p{L})/u.test(textOf(k))).length > kids.length / 2) return false; // a price list
        return free(p) && kids.every((k) => { const n = wordsOf(textOf(k)).length; return n >= 2 && n <= 40 && !k.matches('a, button') && !k.querySelector('a[href], button, input, select') && !pictured(k); });
      });
      if (mute.length) tells.push(`${mute.length} card row${mute.length > 1 ? 's' : ''} of words only (${sel(mute[0])}): no picture, no link, nothing to open. Give each a photo, a price list or a page, or write them as a list`);
      const painted = (e) => rgba(css(e).backgroundColor).a > 0.05 || css(e).backgroundImage !== 'none';
      const acts = every.filter((e) => e.matches('a, button') && free(e) && textOf(e) && textOf(e).length < 40 && box(e).width >= 80 && box(e).top + scrollY > 60 && box(e).top + scrollY < innerHeight);
      const twin = acts.filter((e) => painted(e) && box(e).height >= 34).flatMap((x) => acts.filter((y) => { const p = box(x), q = box(y); return y !== x && Math.abs(p.top + p.height / 2 - q.top - q.height / 2) < 10 && q.left >= p.right - 2 && q.left - p.right < 48 && css(x).backgroundColor !== css(y).backgroundColor; }).map((y) => [x, y]))[0];
      if (twin) tells.push(`"${textOf(twin[0])}" + "${textOf(twin[1])}": the filled and outlined pair under the headline. Keep one action; the other is a text link or goes`);
      const pics = [...document.querySelectorAll('img, video, canvas')].filter((e) => visible(e) && box(e).width > 80).map(box);
      const stand = every.filter((e) => { const i = css(e).backgroundImage, q = box(e);
        return /gradient/.test(i) && !/url\(/.test(i) && q.width >= 200 && q.height >= 150 && q.width * q.height < vw * innerHeight * 0.9 && free(e) && wordsOf(textOf(e)).length < 8 && !pictured(e) && !pics.some((p) => p.left < q.right && p.right > q.left && p.top < q.bottom && p.bottom > q.top); });
      if (stand.length) tells.push(`${stand.length} gradient box${stand.length > 1 ? 'es' : ''} where a picture belongs (${sel(stand[0])}): a real photo, or no box`);
      // Copy.
      const sent = [...document.querySelectorAll('p, li, dd, blockquote, figcaption')].filter((e) => shown(e) && outside(e) && !e.querySelector('p, li')).map(textOf).filter((t) => wordsOf(t).length >= 5).flatMap((t) => t.split(/(?<=[.!?…])\s+/)).map((t) => wordsOf(t).length).filter(Boolean);
      if (sent.length >= 12 && spread(sent) < 0.45 && Math.max(...sent) < 20) { // say where: the fullest paragraph of two sentences and more can carry a reason; hints in a form can't
        const best = [...document.querySelectorAll('p, li, dd')].filter((e) => shown(e) && outside(e) && !e.closest('form, table') && !e.querySelector('p, li')).map((e) => [textOf(e), textOf(e).split(/(?<=[.!?…])\s+/).filter((t) => wordsOf(t).length > 1).length]).filter((x) => x[1] > 1).sort((a, b) => wordsOf(b[0]).length - wordsOf(a[0]).length)[0];
        tells.push(`${sent.length} sentences, all short and alike (the longest has ${Math.max(...sent)} words): join what belongs together${best ? ` in "${best[0].slice(0, 60)}…"` : ''} into one of 20 words or more; a reason ("çünkü") only if the owner gave it`); }
      const quit = (document.body.innerText || '').match(/[“"'‘]?I (finally )?stopped \w+ing[^.!?\n]{0,60}|[“"][^”"\n]{0,80}(artık [^.”\n]{0,40}m[ıiuü]yor(um|uz)|yıllardır aradığım)[^”"\n]{0,60}/i);
      if (quit) tells.push(`moulded testimonial (${quit[0].slice(0, 50)}): only words a named person really gave`);
      add('aiWhole', tells.length > 2 ? 'warn' : 'pass', tells, tells.length > 2 ? `${tells.length} tells together: the page reads as machine-made. Do the last pass in human-look.md` : 'fewer than 3 tells together: fine');
      const title = document.querySelector('h1'); // the page as a whole has no element of its own to mark
      if (window.__PUI_MARKS && tells.length > 2 && title) title.setAttribute('data-pui-mark', [...new Set([...(title.getAttribute('data-pui-mark') || '').split(' '), 'aiWhole'])].join(' ').trim());
    }

    // Cards inside cards: a framed box (border or shadow, rounded) holding another.
    // App shells (a raised sheet ≥ 90% wide and ≥ 60% of the screen tall) may hold cards.
    const framed = (el) => {
      if (/^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|IFRAME|CANVAS|PICTURE|PRE|CODE|svg)$/i.test(el.tagName)) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 160 || r.height < 80) return false;
      const cs = getComputedStyle(el);
      if (parseFloat(cs.borderTopLeftRadius) < 6) return false;
      const border = parseFloat(cs.borderTopWidth) >= 1 && rgba(cs.borderTopColor).a > 0.05;
      const shadow = cs.boxShadow !== 'none';
      const fill = rgba(cs.backgroundColor).a > 0.05;
      return (border || shadow) && (fill || border) && !(el.children.length === 1 && /^(IMG|VIDEO|PICTURE|IFRAME|CANVAS)$/.test(el.children[0].tagName));
    };
    const cards = [...document.body.querySelectorAll('*')].filter((el) => shown(el) && framed(el));
    const nested = [];
    for (const outer of cards) {
      const or = outer.getBoundingClientRect();
      if (or.width >= vw * 0.9 && or.height >= innerHeight * 0.6) continue;
      const inner = cards.find((c) => c !== outer && outer.contains(c));
      if (inner) nested.push(`${sel(outer)} holds ${sel(inner)}`);
      if (nested.length >= MAX) break;
    }
    add('cardInCard', nested.length ? 'warn' : 'pass', nested, 'a framed card inside a framed card: drop the inner frame and group with spacing, a hairline or a surface step');

    // Grid tracks that can't shrink: `1fr` means minmax(auto, 1fr), so an image,
    // a code block or a long word widens the column past the screen.
    const grids = [];
    walkRules((r) => {
      const g = r.style?.gridTemplateColumns;
      if (!g || !r.selectorText) return;
      const rest = g.replace(/minmax\(\s*0(px)?\s*,\s*[\d.]+fr\s*\)/g, '');
      if (!/[\d.]+fr\b/.test(rest)) return;
      // One column rarely fights for width; the problem is siblings sharing a row.
      const tracks = g.replace(/repeat\(\s*(\d+)\s*,([^)]*\))*[^)]*\)/g, (m, n) => Array(+n).fill('x').join(' ')).replace(/\([^)]*\)/g, '').trim().split(/\s+/).length;
      if (tracks < 2) return;
      let els = []; try { els = [...document.querySelectorAll(r.selectorText)]; } catch { return; }
      for (const el of els) {
        const kids = [...el.children].filter((k) => getComputedStyle(k).minWidth !== '0px');
        if (kids.some((k) => k.querySelector('img, video, picture, canvas, pre, table, iframe'))) { grids.push(`${sel(el)} grid-template-columns: ${g}`); break; }
      }
    });
    add('gridTracks', grids.length ? 'warn' : 'pass', [...new Set(grids)].slice(0, MAX), 'grid columns holding media or code: use minmax(0, 1fr), or min-width: 0 on the items');

    // overflow-x: hidden on html/body turns them into scroll containers, which
    // breaks position: sticky; 100vw includes the scrollbar and overflows.
    const clipItems = [];
    for (const el of [document.documentElement, document.body]) if (getComputedStyle(el).overflowX === 'hidden') clipItems.push(`${el.tagName.toLowerCase()} has overflow-x: hidden: use clip`);
    walkRules((r) => {
      if (!r.selectorText || !/(^|\s)100vw/.test(r.style?.width || '')) return;
      // Fixed and absolute layers (drawers, overlays) don't push the page sideways.
      let els = []; try { els = [...document.querySelectorAll(r.selectorText)]; } catch { return; }
      if (els.some((el) => !/fixed|absolute/.test(getComputedStyle(el).position))) clipItems.push(`${r.selectorText} width: 100vw: use 100% (100vw includes the scrollbar)`);
    });
    add('overflowClip', clipItems.length ? 'warn' : 'pass', [...new Set(clipItems)].slice(0, MAX), 'overflow-x: clip on html and body, never hidden; never width: 100vw');
  }

  // 11. Forms, panels and phones (warn only, except controls with no name).
  {
    const shown = (el) => visible(el) && !el.closest('[aria-hidden="true"], [inert]');
    const uniq = (a) => [...new Set(a)].slice(0, MAX);
    const nameOf = (el) => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => id && el.getRootNode().getElementById?.(id)?.textContent || '').join(' ')).trim();
    const bgOf = (el) => { // nearest opaque ground, or null when an image or translucency decides it
      for (let p = el; p; p = parentOf(p)) {
        const cs = getComputedStyle(p); if (cs.backgroundImage !== 'none') return null;
        const c = rgba(cs.backgroundColor); if (c.a > 0.98) return c; if (c.a > 0.02) return null;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    };

    // Fields: names, autofill, wrong types, iOS zoom, borders you can't see.
    const fields = [...deep('input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=submit], [type=button], [type=reset], [type=image], [type=file], [type=color]), select, textarea')].filter(shown);
    const form = [], zoom = [], faint = [], corrected = [];
    for (const el of fields) {
      const id = `${sel(el)}${el.name ? ` [${el.name}]` : ''}`, cs = getComputedStyle(el);
      const search = el.type === 'search' || el.closest('[role=search]');
      if (!nameOf(el) && !el.title && ![...(el.labels || [])].some((l) => l.textContent.trim())) {
        const first = el.id && el.getRootNode().getElementById?.(el.id), lost = [...(el.parentElement?.querySelectorAll('label[for]') || [])].find((l) => !l.control);
        form.push(`${id}: no label${first && first !== el ? ` (id="${el.id}" is used twice: its label goes to the first one)` : lost ? ` (label for="${lost.htmlFor}" points at nothing)` : el.placeholder ? ' (a placeholder is not one)' : ''}`);
      }
      if (/^(email|tel|password)$/.test(el.type) && !el.getAttribute('autocomplete')) form.push(`${id}: ${el.type} field without autocomplete`);
      if (el.type === 'text' && !/tel|numeric/.test(el.inputMode) && /telefon|phone|gsm|cep (no|numara)|whatsapp/i.test(`${el.name} ${el.id} ${el.autocomplete} ${el.labels?.[0]?.innerText || ''}`) && !/,|\b(ya da|veya|or)\b/i.test(el.labels?.[0]?.innerText || '')) // a search box takes the name too
         form.push(`${id}: a phone number: type="tel" autocomplete="tel" brings the number pad`);
      if (el.type === 'number' && /kart|card|iban|cvc|cvv|otp|kod|code|zip|posta|tckn|vergi|phone|telefon/i.test(`${el.name} ${el.id} ${el.autocomplete}`)) form.push(`${id}: an identifier, not a quantity: type="text" inputmode="numeric"`);
      // A phone "corrects" what is no word: KLM12, 34 ABC 123, ayse.k
      if (el.tagName === 'INPUT' && el.type === 'text' && !/numeric|decimal|tel|none/.test(el.inputMode) && !el.readOnly && (el.getAttribute('autocorrect') ?? el.form?.getAttribute('autocorrect')) !== 'off'
        && (el.autocomplete === 'username' || /(^|[^\p{L}])(kupon|plaka|iban|seri no|şasi|(ürün|indirim|hediye|takip|kupon|davet|referans|parça|stok) (kodu|numarasi|no)|kullanici adi|coupon|promo code|username|serial number)(?![\p{L}])/u.test((el.labels?.[0]?.innerText || el.getAttribute('aria-label') || el.placeholder).toLocaleLowerCase('tr').replace(/ı/g, 'i')))) corrected.push(id);
      if (vw <= 480 && parseFloat(cs.fontSize) < 16) zoom.push(`${id} ${cs.fontSize}`);
      // The frame may be drawn by a wrapper (icon + input in one box) or as a shadow ring.
      const e = el.getBoundingClientRect(); let best = 0, known = !el.disabled && !el.readOnly && !search;
      for (let p = el, i = 0; known && p && i < 4; p = parentOf(p), i++) {
        const q = p.getBoundingClientRect(), ps = getComputedStyle(p);
        if (p !== el && (q.height > e.height + 28 || q.width > e.width + 140)) break;
        const ground = parentOf(p) && bgOf(parentOf(p)), fill = bgOf(p);
        if (!ground || !fill) { known = false; break; }
        const edge = parseFloat(ps.borderBottomWidth) >= 1 && ps.borderBottomStyle !== 'none' ? ratio(over(rgba(ps.borderBottomColor), ground), ground) : 1;
        const ring = [...ps.boxShadow.matchAll(/((?:rgba?|oklch|oklab|color|lab|lch)\([^)]*\))\s+0px\s+0px\s+0px\s+[1-9]/g)].map((m) => ratio(over(rgba(m[1]), ground), ground));
        best = Math.max(best, edge, ratio(fill, ground), ...ring);
      }
      if (known && best < 3) faint.push(`${id} ${best.toFixed(2)}:1`);
    }
    // A label that names the field before its own; a booking window that has closed; choices that don't release each other.
    for (const l of deep('label[for]')) {
      const el = l.control, own = el && [...el.labels].find((x) => x !== l && x.textContent.trim()); if (!own || !shown(l) || !l.textContent.trim() || l.contains(el)) continue;
      const next = fields.find((f) => l.compareDocumentPosition(f) & 4);
      if (next && next !== el && !next.labels?.length && el.compareDocumentPosition(l) & 4) form.push(`label "${l.textContent.trim().slice(0, 30)}" has for="${l.htmlFor}", the field before it: ${sel(next)} is the one it stands over`);
    }
    const now = new Date().toLocaleDateString('sv'), since = `${+now.slice(0, 4) - 3}`; // a window that opened long ago is a birthday or an archive
    for (const el of fields) if (/^(date|datetime-local|month)$/.test(el.type) && el.min >= since && el.max && el.max < now.slice(0, el.max.length)) form.push(`${sel(el)}${el.name ? ` [${el.name}]` : ''}: max="${el.max}" is over, no day can be chosen: count it from today`);
    for (const g of deep('fieldset, [role=radiogroup]')) {
      const all = [...g.querySelectorAll('input[type=radio]')].filter((x) => x.closest('fieldset, [role=radiogroup]') === g && x.getClientRects().length);
      if (all.length > 1 && all.every((x) => x.name) && new Set(all.map((x) => x.name)).size === all.length) form.push(`${sel(g)}: ${all.length} choices with ${all.length} names (${all.slice(0, 3).map((x) => x.name).join(', ')}): all can be chosen at once; give them one name`);
    }
    // An empty field already painted wrong (or right) by :invalid / :valid: switch those rules off for a moment and see whether its colours change.
    const early = []; walkRules((r) => { if (/:(in)?valid\b/.test(r.selectorText || '')) early.push([r, r.selectorText]); });
    const empty = early.length ? fields.filter((el) => !el.value && !el.matches('[aria-invalid=true]')) : [];
    if (empty.length) {
      const near = (el) => [el, el.nextElementSibling, el.parentElement].filter(Boolean), was = new Map(empty.flatMap(near).map((el) => [el, el.getAttribute('style')]));
      const look = () => empty.map((el) => near(el).map((n) => { const c = getComputedStyle(n); return [c.borderColor, c.outline, c.boxShadow, c.color, c.backgroundColor, c.backgroundImage, c.display, c.visibility, c.opacity].join(); }).join('|'));
      let on, off;
      try { was.forEach((_, el) => el.style.setProperty('transition', 'none', 'important')); on = look(); early.forEach(([r]) => { r.selectorText = 'x-off'; }); off = look(); }
      finally { early.forEach(([r, t]) => { r.selectorText = t; }); look(); was.forEach((v, el) => { el.setAttribute('style', v ?? ''); if (v === null) el.removeAttribute('style'); }); }
      empty.forEach((el, i) => { if (on[i] !== off[i]) form.push(`${sel(el)}${el.name ? ` [${el.name}]` : ''}: marked ${el.validity.valid ? 'right' : 'wrong'} while still empty and untouched: use :user-${el.validity.valid ? '' : 'in'}valid`); });
    }
    add('fieldBorder', faint.length ? 'warn' : 'pass', uniq(faint), 'the edge that shows where a field is needs 3:1; a divider colour is too faint for it'); // first: its marks need the names registered above
    add('autocorrected', corrected.length ? 'warn' : 'pass', corrected, 'codes, plates and user names are no words: autocorrect="off" spellcheck="false", or the phone changes them on the way out of the field');
    add('formFields', form.length ? 'warn' : 'pass', uniq(form), 'every field: a label, the right type, autocomplete (component-craft.md)');
    add('inputZoom', zoom.length ? 'warn' : 'pass', uniq(zoom), vw <= 480 ? 'iOS zooms the page when a focused field is under 16px' : 'checked only at ≤ 480px wide');

    // Controls: a name a screen reader can say, and a way in for the keyboard.
    const CONTROL = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=switch], [role=checkbox], [role=tab], [role=menuitem]';
    const rendered = (el) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : visible(el)) && !el.closest('[inert]');
    const glyph = (t) => t.replace(/[\s\p{Co}\p{P}\p{S}]/gu, ''); // icon-font characters, ×, › are not words
    const spoken = (el) => { // simplified accessible name from content
      if (el.nodeType === 3) return el.data;
      if (el.nodeType !== 1 || /^(script|style)$/i.test(el.tagName) || el.getAttribute('aria-hidden') === 'true') return '';
      if (el.tagName === 'SLOT' && el.assignedNodes().length) return el.assignedNodes({ flatten: true }).map(spoken).join('');
      const own = nameOf(el) || (el.tagName === 'IMG' ? el.alt : ''); if (own) return own;
      if (el.tagName.toLowerCase() === 'svg') return el.querySelector('title')?.textContent || '';
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return '';
      const drawn = ['::before', '::after'].map((w) => (/^"(.*)"$/.exec(getComputedStyle(el, w).content) || [])[1] || '').join(' ');
      return [...(el.shadowRoot || el).childNodes, ...(el.shadowRoot ? el.childNodes : [])].map(spoken).join('') + ` ${drawn} ` + (el.title || '');
    };
    const names = [], mismatch = [];
    for (const el of deep(CONTROL)) {
      if (!rendered(el) || el.closest('[aria-hidden="true"]') || fields.includes(el) || /^(submit|reset)$/.test(el.type) && el.tagName === 'INPUT') continue;
      const label = [...(el.labels || [])].map(spoken).join(' '), aria = nameOf(el);
      const name = aria || label || (el.tagName === 'INPUT' ? el.alt || (el.type === 'button' ? el.value : '') || el.title : spoken(el));
      if (!name.trim() || (!aria && !label && !/\d/.test(name) && !glyph(name))) names.push(`${sel(el)}${el.name ? ` [${el.name}]` : ''}${el.tagName === 'A' ? ` → ${(el.getAttribute('href') || '').slice(0, 40)}` : ''}`);
      // Voice control: "click <what I see>" works only when the name contains the visible words.
      const word = (t) => t.toLocaleLowerCase(document.documentElement.lang || undefined).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      const seen = el.children.length ? '' : word(el.textContent || '');
      if (aria && seen && !word(aria).includes(seen)) mismatch.push([el, aria]);
    }
    add('controlNames', names.length ? 'fail' : 'pass', uniq(names), 'buttons, links and switches with no name: visually hidden text or aria-label that says the action ("Sepeti aç"), not the icon');
    const reach = mismatch.map(([el, aria]) => `${sel(el)}: aria-label "${aria.slice(0, 40)}" drops the visible words`);
    for (const el of document.querySelectorAll('body *')) {
      const tab = el.getAttribute('tabindex');
      if (tab > 0) reach.push(`${sel(el)}: tabindex="${tab}" jumps the queue; use 0 and fix the DOM order`);
      for (const a of ['aria-labelledby', 'aria-describedby']) for (const id of (el.getAttribute(a) || '').split(/\s+/)) if (id && !el.getRootNode().getElementById?.(id)) reach.push(`${sel(el)}: ${a} points at missing #${id}`);
      if (el.matches(CONTROL) && tab !== '-1' && !el.disabled && el.closest('[aria-hidden="true"]') && rendered(el)) reach.push(`${sel(el)}: Tab reaches it inside aria-hidden; make the wrapper inert`);
      // Tab stops twice for one thing, and Enter on a link inside a button runs both (Chrome, Safari's engine). A link in a <summary> stays out.
      const outer = el.matches(CONTROL) && tab !== '-1' && !el.disabled && shown(el) && el.parentElement.closest('a[href], button, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=menuitem]');
      if (outer) reach.push(`${sel(el)} sits inside ${sel(outer)}: ${outer.matches('a') && el.matches('button') ? 'style the link itself, without the button' : 'put them side by side'}`);
      // A pointer cursor that starts here, with no control around or inside it.
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
      const clicky = el.hasAttribute('onclick') || (getComputedStyle(el).cursor === 'pointer' && getComputedStyle(el.parentElement).cursor !== 'pointer');
      const fake = el.matches('[role=button], [role=link], [role=switch], [role=checkbox]') && !el.matches('a[href], button, input');
      if ((!clicky && !fake) || tab !== null || !shown(el) || el.matches('body, label, option, [role=option], [role=row]')) continue;
      if (!fake && (el.closest(`${CONTROL}, label, [tabindex]`) || el.querySelector(`${CONTROL}, label, [tabindex]`))) continue;
      reach.push(`${sel(el)}: ${fake ? `role="${el.getAttribute('role')}" without tabindex` : 'looks clickable'}, the keyboard can't reach it; use <button> or <a href>`);
    }
    add('keyboardReach', reach.length ? 'warn' : 'pass', uniq(reach), 'everything a mouse can press, Tab reaches; names match what is written (craft-baseline.md §2)');

    // Tables: figures line up only when right-aligned with tabular numerals.
    const nums = [];
    for (const t of [...document.querySelectorAll('table')].filter(shown)) {
      const rows = [...t.tBodies].flatMap((b) => [...b.rows]).filter(shown);
      if (rows.length < 3) continue;
      // A month grid counts days (28 29 30 31 1 2 3): dates, not quantities.
      const days = rows.filter((row) => { const n = [...row.cells].map((c) => +c.innerText.trim()); return n.length === 7 && n.filter((v, k) => k && (v === n[k - 1] + 1 || (v === 1 && n[k - 1] >= 28))).length >= 5; });
      if (days.length >= rows.length / 2) continue;
      const runs = (i) => { const n = rows.map((r) => +(r.cells[i]?.innerText.trim().match(/^\d{1,2}(?=\D|$)/)?.[0] ?? NaN)); return n.length > 2 && n.every((v, k) => !k || v === n[k - 1] + 1 || (v === 1 && n[k - 1] >= 28)); }; // 12 13 14 15 down a column: days
      for (let i = 0; i < rows[0].cells.length; i++) {
        const cells = rows.map((row) => row.cells[i]).filter(Boolean);
        // Quantities only: codes, phones, dates and times stay left-aligned.
        const qty = cells.filter((c) => /^[₺$€£%+\-−\s]*\d{1,3}([.,\s]\d{3})*([.,]\d{1,2})?\s*(₺|TL|%|\$|€)?$/.test(c.innerText.trim()));
        if (qty.length < 3 || qty.length < cells.length * 0.7) continue;
        if (runs(i)) continue;
        if (qty.some((c) => /^0\d/.test(c.innerText.trim())) || cells.some((c) => c.children.length > 1)) continue; // 06, 07: hours or codes; several figures in one cell: a list (a timetable)
        // The lowest heading row names the column (a group heading spans several). Days, slips and ids are names.
        const head = ([...(t.tHead?.rows || [])].at(-1)?.cells[i]?.innerText || '').trim();
        if (/^(#|no|sıra|sira|fiş|kod|id|tarih|gün|date|day|oca|şub|mar|nis|may|haz|tem|ağu|eyl|eki|kas|ara)\.?$/i.test(head)) continue;
        const cs = getComputedStyle(qty[0]), why = [];
        if (!/right|end/.test(cs.textAlign) && !(cs.direction === 'rtl')) why.push('not right-aligned');
        if (!/tabular/.test(cs.fontVariantNumeric) && !/tnum/.test(cs.fontFeatureSettings) && !/mono/i.test(cs.fontFamily)) why.push('no tabular-nums');
        if (why.length) nums.push(`column ${i + 1} (${(head || qty[0].innerText).trim().slice(0, 24)}): ${why.join(', ')}`);
      }
    }
    add('tableNumbers', nums.length ? 'warn' : 'pass', uniq(nums), 'quantities in tables: right-aligned, tabular-nums (panel-patterns.md §8)');

    // A locked send button over an empty form: what is missing? Not "Kaydet" with nothing changed, not a form being sent.
    const locked = [...document.querySelectorAll('button:disabled, input[type=submit]:disabled')].filter((b) => {
      if (!shown(b) || b.closest('fieldset:disabled, [aria-busy=true]')) return false;
      const says = (b.innerText || b.value || '').trim(), f = b.form, buys = /sepete (ekle|at)|satın al|sipariş (ver|et)|ödemeye geç|add to (cart|bag|basket)|buy now|checkout/i.test(says);
      const open = f && b.type === 'submit' && [...f.elements].some((x) => x !== b && x.matches('input:not([type=hidden], [type=submit], [type=button], [type=search]), select, textarea') && shown(x) && !x.disabled && (!x.validity.valid || (!x.value && x.matches('input, textarea'))));
      if (!(buys || open) || /\.\.\.|…$|tüken|kalmadı|dolu|bekle|sold out|out of stock/i.test(says)) return false;
      const told = (b.getAttribute('aria-describedby') || '').split(/\s+/).some((id) => id && document.getElementById(id)?.innerText.trim());
      const r = b.getBoundingClientRect(), near = [...(f || b.parentElement.parentElement || b.parentElement).querySelectorAll('p, small, span, output, div, li, [role=status], [role=alert]')].some((t) => {
        if (t.contains(b) || t.closest('label, button, a, legend, h1, h2, h3') || t.querySelector('input, select, textarea, button, p, div') || !shown(t)) return false;
        const q = t.getBoundingClientRect(); return t.innerText.trim().split(/\s+/).length > 1 && q.bottom > r.top - 60 && q.top < r.bottom + 60;
      });
      return !told && !near;
    });
    add('lockedButton', locked.length ? 'warn' : 'pass', locked.slice(0, MAX).map((b) => `${sel(b)} "${(b.innerText || b.value).trim().slice(0, 30)}" is locked and nothing beside it says why`), 'leave it open and name what is missing on the press, or write the reason beside it: "Önce beden seçin" (craft-baseline.md)');

    // A strip or table that goes on to the right, and nothing at its edge says so: phones draw no scrollbar until it moves.
    const quiet = innerWidth > 820 ? [] : [...document.querySelectorAll('div, ul, ol, nav, section, figure, table, p')].filter((s) => {
      const cs = getComputedStyle(s); if (!/auto|scroll/.test(cs.overflowX) || s.scrollWidth < s.clientWidth + 24 || s.clientWidth < 160 || Math.abs(s.scrollLeft) > 2 || cs.direction === 'rtl' || !shown(s) || s.closest('pre, code')) return false;
      const at = s.getBoundingClientRect(); if (at.right < 40 || at.left > innerWidth - 40) return false; // in a closed drawer
      for (let p = s, i = 0; p && i < 3; p = p.parentElement, i++) { const c = getComputedStyle(p); if ((c.maskImage || c.webkitMaskImage || 'none') !== 'none') return false; // faded
        for (const x of ['::before', '::after']) { const a = getComputedStyle(p, x); if (a.content !== 'none' && /gradient/.test(a.backgroundImage)) return false; } if (i < 2 && p !== document.body && /kaydır|sağa|swipe|scroll/i.test([...p.children].filter((k) => !k.contains(s) && k !== s).map((k) => k.innerText || k.ariaLabel || '').join(' ').slice(0, 400))) return false; }
      if (/gradient/.test(cs.backgroundImage) || s.parentElement.querySelector(':scope > button, :scope > div > button[aria-label]')) return false;
      const edge = Math.min(s.getBoundingClientRect().right, innerWidth), over = (r) => r.width > 2 && r.left < edge - 8 && r.right > edge + 2, across = document.createRange();
      const walk = document.createTreeWalker(s, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n, seen = 0;
      while ((n = walk.nextNode()) && seen++ < 1500) { // something cut in half at the edge is the cue: a letter, a picture, a card with a ground or a border. A line under the whole row isn't
        if (n.nodeType === 3) { if (!n.data.trim()) continue; across.selectNodeContents(n); if ([...across.getClientRects()].some(over)) return false; continue; }
        const r = n.getBoundingClientRect(); if (r.width >= s.scrollWidth - 48 || !over(r)) continue; const c = getComputedStyle(n);
        if (/^(IMG|SVG|VIDEO|CANVAS)$/i.test(n.tagName) || c.backgroundImage !== 'none' || !/^rgba\(.*, 0\)$|transparent/.test(c.backgroundColor) && c.backgroundColor !== cs.backgroundColor || parseFloat(c.borderLeftWidth) > 0 || c.boxShadow !== 'none') return false; }
      return true;
    });
    add('quietScroll', quiet.length ? 'warn' : 'pass', quiet.slice(0, MAX).map((s) => `${sel(s)} goes on for ${s.scrollWidth - s.clientWidth}px to the right and ends cleanly at the edge`), 'let a column or card be cut in half there (change its width), or fade the edge; phones show no scrollbar (panel-patterns.md §8)');

    // The page has long arrived and its first screen still says "Yükleniyor", turns a circle, or shows grey boxes.
    const seen = (e) => { const r = e.getBoundingClientRect(), w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return w > 0 && h > 0 && shown(e) ? w * h : 0; }, waiting = []; let grey = 0;
    for (const el of document.querySelectorAll('[class*="skeleton" i], [class*="shimmer" i], [class*="placeholder-glow"], [class*="animate-pulse"], [aria-busy="true"]')) if (!el.innerText?.trim() && !el.querySelector('img, video, canvas') && !el.parentElement.closest('[class*="skeleton" i], [class*="shimmer" i], [class*="animate-pulse"], [aria-busy="true"]')) grey += seen(el);
    if (grey > innerWidth * innerHeight * .04) waiting.push(`grey boxes on ${Math.round(grey / innerWidth / innerHeight * 100)} % of the first screen`);
    for (const el of document.querySelectorAll('body *')) { if (el.childElementCount || waiting.length >= MAX || el.closest('button, a, [role=button], select, template')) continue;
      if (/^(yükleniyor|yükleniyor lütfen bekleyin|lütfen bekleyin|loading|please wait)[\s.…]*$/i.test(el.textContent.trim()) && seen(el)) waiting.push(`"${el.textContent.trim().slice(0, 30)}" ${sel(el)}`); }
    for (const a of document.getAnimations?.() || []) { const el = a.effect?.target, k = a.effect?.getKeyframes?.() || []; if (!el || a.effect.pseudoElement || a.effect.getTiming().iterations !== Infinity || !/spin|load|preload|yukle/i.test(`${a.animationName || ''} ${el.className?.baseVal ?? el.className} ${el.id}`) || !k.some((f) => /rotate/.test(f.transform || f.rotate || '')) || el.closest('button, a, [role=button]')) continue; if (seen(el) > 200 && el.getBoundingClientRect().width < 200) waiting.push(`a circle that keeps turning: ${sel(el)}`); }
    add('stillLoading', waiting.length ? 'warn' : 'pass', uniq(waiting), 'what a visitor sees after seconds of waiting: put the first screen\'s text and picture into the HTML, load the rest after it');
    // "00 : 00 : 00", or the colons alone: the offer is over, or the script never came.
    const dead = [...document.querySelectorAll('body *')].filter((el) => { const t = el.innerText?.trim().replace(/\s+/g, ' ') || ''; if (!t || t.length > 90 || !shown(el)) return false; const g = t.match(/\d+/g) || [];
      return (g.length >= 3 && g.every((x) => !+x) && /:|gün|saat|dakika|day|hour|min/i.test(t) && !/[₺$€%]|TL/.test(t)) || /(kaldı|bitiyor|son|ends? in|left)\W*:\s*:\s*$/i.test(t); });
    add('deadCountdown', dead.length ? 'warn' : 'pass', uniq(dead.filter((el) => !dead.some((x) => x !== el && el.contains(x))).map((el) => `"${el.innerText.trim().replace(/\s+/g, ' ').slice(0, 50)}" ${sel(el)}`)), 'a countdown at zero: take the offer down on the server when it ends; better, write the day it ends');

    // Old-style figures: 3, 4, 5, 7, 9 hang below the line. Lovely in a novel, a wobble in a price or a phone number.
    const pen = document.createElement('canvas').getContext('2d'), hang = new Map();
    for (const el of document.querySelectorAll('body *')) { const t = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' '); if (!/(₺\s?\d|\d\s?(TL|₺)|(?:\+90|0)\s?\(?\d{3}\)?\s?\d{3})/.test(t) || !/[34579]/.test(t) || !shown(el)) continue;
      const c = getComputedStyle(el); if (/lining/.test(c.fontVariantNumeric) || /lnum/.test(c.fontFeatureSettings)) continue; const f = `${c.fontWeight} 100px ${c.fontFamily}`; if (hang.has(f)) continue;
      pen.font = f; const low = (s) => pen.measureText(s).actualBoundingBoxDescent; hang.set(f, low('7') - low('0') > 6 ? `"${t.trim().slice(0, 30)}" in ${c.fontFamily.split(',')[0]}` : ''); }
    const wobble = [...hang.values()].filter(Boolean);
    add('oldFigures', wobble.length ? 'warn' : 'pass', uniq(wobble), 'font-variant-numeric: lining-nums, with tabular-nums in columns; the font: shorthand resets it, so write it after');

    // "Kargo 120" at the end of a line, "TL" on the next: the number and its unit are one word.
    const torn = [], texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = texts.nextNode()) && torn.length < MAX;) {
      if (!/\d\s+\S/.test(n.data) || !shown(n.parentElement) || n.parentElement.closest('script, style, noscript, pre, code, textarea')) continue;
      for (const m of n.data.matchAll(/(?<![\d.,])(\d[\d.,]*)([ \t\r\n]+)(TL|₺|kg|gr|g|ml|cl|cm|mm|km|m²|m|dk|kW|°C)(?![\p{L}\d²])/gu)) { // a no-break space doesn't match
        const top = (at) => { const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 1); return r.getClientRects()[0]; }, a = top(m.index + m[1].length - 1), b = top(m.index + m[1].length + m[2].length);
        if (a && b && b.top > a.top + a.height * .6 && b.left < a.left) torn.push(`"${m[1]} ${m[3]}" ${sel(n.parentElement)}`);
      }
    }
    add('tornUnit', torn.length ? 'warn' : 'pass', uniq(torn), 'broken over two lines: a no-break space between number and unit (120&nbsp;TL), at every such place, since the line ends elsewhere on another screen');

    // A yes nobody gave: offers ticked beforehand, made a condition, or hidden in the box for the terms; and extras that cost money and are already in.
    const taken = [], OFFER = /(kampanya|ticari\s+(elektronik\s+)?ileti|bülten|tanıtım|fırsat|indirim|promosyon|pazarlama)/i, WANT = /(almak|gönder|bilgilendir|haberdar|izin|onay|istiyorum|kabul|ileti|e-?posta|sms|arama)/i, TERMS = /(aydınlatma|kvkk|kullanım koşul|üyelik sözleşme|mesafeli satış|gizlilik|şartlar)/i;
    for (const c of document.querySelectorAll('input[type=checkbox]')) { const t = ([...(c.labels || [])].map((l) => l.innerText).join(' ') || c.getAttribute('aria-label') || c.parentElement?.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 400), box = c.labels?.[0] || c; if (!t || !shown(box) || c.disabled) continue;
      const offer = OFFER.test(t) && WANT.test(t), says = `"${t.slice(0, 60)}"`;
      if (offer && TERMS.test(t)) taken.push(`${says}: offers and terms in one box`);
      else if (offer && c.defaultChecked) taken.push(`${says}: ticked beforehand`);
      else if (offer && c.required && c.form && [...c.form.elements].some((f) => /password|cc-|street|address/.test(`${f.type} ${f.autocomplete}`))) taken.push(`${says}: a condition for signing up or buying`);
      if (c.defaultChecked && /\+\s?(₺\s?\d|\d[\d.,]*\s?(₺|TL))/.test(t)) taken.push(`${says}: costs money and is already in`); }
    add('takenConsent', taken.length ? 'warn' : 'pass', uniq(taken), 'offers get a box of their own, empty and optional (in Turkey such a yes counts for nothing: recipes.md "A letter now and then"); a paid extra is added by the buyer');

    // Three columns kept on a phone: two words a line, eight lines high.
    const thin = vw > 600 ? [] : [...document.querySelectorAll('p, li, dd, td, div, span')].filter((e) => { if (e.childElementCount && !/^(P|LI|DD|TD)$/.test(e.tagName) || e.closest('table, svg, [aria-hidden="true"]')) return false; const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join(' '); if (own.length < 38 || !shown(e)) return false;
      const c = getComputedStyle(e), r = e.getBoundingClientRect(), px = parseFloat(c.fontSize), w = r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); return w > 20 && w < px * 8.5 && r.height > px * 4.5 && !/scroll|auto/.test(getComputedStyle(e.parentElement).overflowX); });
    add('thinColumns', thin.length ? 'warn' : 'pass', uniq(thin.slice(0, MAX).map((e) => `${sel(e)} "${e.innerText.trim().slice(0, 36)}": ${Math.round(e.getBoundingClientRect().width)}px wide, ${Math.round(e.getBoundingClientRect().height)}px high`)), 'one column on a phone, or two for labels of a word or two (mobile.md §1)');
    // Links set line under line with nothing between them: the thumb takes the neighbour. Links inside a sentence are another matter.
    const near = []; if (vw <= 600) for (const p of document.querySelectorAll('p, div, td, li, address, nav, footer')) { const l = [...p.children].filter((x) => x.matches('a[href]') && shown(x)); if (l.length < 2 || near.length >= MAX) continue;
      const words = [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('').replace(/[\s|·•,/-]+/g, ''); if (words) continue;
      for (let i = 1; i < l.length; i++) { const a = l[i - 1].getBoundingClientRect(), b = l[i].getBoundingClientRect(), gap = (b.top + b.bottom) / 2 - (a.top + a.bottom) / 2; if (gap > 4 && gap < 24 && a.left < b.right && b.left < a.right) { near.push(`"${l[i - 1].innerText.trim().slice(0, 20)}" and "${l[i].innerText.trim().slice(0, 20)}": ${Math.round(gap)}px from middle to middle`); break; } } }
    add('crowdedLinks', near.length ? 'warn' : 'pass', uniq(near), 'a list with display: block and padding: 44px a row, 24 at the very least');
    // The page itself is cut: height 100vh and overflow hidden on the box that holds everything. Not while a dialog locks it.
    const whole = document.body.innerText.length, cutOff = document.querySelector('dialog[open], [role=dialog]:not([hidden])') ? [] : [document.documentElement, document.body, ...document.querySelectorAll('main, #app, #root, #__next, .app, .wrapper, .page')].filter((e, i) => { const c = getComputedStyle(e); if (!/hidden|clip/.test(c.overflowY) || (i < 2 && e.scrollHeight <= innerHeight * 1.15)) return false;
      const high = i < 2 ? innerHeight : e.clientHeight; return high >= innerHeight * .5 && e.scrollHeight > high * 1.15 && e.innerText.length > whole * .5 && (i > 1 || document.scrollingElement.scrollHeight <= innerHeight * 1.02 || c.overflowY === 'hidden' && getComputedStyle(document.documentElement).overflowY !== 'visible'); });
    if (cutOff.length && [...document.querySelectorAll('body *')].some((e) => { if (getComputedStyle(e).position !== 'fixed' || !shown(e)) return false; const r = e.getBoundingClientRect(); return r.width >= vw * .9 && r.height >= innerHeight * .8; })) cutOff.length = 0; // a popup that doesn't call itself a dialog holds the page still
    add('cutPage', cutOff.length ? 'fail' : 'pass', uniq(cutOff.map((e) => `${sel(e)}: ${e.scrollHeight - (e.clientHeight || innerHeight)}px of the page can't be reached`)), 'min-height: 100dvh instead of height, and no overflow: hidden on the box that holds the page');

    // Dots that say something by colour alone: green paid, red not. A legend, a dot beside its word, a named one are fine.
    const dots = new Map();
    for (const d of document.querySelectorAll('tr span, tr i, tr div, tr b, li span, li i, li div, li b, [role=row] span, [role=row] i')) {
      if (d.childElementCount || d.textContent.trim() || d.ariaLabel || d.title || d.getAttribute('role') === 'img') continue;
      const r = d.getBoundingClientRect(); if (r.width < 5 || r.width > 22 || Math.abs(r.width - r.height) > 2 || !shown(d)) continue;
      const c = getComputedStyle(d), fill = c.backgroundColor; if (/, 0\)$|transparent/.test(fill) || c.backgroundImage !== 'none' || c.maskImage !== 'none' && c.maskImage) continue; // a picture or a cut shape is more than a colour
      const row = d.closest('tr, li, [role=row]'), at = `${sel(row.parentElement)} ${[...row.querySelectorAll('span, i, div, b')].indexOf(d)}`;
      const seen = `${Math.round(r.width)} ${c.borderRadius} ${c.borderTopWidth}`, cell = d.closest('td, th, [role=cell]') || row; if (!dots.has(at)) dots.set(at, []); dots.get(at).push({ d, fill, seen, word: cell.innerText.trim().replace(/\s+/g, ' ') });
    }
    const mute = [...dots.values()].filter((l) => { const fills = new Set(l.map((x) => x.fill)), words = (f) => new Set(l.filter((x) => x.fill === f).map((x) => x.word));
      if (l.length < 4 || fills.size < 2 || fills.size > 6 || new Set(l.map((x) => x.seen)).size > 1) return false; // a ring and a disc differ in shape too
      return [...fills].every((f) => words(f).size === 1 && words(f).has('')) || [...fills].some((f) => words(f).size > 1); }); // empty cells, or names beside the dot: the colour is all there is
    add('colourOnly', mute.length ? 'warn' : 'pass', mute.slice(0, MAX).map((l) => `${sel(l[0].d)}: ${l.length} dots in ${new Set(l.map((x) => x.fill)).size} colours, nothing else says what they mean`), 'a word beside it ("Ödedi", "3 gün geçti"), or a different shape and an aria-label: one man in twelve can\'t tell red from green (panel-patterns.md §8)');

    // "Toplam" under a column, and the column adds up to something else. Only where every row is there and every cell is a number.
    const wrong = [], number = (t) => { const s = t.replace(/[\s\u00a0\u202f]/g, '').replace(/[−–]/g, '-'); const m = /^(\(?)([+-]?)(?:₺|TL)?([+-]?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(?:₺|TL|adet|kg|lt?|m²|saat|gün)?\)?$/i.exec(s); return m ? (m[1] || m[2] === '-' || m[3] === '-' ? -1 : 1) * Number(`${m[4].replace(/\./g, '')}.${m[5] || 0}`) : null; };
    for (const t of document.querySelectorAll('table')) {
      if (!shown(t) || t.querySelector('table, tbody [colspan], tbody [rowspan]') || t.closest('[class*="paginat" i]') || /(\d+ (kayıt|satır|sonuç)(tan|dan|ten|den)|sayfa|daha fazla|tümünü (gör|göster)|ilk \d+|son \d+)/i.test((t.parentElement.innerText || '').replace(t.innerText, ''))) continue;
      const rows = [...t.rows].filter((r) => shown(r) && r.querySelector('td')), end = rows.at(-1); if (rows.length < 3 || !end || !/^(genel )?toplam\b/i.test(end.cells[0]?.innerText.trim())) continue;
      const body = rows.slice(0, -1); if (body.some((r) => /toplam/i.test(r.cells[0]?.innerText) || r.cells.length !== end.cells.length)) continue;
      for (let i = 1; i < end.cells.length; i++) { const says = number(end.cells[i].innerText), l = body.map((r) => number(r.cells[i].innerText)); if (says === null || l.includes(null)) continue;
        const sum = l.reduce((a, x) => a + x, 0); if (Math.abs(sum - says) > .005 * l.length + .001) wrong.push(`${sel(t)} "${(t.tHead?.rows[0]?.cells[i]?.innerText || `column ${i + 1}`).trim().slice(0, 24)}": the rows make ${sum.toLocaleString('tr')}, Toplam says ${says.toLocaleString('tr')}`); } }
    add('tableSum', wrong.length ? 'warn' : 'pass', uniq(wrong), 'one wrong sum and nobody trusts the rest; are rows missing, or is the total from another filter? Then say so beside it (panel-patterns.md §3b)');
    const bare1 = [...document.querySelectorAll('select:not(:disabled)')].filter((s) => shown(s) && [...s.options].filter((o) => o.value !== '' && !o.disabled && !/^(seçin(iz)?|seçiniz|lütfen seçin(iz)?|select|choose|-+)[\s.…]*$/i.test(o.text.trim())).length === 0);
    add('emptySelect', bare1.length ? 'warn' : 'pass', bare1.map((s) => `${sel(s)}: nothing to choose`), 'the list did not arrive, or waits for another field: disable it and say so ("Önce ili seçin")');

    // Headings over nothing: is it loading, broken, or is there really none?
    const bare = [...document.querySelectorAll('table')].filter((t) => shown(t) && t.tHead && t.querySelector('th') && !t.closest('[aria-busy=true]') && ![...t.tBodies].some((b) => b.textContent.trim() || b.querySelector('img, svg, input, progress')));
    add('emptyTable', bare.length ? 'warn' : 'pass', bare.map((t) => `${sel(t)} "${[...t.querySelectorAll('th')].slice(0, 3).map((h) => h.innerText.trim()).join(' | ').slice(0, 40)}": only headings`), 'say what is missing and offer the next step: "Bu hafta sipariş yok" (panel-patterns.md); aria-busy="true" while it loads');

    // A column that says the same in every row tells nothing; and on a phone, a table whose rows turned into label–value cards.
    const flat = [], tall = [];
    for (const t of document.querySelectorAll('table')) {
      const heads = [...([...(t.tHead?.rows || [])].at(-1)?.cells || [])];
      if (!shown(t) || heads.length < 3 || heads.some((h) => h.colSpan > 1)) continue;
      const rows = [...t.tBodies].flatMap((b) => [...b.rows]).filter((r) => shown(r) && r.cells.length === heads.length && ![...r.cells].some((c) => c.colSpan > 1 || c.rowSpan > 1));
      if (rows.length < 8) continue;
      heads.forEach((h, i) => {
        const cells = rows.map((r) => r.cells[i]), first = cells[0].textContent.trim(), name = h.textContent.trim();
        // Ticks compare plans, a day off belongs to a timetable, controls are actions.
        if (!first || !name || /^([✓✔✕✗×]|var|yok|evet|hayır|dahil|kapalı|yes|no)$/i.test(first) || cells.some((c) => c.textContent.trim() !== first || c.querySelector('a, button, input, select, img, svg, [role=button]'))) return;
        flat.push(`${sel(t)}: "${name.slice(0, 24)}" is "${first.slice(0, 24)}" in all ${rows.length} rows`);
      });
      const high = rows.map((r) => r.getBoundingClientRect().height).sort((a, b) => a - b)[rows.length >> 1];
      if (vw < 600 && high > 150 && getComputedStyle(rows[0].cells[1]).display !== 'table-cell') tall.push(`${sel(t)}: ${rows.length} rows of ${Math.round(high)}px, ${Math.round(rows.length * high / Math.min(innerHeight, document.documentElement.clientHeight))} screens to scroll`);
    }
    add('sameColumn', flat.length ? 'warn' : 'pass', uniq(flat), 'say it once above the table and drop the column (panel-patterns.md §8)');
    add('cardRows', tall.length ? 'warn' : 'pass', uniq(tall), 'two lines per row on a phone: name and deciding fact, then the rest without labels (panel-patterns.md §8)');

    // One id on two elements: whatever points at it reaches the first one only.
    const twice = new Map(), same = []; for (const el of document.querySelectorAll('[id]')) if (el.id && !el.closest('svg')) twice.set(el.id, [...(twice.get(el.id) || []), el]);
    const POINTS = { 'a label': (e) => [e.getAttribute('for')], 'a link': (e) => [(e.getAttribute('href') || '').replace(/^#/, '')], 'a button': (e) => [e.getAttribute('commandfor'), e.getAttribute('popovertarget')], 'a field': (e) => [e.getAttribute('form'), e.getAttribute('list')], 'an aria attribute': (e) => ['aria-labelledby', 'aria-describedby', 'aria-controls'].flatMap((a) => (e.getAttribute(a) || '').split(/\s+/)) };
    const SOME = { 'a label': 'label[for]', 'a link': 'a[href^="#"]', 'a button': '[commandfor], [popovertarget]', 'a field': '[form], [list]', 'an aria attribute': '[aria-labelledby], [aria-describedby], [aria-controls]' };
    for (const [id, list] of twice) { if (list.length < 2) continue; const by = Object.keys(SOME).find((k) => [...document.querySelectorAll(SOME[k])].some((e) => POINTS[k](e).includes(id)));
      if (by) same.push(`id="${id}" stands on ${list.length} elements (${list.slice(0, 2).map((e) => e.tagName.toLowerCase()).join(', ')}): ${by} pointing at it reaches only the first`); }
    add('sameId', same.length ? 'warn' : 'pass', uniq(same), 'every id once: number them in a loop (telefon-1, telefon-2)');

    // The generic dashboard: four or more equal tiles, each a short label and one figure.
    const tiles = [];
    for (const p of document.querySelectorAll('body *')) {
      if (p.children.length < 4) continue;
      const kids = [...p.children].filter(visible);
      if (kids.length < 4 || kids.length > 8 || p.closest('table, nav, header, footer, svg')) continue;
      const rs = kids.map((k) => k.getBoundingClientRect());
      const row = rs.filter((q) => Math.abs(q.top - rs[0].top) < 4 && Math.abs(q.width - rs[0].width) < 4 && q.height >= 64 && q.height <= 260);
      if (row.length < 4 || !kids.every((k) => { const x = k.innerText.trim(); return /\d/.test(x) && x.length < 90 && [...k.querySelectorAll('*'), k].some((e) => parseFloat(getComputedStyle(e).fontSize) >= 22 && /^[^\p{L}]*\d/u.test((e.innerText || '').trim())); })) continue;
      tiles.push(`${sel(p)}: ${row.length} equal figure tiles`);
    }
    add('aiStatTiles', tiles.length ? 'warn' : 'pass', uniq(tiles), 'a row of equal stat tiles fits any product: choose the shape from the operator’s decision (panel-patterns.md §1, §3)');

    // Charts without a name say nothing to a screen reader.
    const charts = [...document.querySelectorAll('canvas, svg')].filter((el) => {
      const q = el.getBoundingClientRect();
      if (!shown(el) || q.width < 200 || q.height < 100) return false;
      if (el.tagName !== 'CANVAS' && el.querySelectorAll('text').length < 3) return false; // illustration, logo
      if (/^(grafik|çizim|şekil|chart|graph|diagram|bar chart|line chart|image|resim)$/i.test(nameOf(el) || '')) return true; // a name that says nothing
      return !nameOf(el) && !el.querySelector?.(':scope > title') && !el.closest('figure')?.querySelector('figcaption, table') && !(el.closest('[role=img]') && nameOf(el.closest('[role=img]')));
    });
    add('chartNames', charts.length ? 'warn' : 'pass', uniq(charts.map((e) => sel(e))), 'charts: the takeaway as a caption or aria-label, plus a table view; decorative canvases need aria-hidden="true"');

    // Text under 12px.
    const tiny = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (tiny.length >= MAX) break;
      if (el.closest('sup, sub') || (el.closest('svg') && !/^(text|tspan)$/.test(el.tagName)) || ![...el.childNodes].some((n) => n.nodeType === 3 && /\p{L}{2}/u.test(n.textContent)) || !shown(el)) continue;
      // SVG text shrinks with its drawing: 17px in a 640-wide viewBox is 9px on a phone.
      const m = el.closest('svg') && el.getScreenCTM?.();
      const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * (m ? Math.hypot(m.a, m.b) : 1) * 10) / 10;
      if (px < 12) tiny.push(`${sel(el)} ${px}px`);
    }
    add('tinyText', tiny.length ? 'warn' : 'pass', tiny, 'nothing meant to be read under 12px');

    // A date typed by hand: the weekday that doesn't belong to it, or a day the month doesn't have. Without a year the last and the next one count.
    {
      const MONTHS = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'], WEEK = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'], bad = [];
      const day = 'pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar', date = `(?:(\\d{1,2}) (${MONTHS.join('|')})(?!\\p{L})(?: (\\d{4}))?|(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}))(?!\\d)`;
      const text = (document.body.innerText || '').replace(/\u00a0/g, ' ').toLocaleLowerCase('tr'), re = new RegExp(`(?<![\\p{L}\\d.])${date}`, 'gu');
      for (const m of text.matchAll(re)) {
        const d = +(m[1] ?? m[4]), at = m[2] ? MONTHS.indexOf(m[2]) : m[5] - 1, y = +(m[3] ?? m[6] ?? 0); if (!d || at < 0 || at > 11) continue;
        const has = new Date(Date.UTC(y || 2028, at + 1, 0)).getUTCDate(), name = (n) => new Date(n).toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' });
        if (d > has) { bad.push(`"${m[0]}": that month has ${has} days`); continue; }
        const near = [text.slice(0, m.index).match(new RegExp(`(?<!\\p{L})(${day})[ ,]{1,2}$`, 'u'))?.[1], text.slice(m.index + m[0].length).match(new RegExp(`^[ ,]{1,2}(${day})`, 'u'))?.[1]].filter(Boolean); if (!near.length) continue;
        // "… 12 Ocak, Çarşamba, 13 Ocak": between two dates a weekday may belong to either; enough to acquit, not to accuse
        const between = [new RegExp(`${date}[ ,]{1,2}(${day})[ ,]{1,2}$`, 'u').test(text.slice(0, m.index)), new RegExp(`^[ ,]{1,2}(${day})[ ,]{1,2}${date}`, 'u').test(text.slice(m.index + m[0].length))].filter(Boolean).length;
        const now = new Date(), years = y ? [y] : [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1], when = years.map((x) => Date.UTC(x, at, d)).sort((a, b) => Math.abs(a - now) - Math.abs(b - now)).slice(0, 2);
        if (between < near.length && !when.some((t) => near.includes(WEEK[new Date(t).getUTCDay()]))) bad.push(`"${m[0]}" is a ${name(when[0])}, the page says ${near.join(' / ')}`);
      }
      add('wrongDate', bad.length ? 'warn' : 'pass', uniq(bad), 'let Intl.DateTimeFormat write the weekday: a customer comes on the wrong day');
    }
    // A crossed-out price: lower than the price asked now, or a "%40" the two prices don't give. One old and one new price side by side, or silence.
    {
      const N = '\\d[\\d.,]*\\d|\\d', money = new RegExp(`(₺|€|\\$)\\s?(${N})|(${N})\\s?(₺|€|\\$|TL(?!\\p{L}))`, 'gu'), bad = [];
      const prices = (t) => [...t.matchAll(money)].map((m) => { const raw = m[2] ?? m[3], cents = raw.match(/[.,](\d{1,2})$/); return { text: m[0], sign: (m[1] ?? m[4]).replace('TL', '₺'), value: +(cents ? raw.slice(0, cents.index) : raw).replace(/[.,]/g, '') + (cents ? +cents[1].padEnd(2, '0') / 100 : 0) }; });
      for (const el of document.body.querySelectorAll('*')) {
        if (el.textContent.length > 60 || !/\d/.test(el.textContent) || !getComputedStyle(el).textDecorationLine.includes('line-through') || !shown(el)) continue;
        const struck = el.innerText.trim(), was = prices(struck); if (was.length !== 1) continue;
        let now, around = '';
        for (let box = el.parentElement, up = 0; box && box !== document.body && up < 5; box = box.parentElement, up++) {
          const t = box.innerText, at = t.indexOf(struck); if (at < 0 || t.length > 300) break;
          const rest = `${t.slice(0, at)} | ${t.slice(at + struck.length)}`, others = prices(rest); if (others.length > 1) break;
          if (others.length) { now = others[0]; around = rest; }
        }
        if (!now || now.sign !== was[0].sign || !was[0].value) continue;
        if (now.value >= was[0].value) { bad.push(`"${was[0].text}" is crossed out, but the price now is "${now.text}": not lower`); continue; }
        // instalments, coupons and "up to" have a sum of their own
        if (/taksit|aylık|\/\s?ay|sepette|kupon|kod|havale|varan|üye|ilk sipariş|\bek\b/iu.test(around)) continue;
        const said = [...around.matchAll(/[-−–]\s?%\s?(\d{1,2})(?!\d)|%\s?(\d{1,2})\s+indirim|indirim:?\s+%\s?(\d{1,2})(?!\d)/giu)].map((m) => +(m[1] ?? m[2] ?? m[3])), real = (1 - now.value / was[0].value) * 100;
        if (said.length === 1 && Math.abs(said[0] - real) > 1) bad.push(`"%${said[0]}" beside "${was[0].text}" and "${now.text}": that is %${Math.floor(real)}`);
      }
      add('wrongDiscount', bad.length ? 'warn' : 'pass', uniq(bad), 'count the percentage from the two prices, rounded down; the old one is the lowest of the ten days before (recipes.md "What customers say")');
    }
    // Turkish capitals: without lang="tr" CSS prints "IPTAL" for "iptal"; tight lines collide (İ, Ğ over Ş, Ç).
    const caps = [];
    const turkish = /[ğışİ]/.test(document.body.innerText) || /^tr/i.test(document.documentElement.lang);
    if (turkish) for (const el of document.body.querySelectorAll('*')) {
      if (caps.length >= MAX) break;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      if (own.length < 3 || !shown(el)) continue;
      const cs = getComputedStyle(el), up = cs.textTransform === 'uppercase';
      if (up && /i/.test(own) && !el.closest('[lang]')) caps.push(`${sel(el)}: uppercase without lang="tr"`);
      if ((up || (own.length > 6 && own === own.toLocaleUpperCase('tr') && /\p{Lu}/u.test(own))) && parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) < 1.2) {
        const range = document.createRange(); range.selectNodeContents(el);
        if (new Set([...range.getClientRects()].map((q) => Math.round(q.top))).size > 1) caps.push(`${sel(el)}: multi-line capitals at line-height ${(parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2)}`);
      }
    }
    // A tail (ç ş ğ g y) drawn into the dots of the line below (İ Ö Ü Ğ): compare the ink itself, not the line boxes.
    {
      const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), touch = [];
      for (const el of deep('h1, h2, h3, h4, p, blockquote, div, span, a, strong, li')) {
        if (touch.length >= MAX || !visible(el) || parseFloat(getComputedStyle(el).fontSize) < 28 || el.parentElement?.closest('h1, h2, h3, h4')) continue;
        if (!/^H[1-4]$/.test(el.tagName) && ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
        const marks = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walk.nextNode() && marks.length < 200) {
          const n = walk.currentNode, c = getComputedStyle(n.parentElement), size = parseFloat(c.fontSize); if (size < 28 || c.writingMode !== 'horizontal-tb' || !visible(n.parentElement)) continue;
          const font = `${c.fontStyle} ${c.fontWeight} ${size}px ${c.fontFamily}`; pen.font = font; let at = 0;
          for (const ch of n.data) {
            const range = document.createRange(); range.setStart(n, at); range.setEnd(n, at += ch.length); if (!ch.trim()) continue;
            const q = range.getClientRects()[0], shown = c.textTransform === 'uppercase' ? ch.toLocaleUpperCase(n.parentElement.closest('[lang]')?.lang || 'en') : ch, m = pen.measureText(shown);
            if (!q || Math.abs(q.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) > size * 0.15) continue; // scaled, or a face the canvas doesn't have
            const base = q.top + m.fontBoundingBoxAscent; marks.push({ ch: shown, font, size, x: q.left, base, l: q.left - m.actualBoundingBoxLeft, r: q.left + m.actualBoundingBoxRight, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent });
          }
        }
        const inked = (a, b) => { // both glyphs drawn where they stand: is any pixel painted by both?
          const x = Math.max(a.l, b.l), y = b.t, w = Math.ceil(Math.min(a.r, b.r) - x), h = Math.ceil(a.b - b.t); if (w < 1 || h < 1 || w > 400 || h > 400) return false;
          const px = [a, b].map((g) => { pen.canvas.width = w; pen.canvas.height = h; pen.font = g.font; pen.fillText(g.ch, g.x - x, g.base - y); return pen.getImageData(0, 0, w, h).data; });
          let n = 0; for (let i = 3; i < px[0].length; i += 4) if (px[0][i] > 127 && px[1][i] > 127) n++; return n > 2;
        };
        const pair = marks.flatMap((a) => marks.filter((b) => b.base - a.base > a.size * 0.4 && b.base - a.base < a.size * 2 && a.b > b.t && a.r > b.l && a.l < b.r).map((b) => [a, b])).find(([a, b]) => inked(a, b));
        if (pair) touch.push(`${sel(el)}: "${pair[0].ch}" touches "${pair[1].ch}" on the line below, line-height ${(parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize)).toFixed(2)}`);
      }
      add('linesTouch', touch.length ? 'warn' : 'pass', uniq(touch), 'a line with İ Ö Ü Ğ under ç ş ğ g needs about 1.15 to 1.2, some faces 1.3; or break the line elsewhere');
    }
    add('turkishCaps', caps.length ? 'warn' : 'pass', uniq(caps), 'lang="tr" on <html> (brand names: <span lang="en">), and line-height ≥ 1.2 for multi-line capitals');

    // Turkish that reads translated or bureaucratic (copy.md §8).
    const stiff = [];
    if (turkish) {
      const text = document.body.innerText;
      for (const [re, why] of [
        [/\bbaşarıyla\b[^\n.]{0,30}/giu, 'drop "başarıyla"'],
        [/[^\s]+m[ae]kt[ae]d[ıi]r[^\s]*/giu, 'plain verb instead of -maktadır'],
        [/\bgerçekleştir[^\s]*/giu, 'use the real verb'],
        [/(?<![\d.,:/'’])\b\d+[^\S\n]+(sipariş|ürün|müşteri|mağaza|kullanıcı|gün|kişi|kayıt|mesaj|dosya|fatura|yorum|sonuç|bildirim|randevu|oda|gece|hafta|ay|saat|dakika|koltuk|paket|şube|proje|gönderi|adım|seçenek|fotoğraf|soru|öğrenci|çalışan|üye|araç|ülke|şehir)l[ae]r(?!\p{L})/giu, 'singular after a number'],
        [/lütfen[^\n.!?]{0,50}(giriniz|seçiniz|doldurunuz)(?!\p{L})/giu, 'the label is enough, or say what is missing'],
        [/(?<!\p{L})tarafımızca[^\n.]{0,30}/giu, 'say "we": Hazırlıyoruz'],
        [/(?<!\p{L})emin misiniz\s*\?/giu, 'name what happens: "Fatura silinsin mi?"'],
        [/(?<!\p{L})daha fazla (öğren(in)?|bilgi edin(in)?)(?!\p{L})/giu, 'say what is behind the link'],
        [/\p{L}{2,}[ \t]+[,;!?](?=\s|$)|\p{L}{2,}[ \t]+\.(?=\s|$)/gu, 'no space before the mark'],
        [/\p{L}+[`´]\p{L}+/gu, 'the apostrophe is ’ (or \')'],
        // Written for another country: a library's default, or toLocaleString() without 'tr'.
        [/(?:₺\s?\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|(?<![\d.,])\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?\s?(?:₺|TL(?!\p{L})))(?!\d)/gu, 'thousands with a dot, kuruş with a comma: ₺1.250,00'],
        [/(?:₺\s?\d+\.\d{2}|(?<![\d.,])\d+\.\d{2}\s?(?:₺|TL(?!\p{L})))(?![\d.,])/gu, 'kuruş with a comma: ₺12,50'],
        [/(?<![\d/])(?:0?[1-9]|1[0-2])\/(?:1[3-9]|2\d|3[01])\/(?:19|20)\d\d(?!\d)/g, 'month before day: 30.12.2026'],
        [/(?<![\d.,%])\d+(?:[.,]\d+)?\s?%(?![\d\p{L}])/gu, 'the sign stands in front: %20'],
        [/(?<!\d)\d{1,2}[:.]\d\d\s?(?:AM|PM)(?!\p{L})/gu, 'a 24-hour clock: 18:00'],
        [/(?<!\p{L})(ve|ile|veya|olarak|bu) \1(?!\p{L})/giu, 'written twice'],
      ]) for (const m of text.match(re) || []) stiff.push(`"${m.trim().slice(0, 48)}": ${why}`);
      for (const a of document.querySelectorAll('a[href]')) if (/^(buraya|buradan|burası|bura|tıkla|tıklayın|tıklayınız|(lütfen )?buraya tıklayın(ız)?)[.…]?$/i.test(a.textContent.trim()) && shown(a)) stiff.push(`"${a.textContent.trim()}": the link's own words say where it leads: "Fiyat listesi"`);
      // A component's own English: only where the whole text is such a phrase, so names and quotes pass.
      const left = /^(submit|cancel|save( changes)?|delete|edit|close|next|previous|prev|search( here)?|loading|no data( available)?|no results?( found)?|no records found|select( an? option)?|choose file|showing \d+ (to|-) \d+ of \d+( entries| results)?|(log|sign) ?(in|out|up)|read more|learn more|view all|show more|add to cart|required|this field is required|(next|previous) (slide|page|month)|toggle (navigation|menu)|(open|close) menu|((main|primary|tool|footer|user|mobile) )?(navigation|menu)( button)?|link|button|image|dialog|breadcrumbs?|pagination|carousel|go to slide \d+|skip to (main )?content|rows per page:?|clear( all)?|apply|back to top)[.…!]*$/i;
      const foreign = (e) => e.closest('[lang]:not([lang^="tr"]), [translate="no"], .notranslate, code, pre, kbd');
      for (const e of document.querySelectorAll('button, a, th, td, p, span, label, li, div, option, h1, h2, h3, h4, input, textarea, [aria-label]')) { if (foreign(e)) continue;
        for (const [t, seen] of [[e.children.length ? '' : e.textContent, true], [e.placeholder, true], [e.matches('input[type=submit], input[type=button]') ? e.value : '', true], [e.getAttribute('aria-label'), false]]) if (t && left.test(t.trim()) && (e.tagName === 'OPTION' ? shown(e.parentElement) : visible(e))) stiff.push(`"${t.trim().slice(0, 48)}": left in English${seen ? '' : ' for screen readers'}`); }
    }
    // One way to write money, one way to speak to the reader. Quotes, reviews and other languages speak for themselves.
    const kinds = new Map(), spoke = { sen: [], siz: [] };
    if (turkish) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) {
      const p = n.parentElement, t = n.data; if (!/\p{L}|₺/u.test(t) || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|TITLE)$/.test(p.tagName) || !shown(p) || p.closest('blockquote, q, cite, svg, [lang]:not([lang^="tr"]), [class*="review" i], [class*="testimonial" i], [class*="yorum" i], [class*="quote" i]')) continue;
      for (const [k, re] of [['₺350', /₺\s?\d[\d.,]*/g], ['350₺', /(?<![₺\d.,]\s?)\d[\d.,]*\s?₺(?!\s?\d)/g], ['350 TL', /\d[\d.,]*\s?TL(?!\p{L})/gu]]) for (const m of t.match(re) || []) if (!kinds.has(k)) kinds.set(k, m.trim());
      const plain = t.replace(/["“”„«»][^"“”„«»]*["“”„«»]/g, ' ');
      spoke.sen.push(...plain.match(/(?<!\p{L})(sen|senin|sana|seni|senden|seninle)(?!\p{L})|(?<!\p{L})\p{L}+(?:yor|bilir|bılır|acak|ecek|m[ae]z)s[ıiuü]n(?!\p{L})/giu) || []); spoke.siz.push(...plain.match(/(?<!\p{L})(siz|sizin|size|sizi|sizden|sizinle)(?!\p{L})|(?<!\p{L})\p{L}+[ıiuü]n[ıiuü]z(?:[ıiuüae]|d[ae]n?|[ıiuü]n|[ae])?(?!\p{L})/giu) || []); } }
    // The same for figures a panel is full of: dates in digits, phone numbers.
    const day = new Map(), call = new Map(), screen = turkish ? document.body.innerText : '';
    for (const [k, re] of [['.', /(?<![\d.])\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})(?![\d.])/g], ['-', /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/g], ['/', /(?<![\d/])\d{1,2}\/\d{1,2}\/(?:\d{4}|\d{2})(?![\d/])/g]]) { const m = screen.match(re); if (m) day.set(k, m[0]); }
    for (const m of screen.match(/(?<![\d+])(?:\+90[ ]?|0)\(?5\d{2}\)?[ .-]?\d{3}[ .-]?\d{2}[ .-]?\d{2}(?!\d)/g) || []) { const k = m.replace(/\d/g, '9').replace(/^\+99/, '+90'); if (!call.has(k)) call.set(k, m); }
    const both = spoke.sen.length && spoke.siz.length > 1 ? [`"${uniq(spoke.sen).slice(0, 3).join('", "')}" and "${uniq(spoke.siz).slice(0, 3).join('", "')}": sen and siz on one page`] : [];
    add('oneVoice', kinds.size > 1 || both.length || day.size > 1 || call.size > 1 ? 'warn' : 'pass', [...(day.size > 1 ? [`dates written ${day.size} ways: ${[...day.values()].join(', ')}`] : []), ...(call.size > 1 ? [`phone numbers written ${call.size} ways: ${[...call.values()].slice(0, 3).join(', ')}`] : []), ...(kinds.size > 1 ? [`money written ${kinds.size} ways: ${[...kinds.values()].map((x) => `"${x}"`).join(', ')}`] : []), ...both], 'choose one and keep it: ₺350 or 350 TL, 12.01.2027, 0555 000 00 00, sen or siz (copy.md)');
    // Justified without hyphenation (browsers have none for Turkish): rivers of white in every narrow column.
    const even = [...document.querySelectorAll('p, li, dd, td, div')].filter((e) => { if (getComputedStyle(e).textAlign !== 'justify' || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 60) || !shown(e)) return false; const r = e.getBoundingClientRect(); return r.width < 640 && r.height > parseFloat(getComputedStyle(e).fontSize) * 3.6; });
    if (turkish) add('justified', even.length ? 'warn' : 'pass', uniq(even.slice(0, MAX).map((e) => `${sel(e)} "${e.innerText.trim().slice(0, 40)}"`)), 'text-align: left; browsers don\'t hyphenate Turkish, so the gaps between words grow');
    add('turkishCopy', stiff.length ? 'warn' : 'pass', uniq(stiff), 'phrases that sound translated; legal text may keep them');
    // The ending after a number follows its last spoken word: 14'te, 10:40'ta, 13:20'de. A template that prints one ending for all gets most of them wrong.
    const endings = [];
    if (turkish) {
      const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
      const spoken = (n) => (n === 0 ? 'sıfır' : n % 10 ? ones[n % 10] : n % 100 ? tens[(n % 100) / 10] : n % 1000 ? 'yüz' : n % 1e6 ? 'bin' : n % 1e9 ? 'milyon' : 'milyar');
      const written = document.body.innerText || '', last = (w) => [...w].filter((c) => 'aeıioöuü'.includes(c)).at(-1), ending = (w, had) => { const v = last(w), o = 'aıou'.includes(v) ? 'a' : 'e';
        return /^[dt]/.test(had) ? ('çfhkpsşt'.includes(w.at(-1)) ? 't' : 'd') + o + (had.endsWith('n') ? 'n' : '') : (v === w.at(-1) ? 'y' : '') + o; };
      for (const m of written.matchAll(/(?<![\p{L}\d.,:/₺-])(\d{1,2}[:.]\d{2}|\d{1,3}(?:\.\d{3})+|\d+)['’]([dt][ae]n?|y?[ae])(?![\p{L}])/gu)) {
        const t = m[1].match(/^(\d{1,2})[:.](\d{2})$/), w = spoken(t ? +t[2] || +t[1] : +m[1].replace(/\./g, '')), want = ending(w, m[2]);
        if (m[2] !== want) endings.push(`${m[0]} → ${m[1]}'${want}`);
      }
      // Money, units and dates are read out: ₺48.600'ya (lira), 45 cm'ye (santimetre), 15 Ocak'ta. No apostrophe after a raised figure: 120 m²den.
      const read = { '₺': 'lira', TL: 'tele', cm: 'santimetre', mm: 'milimetre', km: 'kilometre', 'm²': 'metrekare', 'm³': 'metreküp', kg: 'kilogram', dk: 'dakika', kW: 'kilovat', '°C': 'derece' };
      for (const m of written.matchAll(/(₺\s?[\d.,]*\d|(?<![\p{L}\d.,])[\d.,]*\d\s?(TL|₺|cm|mm|km|m²|m³|kg|dk|kW|°C|Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık))(['’]?)([dt][ae]n?|y?[ae])(?![\p{L}])/gu)) {
        const raised = /[²³]$/.test(m[1]); if (!m[3] && !raised) continue;
        const unit = m[2] ?? '₺', want = ending(read[unit] ?? unit.toLocaleLowerCase('tr'), m[4]), right = `${m[1]}${raised ? '' : "'"}${want}`; if (m[4] !== want || (raised && m[3])) endings.push(`${m[0]} → ${right}`);
      }
      for (const m of written.matchAll(/(\p{Lu}\p{L}+ (?:Caddesi|Sokağı|Bulvarı|Mahallesi|Meydanı|Çarşısı))['’](?:([dt])([ae]n?)|y([ae]))(?![\p{L}])/gu)) endings.push(`${m[0]} → ${m[1]}'n${m[2] ? 'd' + m[3] : m[4]}`);
    }
    add('turkishEndings', endings.length ? 'warn' : 'pass', uniq(endings), 'the ending after a number follows how it is read (copy.md §7 has a function for computed numbers)');

    // Rules of the trade in Turkey that a page breaks without anybody noticing: doctors (Resmî Gazete 33075, Nov 2025), restaurants (33153, Jan 2026). Signs, not verdicts.
    const trade = [];
    if (turkish && !app) {
      const all = document.body.innerText || '', low = all.toLocaleLowerCase('tr'), top = `${document.title} ${document.querySelector('h1')?.innerText ?? ''} ${document.querySelector('header')?.innerText ?? ''}`.toLocaleLowerCase('tr'), kinds = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(' ');
      const quote = (re) => { const m = low.match(re); return m && `"${all.slice(Math.max(0, m.index - 12), m.index + m[0].length + 14).replace(/\s+/g, ' ').trim()}"`; };
      const doctor = /"(Physician|MedicalClinic|Dentist|Hospital|MedicalBusiness)"/.test(kinds) || /(op|uzm|prof|doç)\.? ?dr\.|muayenehane|diş kliniği|diş hekim|poliklini|tıp merkezi/.test(top);
      if (doctor) {
        for (const [re, why] of [[/(₺ ?\d|\d ?(₺|tl(?!\p{L})))/u, 'a price'], [/indirim|kampanya|hediye çeki|çekiliş/, 'a discount, campaign or gift'], [/hasta(larımız(ın)?|ların?) (ne di|yorum|görüş|teşekkür)|hasta yorumları|mutlu hasta|(4|5)[.,]\d ?(\/ ?5|yıldız)/, "patients' praise or a rating"]]) { const q = quote(re); if (q) trade.push(`doctor's site, ${why}: ${q}`); }
        if (!/son güncelle|güncellenme tarihi/.test(low)) trade.push("doctor's site: no date of the last update"); if (!/editör/.test(low)) trade.push("doctor's site: no editor to write to");
      }
      const food = new Set(low.match(/(?<!\p{L})(menü|mutfa|yemek|lezzet|porsiyon|çorba|kebap|balık|meze|tatlı|kahvaltı|kahve|sofra|şef|rezervasyon)/gu)).size; // many restaurants call themselves only by their name: on 15 real home pages 9 were known by title or data, 12 with such words, and none of 23 firms of other trades
      const extra = food > 1 || /"(Restaurant|CafeOrCoffeeShop|Bakery|FoodEstablishment|BarOrPub)"/.test(kinds) || /lokanta|restoran|restaurant|kafe|cafe|menü|pastane|meyhane|ocakbaşı/.test(top) ? quote(/(servis|masa) (ücreti|bedeli)[^.\n]{0,40}|kuver[^.\n]{0,40}/) : quote(/kuver[^.\n]{0,40}/);
      if (extra && !/alınma|yoktur|yok\b|almıyoruz|dahil/i.test(extra)) trade.push(`restaurant, a charge beside the prices: ${extra}`);
    }
    // Selling online to consumers (Resmî Gazete 32909, since Jan 2026): sentences that stood on many shops and are wrong now.
    if (turkish && !app) {
      const all = document.body.innerText || '', low = all.toLocaleLowerCase('tr'), shop = /sepet|satın al|mesafeli satış|kargo/.test(low), at = (m) => `"${all.slice(m.index, m.index + m[0].length).replace(/\s+/g, ' ').trim().slice(0, 90)}"`;
      if (shop) {
        const who = '(alıcı|müşteri|tüketici|size |sizin|sizden|siz |tarafınız)', cost = '(kargo|gönderi|nakliye)[^.!?\n]{0,30}', back = '(iade|cayma|geri gönder)'; // an exchange is the shop's own offer: not asked about
        const pays = low.match(new RegExp(`${back}[^.!?\n]{0,70}${cost}${who}[^.!?\n]{0,24}(ait|öde|karşıla)[^.!?\n]{0,14}`)) || low.match(new RegExp(`${cost}${who}[^.!?\n]{0,14}ait[^.!?\n]{0,40}${back}`)) || low.match(new RegExp(`${back}[^.!?\n]{0,12}${cost}[^.!?\n]{0,25}(düşül|kesil|mahsup)[^.!?\n]{0,8}`));
        if (pays && !/ait değil|ödemez|ücretsiz|alınmaz|satıcı|bizden|firmamız|değişim/.test(low.slice(Math.max(0, pays.index - 12), pays.index + pays[0].length + 12))) trade.push(`shop, the customer is told to pay the way back: ${at(pays)}`);
        for (const m of [...low.matchAll(/(\d{1,2}) ?(iş )?gün(lük)?( içinde| içerisinde)?[^.!?\n]{0,28}(iade (ed|hakk|süre)|cayma|geri gönder)/g), ...low.matchAll(/(?:cayma hakk|iade süre)[^.!?\n\d]{0,24}(\d{1,2}) ?(iş )?gün/g)]) if (+m[1] < 14 && !/para|ücret|tutar|bede|ödeme|hesab|kart/.test(low.slice(Math.max(0, m.index - 40), m.index + m[0].length + 25))) { trade.push(`shop, fewer than 14 days to send back: ${at(m)}`); break; }
      }
    }
    add('tradeRules', trade.length ? 'warn' : 'pass', trade, "rules of the trade in Turkey: sectors/womens-health.md §4 for doctors, recipes.md \"Menu and price list\" for restaurants, \"Sending something back\" for shops. Not legal advice; the owner's lawyer decides");

    // position: fixed inside a transformed (or filtered, contained) ancestor scrolls with the page. The list was measured in Chrome and Safari's engine;
    // container-type doesn't trap. A popover (closed ones compute to fixed too) and a modal dialog open in the top layer, free of their ancestors.
    const stuck = [], topLayer = '[popover], :modal, dialog:not([open])';
    for (const el of document.body.querySelectorAll('*')) {
      if (getComputedStyle(el).position !== 'fixed' || el.matches(topLayer)) continue;
      for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.position === 'fixed' || p.matches(topLayer)) break; // moves with a fixed parent: fine
        if (cs.display === 'inline' || cs.display === 'contents') continue; // none of these apply to it
        if (cs.transform !== 'none' || cs.translate !== 'none' || cs.scale !== 'none' || cs.rotate !== 'none' || cs.filter !== 'none' || (cs.backdropFilter || 'none') !== 'none' || cs.perspective !== 'none' || /paint|layout|strict|content/.test(cs.contain) || cs.contentVisibility === 'auto' || cs.transformStyle === 'preserve-3d' || (cs.offsetPath || 'none') !== 'none' || /transform|translate|scale|rotate|filter|perspective/.test(cs.willChange)) { stuck.push(`${sel(el)} inside ${sel(p)}`); break; }
      }
    }
    add('fixedInTransform', stuck.length ? 'warn' : 'pass', uniq(stuck), 'the ancestor becomes the containing block, so the bar scrolls away: move it out of that wrapper');

    // position: sticky that never sticks: held by a box that doesn't scroll, or with no room to travel.
    const loose = [], viewportBox = getComputedStyle(document.documentElement).overflowY === 'visible' ? document.body : document.documentElement; // whose overflow the window takes over
    for (const el of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'sticky' || !shown(el)) continue;
      const top = cs.top !== 'auto', side = cs.left !== 'auto' || cs.right !== 'auto';
      if (!top) { if (!side && cs.bottom === 'auto') loose.push(`${sel(el)}: no top, bottom or left set`); continue; }
      let box = el.parentElement;
      while (box && box !== document.documentElement && (box === viewportBox || !/auto|scroll|hidden/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      const held = box && box !== document.documentElement;
      if (held) { // the box is taller than the window, so the page scrolls and the box doesn't
        if (box.scrollHeight <= box.clientHeight + 1 && box.clientHeight > innerHeight) loose.push(`${sel(el)}: held by ${sel(box)} (overflow ${getComputedStyle(box).overflowY}), which doesn't scroll`);
        continue;
      }
      // A grid or flex row stretches the column to the full height of the row.
      const p = el.parentElement, pc = getComputedStyle(p), h = el.getBoundingClientRect().height;
      if (!/grid|flex/.test(pc.display) || h <= innerHeight || h < p.clientHeight - parseFloat(pc.paddingTop) - parseFloat(pc.paddingBottom) - 2 || el.querySelector('*') === null) continue;
      const end = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().bottom)) - el.getBoundingClientRect().top;
      if (end < h * 0.7 && ![...el.querySelectorAll('*')].some((c) => getComputedStyle(c).position === 'sticky')) loose.push(`${sel(el)}: stretched to the whole row (${Math.round(h)}px for ${Math.round(end)}px of content), add align-self: start`);
    }
    add('stickyStuck', loose.length ? 'warn' : 'pass', uniq(loose), 'sticky that never sticks: overflow: clip instead of hidden on the ancestor, align-self: start in a grid or flex row');

    // Shortened names that read the same: the "…" took the part that tells two records apart.
    const cutNames = new Map();
    for (const el of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(el), lines = cs.webkitLineClamp !== 'none';
      if (!(lines ? el.scrollHeight > el.clientHeight + 1 : cs.textOverflow === 'ellipsis' && cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) || !shown(el)) continue;
      const full = el.textContent.trim().replace(/\s+/g, ' '), q = el.getBoundingClientRect(), range = document.createRange();
      if (full.length > 400) continue;
      const end = q.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth) - (lines ? 0 : parseFloat(cs.fontSize) * 0.8), low = q.bottom - parseFloat(cs.paddingBottom) + 1;
      let seen = '';
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) for (let i = 0; i < n.length; i++) {
        range.setStart(n, i); range.setEnd(n, i + 1);
        const c = range.getBoundingClientRect();
        if (c.width && (lines ? c.bottom <= low : c.right <= end)) seen += n.data[i];
      }
      seen = seen.trim().replace(/\s+/g, ' ');
      if (seen.length < 3) continue;
      const key = `${el.tagName}.${el.className}|${seen}`;
      if (!cutNames.has(key)) cutNames.set(key, { el, seen, fulls: new Set() });
      cutNames.get(key).fulls.add(full);
    }
    const alike = [...cutNames.values()].filter((c) => c.fulls.size > 1);
    add('cutAlike', alike.length ? 'warn' : 'pass', alike.map(({ el, seen, fulls }) => `${sel(el)}: ${fulls.size} different texts all read "${seen.slice(-40)}…"`), 'keep the part that differs in view: a second line, or a fixed tail (panel-patterns.md §8)');

    // Line clamp that leaks: a stretched or padded box shows the lines after the "…"; a control cut away still takes Tab.
    const leaks = [];
    for (const el of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(el), max = parseInt(cs.webkitLineClamp, 10);
      if (!max || !/box|flow-root/.test(cs.display) || cs.overflowY === 'visible' || el.scrollTop || !shown(el)) continue;
      const q = el.getBoundingClientRect(), floor = q.bottom - parseFloat(cs.borderBottomWidth), range = document.createRange(), rows = [];
      range.selectNodeContents(el);
      for (const r of [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).sort((x, y) => x.top - y.top)) {
        const row = rows.at(-1); // two pieces of one line share most of their height
        if (row && r.top < row.top + row.height / 2) continue;
        rows.push(r);
      }
      const extra = rows[max];
      if (extra && floor - extra.top > extra.height * 0.35) leaks.push(`${sel(el)}: text goes on under the "…" of line ${max} (${el.clientHeight}px box)`);
      const lost = [...el.querySelectorAll('a[href], button, input, [tabindex="0"]')].find((c) => { const r = c.getBoundingClientRect(); return r.height && r.top >= floor - 2; });
      if (lost) leaks.push(`${sel(el)}: ${sel(lost)} is cut away but still takes Tab, which scrolls the text off its first line`);
    }
    add('clampBroken', leaks.length ? 'warn' : 'pass', uniq(leaks), 'clamp a bare inner element: padding, stretch and links belong to the box around it (craft-baseline.md §2, "Room for text")');

    // A table wider than a box that hides the rest: on a phone the price column is gone and nothing says so.
    // One being moved by script or animation is left alone. Other cut text: probe.mjs `textCut`.
    const gone = [];
    for (const t of document.body.querySelectorAll('table')) {
      if (!shown(t)) continue;
      let box = t, moved = false;
      for (; box; box = box.parentElement) { const c = getComputedStyle(box); if (c.transform !== 'none' || c.translate !== 'none' || c.animationName !== 'none') moved = true; if (c.overflowX !== 'visible') break; }
      if (!box || box === t || moved || !/hidden|clip/.test(getComputedStyle(box).overflowX)) continue;
      const edge = Math.min(vw, box.getBoundingClientRect().right), range = document.createRange();
      const end = (c) => { range.selectNodeContents(c); return range.getBoundingClientRect().right; };
      const cell = [...t.querySelectorAll('th, td')].filter((c) => c.innerText.trim()).find((c) => end(c) > edge + 4);
      if (cell) gone.push(`${sel(t.id || t.className ? t : box)}: ${sel(cell)} ends ${Math.round(end(cell) - edge)}px past the edge and nothing scrolls there`);
    }
    add('tableCut', gone.length ? 'warn' : 'pass', uniq(gone), 'overflow-x: auto and tabindex="0" on the box, or stack the rows on a phone (mobile.md)');

    // Tab against the eye: order, *-reverse or grid placement moved a part, the keyboard still follows the source.
    const backwards = [], unwrap = (box) => [...box.children].flatMap((c) => (getComputedStyle(c).display === 'contents' ? unwrap(c) : [c]));
    for (const box of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(box);
      if (!/flex|grid/.test(cs.display) || box.childElementCount < 2 || box.childElementCount > 80 || !shown(box)) continue;
      const parts = [];
      for (const c of unwrap(box)) {
        if (/absolute|fixed|sticky/.test(getComputedStyle(c).position)) continue; // closing crosses, bars
        const stop = [c, ...c.querySelectorAll(CONTROL)].find((e) => e.matches(CONTROL) && e.getAttribute('tabindex') !== '-1' && !e.disabled && rendered(e));
        if (stop) parts.push({ stop, r: c.getBoundingClientRect() });
      }
      find: for (let i = 1; i < parts.length; i++) for (let k = 0; k < i; k++) {
        const a = parts[k].r, b = parts[i].r, share = (lo, hi, w) => Math.min(a[hi], b[hi]) - Math.max(a[lo], b[lo]) > Math.min(a[w], b[w]) / 2;
        const up = b.bottom <= a.top + 1 && share('left', 'right', 'width');
        const back = (cs.direction === 'rtl' ? b.left >= a.right - 1 : b.right <= a.left + 1) && share('top', 'bottom', 'height');
        if (!up && !back) continue;
        backwards.push(`${sel(box)}: Tab goes ${up ? 'up' : 'back'} from ${sel(parts[k].stop)} to ${sel(parts[i].stop)}`);
        break find;
      }
    }
    add('tabOrder', backwards.length ? 'warn' : 'pass', uniq(backwards), 'write the HTML in the order the eye reads; order, row-reverse and grid placement move only the picture (mobile.md §1)');

    // Fixed bars on a phone: how much of the screen is left to read.
    if (vw <= 480) {
      const bars = [...document.body.querySelectorAll('*')].filter((el) => /fixed|sticky/.test(getComputedStyle(el).position) && shown(el)).map((el) => [el, el.getBoundingClientRect()])
        .filter(([, q]) => q.width >= vw * 0.8 && q.height < innerHeight * 0.5 && ((q.top <= 1 && q.bottom > 0) || (q.bottom >= innerHeight - 1 && q.top < innerHeight)));
      const outer = bars.filter(([e]) => !bars.some(([o]) => o !== e && o.contains(e)));
      const sum = outer.reduce((n, [, q]) => n + q.height, 0);
      add('phoneChrome', sum > innerHeight * 0.22 ? 'warn' : 'pass', sum > innerHeight * 0.22 ? outer.map(([e, q]) => `${sel(e)} ${Math.round(q.height)}px`) : [], `fixed bars take ${Math.round(sum / innerHeight * 100)}% of the screen; keep them under ~20%`);
    }

    // Text against the screen edge: usually a section's `padding: 48px 0` that wiped the side padding of the wrapper class on the same element.
    const flush = new Map(), walkText = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const wider = (el) => { for (let p = el; p && p !== document.body; p = parentOf(p)) if (p.getBoundingClientRect().width > vw + 1 || (p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(p).overflowX))) return true; return false; }; // marquee, swipe strip, wide table
    while (walkText.nextNode()) {
      const node = walkText.currentNode, el = node.parentElement;
      if (!/[\p{L}\p{N}]{2}/u.test(node.textContent) || !shown(el) || el.closest('svg, option, script, style, noscript') || srOnly(el)) continue;
      if (parseFloat(getComputedStyle(el).fontSize) > Math.max(56, vw * 0.1)) continue; // a word that bleeds on purpose
      const range = document.createRange(); range.selectNodeContents(node);
      const rows = [...range.getClientRects()].filter((q) => q.width > 1 && q.height > 1 && q.bottom + scrollY > 0); // a skip link waits above the page
      if (!rows.length) continue;
      const left = Math.min(...rows.map((q) => q.left)), right = vw - Math.max(...rows.map((q) => q.right));
      if (left < -1 || right < -1 || Math.min(left, right) >= 6 || wider(el)) continue; // past the edge: horizontalOverflow's job
      const part = el.closest('section, header, footer, nav, aside, article, form, dialog, table') || el, had = flush.get(part);
      if (!had || Math.min(left, right) < had.gap) flush.set(part, { el, gap: Math.min(left, right), side: left <= right ? 'left' : 'right' });
    }
    const edges = [...flush].map(([part, f]) => `${sel(f.el)}: ${Math.max(0, Math.round(f.gap))}px from the ${f.side} edge${part === f.el ? '' : ` (in ${part.tagName.toLowerCase()}${part.id ? `#${part.id}` : part.classList[0] ? `.${part.classList[0]}` : ''})`}`);
    add('textAtEdge', edges.length ? 'warn' : 'pass', uniq(edges), 'text keeps 16px or more from the screen edge; sections set padding-block, only the wrapper sets padding-inline (pitfalls.md)');

    // Links to a spot on this page: is the spot there, and does the bar on top cover its first line on arrival?
    const jumps = [], spots = new Map(), here = location.href.split('#')[0];
    const routed = typeof onhashchange === 'function' || [...document.scripts].some((s) => /hashchange|location\.hash/.test(s.textContent)); // "#odeme" opens a screen: there is no such spot, and none is missing
    // The script stands in a file and can't be read: several such links, and not one of them has its spot.
    const hashes = [...document.querySelectorAll('a[href^="#"]')].map((a) => decodeURI(a.hash.slice(1))).filter(Boolean), screens = [...document.scripts].some((s) => s.src) && new Set(hashes).size > 1 && !hashes.some((h) => document.getElementById(h) || document.getElementsByName(h)[0]);
    for (const a of document.querySelectorAll('a[href*="#"]')) {
      if (typeof a.href !== 'string' || a.href.split('#')[0] !== here || a.matches('[role=tab], [role=button], [aria-controls], [data-bs-toggle], [onclick]')) continue;
      let id = a.hash.slice(1).split(':~:')[0]; try { id = decodeURIComponent(id); } catch {}
      if (!id || /^top$/i.test(id) || /^[!/]/.test(id) || spots.has(id)) continue; // "#/…" is a router's address
      const spot = document.getElementById(id) || document.getElementsByName(id)[0]; spots.set(id, spot);
      if (spot) continue;
      const plain = (t) => t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
      const near = plain(id) && [...document.querySelectorAll('[id]')].find((e) => plain(e.id) === plain(id));
      if ((routed || screens || /[=/]/.test(id)) && !near) continue;
      jumps.push(`${sel(a)}: nothing on the page has id="${id}"${near ? ` (there is "${near.id}")` : ''}`);
    }
    // A script that scrolls for the page brings its own offset, and margins on :target only count on a real jump.
    let ownOffset = !!window.lenis || document.documentElement.classList.contains('lenis');
    walkRules((r) => { if (/:target/.test(r.selectorText || '') && /scroll-margin/.test(r.cssText)) ownOffset = true; });
    if (!ownOffset) for (const [id, spot] of [...spots].slice(0, 30)) {
      if (!spot || !shown(spot) || /fixed|sticky/.test(getComputedStyle(spot).position)) continue;
      const kept = []; for (let p = spot; p; p = p.parentElement) kept.push([p, p.scrollTop, p.scrollLeft]);
      spot.scrollIntoView({ behavior: 'instant', block: 'start' });
      const walk = document.createTreeWalker(spot, NodeFilter.SHOW_TEXT), range = document.createRange(); let n = walk.nextNode();
      while (n && !(n.data.trim() && shown(n.parentElement) && !srOnly(n.parentElement))) n = walk.nextNode();
      if (n) {
        range.selectNodeContents(n); const q = range.getClientRects()[0];
        let bar = q && q.top < innerHeight ? document.elementFromPoint(Math.min(q.left + Math.min(q.width, 40) / 2, vw - 1), Math.max(q.top + q.height / 2, 0)) : null;
        while (bar && !/fixed|sticky/.test(getComputedStyle(bar).position)) bar = bar.parentElement;
        const b = bar?.getBoundingClientRect();
        if (bar && !bar.contains(spot) && !spot.contains(bar) && b.top <= 2 && b.height < innerHeight * 0.4) jumps.push(`#${id}: "${n.data.trim().slice(0, 30)}" lands under ${sel(bar)} (${Math.round(b.bottom)}px)`);
      }
      for (const [p, y, x] of kept) if (p.scrollTop !== y || p.scrollLeft !== x) p.scrollTo({ top: y, left: x, behavior: 'instant' });
    }
    add('jumpLinks', jumps.length ? 'warn' : 'pass', uniq(jumps), 'every #link needs its id on the page; html { scroll-padding-top } of the bar\'s height + 16px (craft-baseline.md §2)');

    // Viewport meta and long words (mobile.md §3–4).
    const phone = [], vp = document.querySelector('meta[name=viewport]')?.content || '';
    const maxScale = parseFloat((vp.match(/maximum-scale\s*=\s*([\d.]+)/) || [])[1]);
    if (/user-scalable\s*=\s*(no|0)/i.test(vp) || maxScale < 2) phone.push(`viewport "${vp}" blocks zoom`);
    let safe = false; walkRules((r) => { if (/safe-area-inset/.test(r.cssText || '')) safe = true; });
    if (safe && !/viewport-fit\s*=\s*cover/.test(vp)) phone.push('env(safe-area-inset-*) is always 0 without viewport-fit=cover');
    if (vw <= 480) for (const h of [...document.querySelectorAll('h1, h2, h3')].filter((h) => shown(h) && h.clientWidth > 2)) { // 1 px wide: a heading for screen readers
      if (h.scrollWidth > h.clientWidth + 2 && getComputedStyle(h).display !== 'inline') phone.push(`${sel(h)}: a word is wider than its box`);
      const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) for (const w of walk.currentNode.textContent.matchAll(/[\p{L}\p{N}]{8,}/gu)) { // a soft or hard hyphen ends the match, so those words may break
        const range = document.createRange(); range.setStart(walk.currentNode, w.index); range.setEnd(walk.currentNode, w.index + w[0].length);
        const tops = new Set([...range.getClientRects()].map((q) => Math.round(q.top)));
        if (tops.size > 1 && getComputedStyle(h).hyphens !== 'auto') phone.push(`${sel(h)}: "${w[0]}" is cut without a hyphen`);
      }
    }
    // A number to call that can't be tapped. Written once as a link is enough; a fax isn't called, a panel lists numbers of customers.
    if (!app) { const digits = (s) => s.replace(/\D/g, '').replace(/^(90|0)(?=\d{10}$)/, ''), linked = new Set([...document.querySelectorAll('a[href^="tel:"], a[href*="wa.me/"], a[href*="whatsapp.com/"]')].map((a) => digits(decodeURIComponent(a.getAttribute('href'))))), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode, el = n.parentElement; if (!/\d{2}/.test(n.data) || el.closest('a, button, script, style, textarea, label, svg') || !visible(el)) continue;
        for (const m of n.data.matchAll(/(faks|fax)?[^\d+(]{0,4}(?<!\d)((?:\+90\s?|0\s?)\(?[2-5]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2})(?!\d)/gi)) if (!m[1] && !/(faks|fax)\W*$/i.test(`${el.previousElementSibling?.textContent || ''} ${n.previousSibling?.textContent || ''}`.trim()) && !linked.has(digits(m[2]))) { linked.add(digits(m[2])); phone.push(`"${m[2].trim()}" can't be tapped: <a href="tel:+90${digits(m[2])}">`); } } }
    add('phoneBasics', phone.length ? 'warn' : 'pass', uniq(phone), 'zoom allowed, viewport-fit=cover when safe areas are used, long heading words with &shy; or a smaller size (mobile.md)');

    // A dark page without color-scheme keeps white scrollbars, selects and autofill.
    const page = bgOf(document.body);
    const dark = page && lum(page) < 0.12;
    // <meta name="color-scheme"> works too, but the computed value stays "normal".
    const scheme = [getComputedStyle(document.documentElement).colorScheme, document.querySelector('meta[name="color-scheme"]')?.content].filter((v) => v && v !== 'normal').join(' ') || 'normal';
    add('colorScheme', dark && !/dark/.test(scheme) ? 'warn' : 'pass', dark && !/dark/.test(scheme) ? [`page background is dark, color-scheme is "${scheme}"`] : [], 'set color-scheme: dark so native controls match');
  }

  // Waivers: a warn the design answers on purpose, with a reason that names
  // this page. Fails can't be waived (they are the floor).
  {
    const list = Array.isArray(window.__PUI_WAIVERS) ? window.__PUI_WAIVERS : [];
    const boiler = /^(intentional|by design|aesthetic|required|fine|ok|okay|on purpose|design choice|kasıtlı|bilerek|tasarım gereği|tasarım tercihi|gerekli|sorun yok|uygun|estetik)\b/i;
    const seen = new Map(), accepted = [], rejected = [], unused = [];
    for (const w of list) {
      if (w?.page && !location.href.includes(w.page)) continue; // written for another page
      const reason = String(w?.reason || '').trim(), c = report.checks[w?.check];
      const key = reason.toLocaleLowerCase();
      seen.set(key, (seen.get(key) || 0) + 1);
      let why = '';
      if (!c) why = 'no such check';
      else if (c.status === 'fail') why = 'fails are the floor and cannot be waived';
      else if (reason.length < 24) why = 'reason under 24 characters';
      else if (boiler.test(reason)) why = 'boilerplate reason: say what on this page needs it';
      if (why) { rejected.push({ check: w?.check, why }); continue; }
      accepted.push({ w, c, reason, key });
    }
    for (const { w, c, reason, key } of accepted) {
      if (seen.get(key) > 1) { rejected.push({ check: w.check, why: 'same reason used on another waiver' }); continue; }
      if (c.status !== 'warn' && c.status !== 'unverified') { unused.push(w.check); continue; }
      const keep = w.match ? c.items.filter((i) => !String(i).includes(w.match)) : [];
      if (keep.length) { c.items = keep; c.count = keep.length; c.waived = (c.waived || []).concat({ match: w.match, reason }); }
      else { c.status = 'waived'; c.waived = [{ match: w.match, reason }]; }
    }
    const ok = Object.values(report.checks).filter((c) => c.waived).length;
    if (list.length) report.waivers = { accepted: ok, rejected, ...(unused.length ? { unused: `${unused.join(', ')} pass here: delete the waiver if no page needs it` } : {}), ...(ok > 3 ? { note: `${ok} waivers: this is a house style, not an exception; write it into the direction's tokens and rules instead` } : {}) };
  }

  const statuses = Object.values(report.checks).map((c) => c.status);
  report.summary = Object.fromEntries(['fail', 'warn', 'unverified', 'waived', 'pass'].map((k) => [k, statuses.filter((s) => s === k).length]));
  return report;
})();
