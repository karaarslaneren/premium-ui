// premium-ui page audit. Paste the whole file into the browser tool's
// JavaScript runner (or DevTools console) on the page under test; the last
// expression is the JSON report. Run it after animations have settled, once
// at 1440×900 and once at 375×812, light and dark.
//
// Deterministic checks: horizontal overflow, small hit areas, text contrast
// (WCAG AA), infinite animations under reduced motion, non-composited
// animated properties, images without alt / size, fonts without swap,
// document basics, performance (LCP, CLS, weight, long frames; lab numbers, warn only).
// Font match (`fontMatch`): weights used but not loaded, letters outside the
// loaded subset, form controls on the system face, too many families.
// Heuristic: focus styles (confirm with the Tab key), and the countable AI
// tells from visual-critique.md §2b (`ai*` checks, warn only), hijacked
// scroll (`nativeScroll`) and per-letter split text (`splitText`).
(() => {
  const MAX = 12; // items listed per check
  if (!innerWidth || !innerHeight || document.visibilityState === 'hidden') {
    return { error: `page is not visible (viewport ${innerWidth}×${innerHeight}, ${document.visibilityState}): bring the tab to the front and run again` };
  }
  const vw = document.documentElement.clientWidth;
  const report = { url: location.href, viewport: `${innerWidth}×${innerHeight}`, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, checks: {} };

  const sel = (el) => {
    if (!el || el === document) return 'document';
    let s = el.tagName.toLowerCase();
    if (el.id) return `${s}#${el.id}`;
    const cls = [...el.classList].filter((c) => !/[:[\]/]/.test(c)).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return text ? `${s} "${text}"` : s;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  const add = (name, status, items = [], note) => {
    report.checks[name] = { status, count: items.length, items: items.slice(0, MAX), ...(note ? { note } : {}) };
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

  // 1. Horizontal overflow
  {
    const items = [];
    const clipped = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (/(hidden|auto|scroll|clip)/.test(getComputedStyle(p).overflowX)) return true;
      }
      return false;
    };
    if (document.documentElement.scrollWidth > vw) {
      const seen = new Set();
      for (const el of document.body.querySelectorAll('*')) {
        if (items.length >= MAX) break;
        if ([...seen].some((s) => s.contains(el))) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && !clipped(el)) { seen.add(el); items.push(`${sel(el)} right=${Math.round(r.right)} > ${vw}`); }
      }
    }
    add('horizontalOverflow', document.documentElement.scrollWidth > vw ? 'fail' : 'pass', items,
      `scrollWidth ${document.documentElement.scrollWidth} vs viewport ${vw}`);
  }

  // 2. Hit areas ≥ 22px. Exempt (as in WCAG 2.5.8): inline links inside running
  // text, and small targets with enough free space — a 22×22 box centred on
  // the target touches no other target.
  const focusables = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => visible(el) && !el.disabled);
  {
    const items = [], roomy = [];
    const rects = focusables.map((el) => [el, el.getBoundingClientRect()]);
    const spaced = (el, r) => {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const box = { left: Math.min(r.left, cx - 11), right: Math.max(r.right, cx + 11), top: Math.min(r.top, cy - 11), bottom: Math.max(r.bottom, cy + 11) };
      return !rects.some(([o, q]) => o !== el && !o.contains(el) && !el.contains(o) && q.left < box.right && q.right > box.left && q.top < box.bottom && q.bottom > box.top);
    };
    for (const [el, r] of rects) {
      if (Math.min(r.width, r.height) >= 22) continue;
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.innerText || '').length > (el.innerText || '').length + 10) continue;
      if (el.type === 'checkbox' || el.type === 'radio') { const label = el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`)); if (label && Math.min(label.getBoundingClientRect().height, 99) >= 22) continue; }
      (spaced(el, r) ? roomy : items).push(`${sel(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    add('hitAreas', items.length ? 'fail' : 'pass', items, 'targets under 22×22px that crowd other targets');
    add('smallTargets', roomy.length ? 'warn' : 'pass', roomy, 'under 22×22px but with free space around (allowed by WCAG 2.5.8); enlarge controls you own, e.g. with padding');
  }

  // Stylesheets we cannot read (cross-origin) make the CSS-based checks below uncertain.
  const sheets = [...document.styleSheets].map((s) => { try { return s.cssRules; } catch { return null; } });
  const unreadable = sheets.filter((s) => !s).length;
  const walkRules = (fn) => { const walk = (list) => { for (const r of list) { fn(r); if (r.cssRules) walk(r.cssRules); } }; sheets.forEach((s) => s && walk(s)); };

  // 3. Text contrast (WCAG AA: 4.5, large text 3)
  {
    const items = []; let checked = 0, skipped = 0;
    const effectiveOpacity = (el) => { let o = 1; for (let p = el; p && p.nodeType === 1; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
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
        const all = document.elementsFromPoint(cx, cy); const i = all.indexOf(el);
        // Covered by another layer with its own text or an opaque fill (e.g. a duplicate
        // heading used for an effect): what the reader sees isn't this element.
        const hasText = (p) => [...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (all.slice(0, Math.max(i, 0)).some((p) => !el.contains(p) && (hasText(p) || rgba(getComputedStyle(p).backgroundColor).a >= 1))) return null;
        stack = i >= 0 ? all.slice(i) : [];
      }
      if (!stack.length) for (let p = el; p && p.nodeType === 1; p = p.parentElement) stack.push(p);
      const layers = []; let opaque = false;
      for (const p of stack) {
        if (p !== el && MEDIA.has(p.tagName)) return null;
        const cs = getComputedStyle(p);
        if (cs.backgroundImage !== 'none') return null;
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
    const measure = (el) => {
      const bg = background(el);
      if (!bg) return null;
      const cs = getComputedStyle(el);
      const fg = over(rgba(cs.color), bg);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
      const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
      return { r: ratio(fg, bg), need, text: `${cs.color} on rgb(${Math.round(bg.r)} ${Math.round(bg.g)} ${Math.round(bg.b)})` };
    };
    const offScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const els = new Set();
    while (walker.nextNode()) els.add(walker.currentNode.parentElement);
    const sx = scrollX, sy = scrollY;
    for (const el of els) {
      if (!visible(el) || el.closest('[aria-hidden="true"], script, style, noscript, svg')) continue;
      if (effectiveOpacity(el) < 0.99 || unmeasurable(el)) { skipped++; continue; } // mid-reveal, decorative, gradient/blended text
      let m = measure(el);
      // An off-screen failure may only look like one because whatever paints its
      // background isn't an ancestor: scroll it into view and measure what's really behind it.
      if (m && m.r < m.need && offScreen(el)) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); m = measure(el); }
      if (!m) { skipped++; continue; }
      checked++;
      if (m.r < m.need) items.push(`${sel(el)} ${m.r.toFixed(2)}:1 (need ${m.need}) ${m.text}`);
    }
    scrollTo({ left: sx, top: sy, behavior: 'instant' });
    add('contrast', items.length ? 'fail' : 'pass', items, `${checked} text elements checked, ${skipped} skipped (image/gradient/media behind, gradient text, opacity < 1, or off-screen with an unknown background — scroll and re-run, and check those by eye)`);
  }

  // 4. Focus styles (heuristic: programmatic focus may not trigger :focus-visible everywhere)
  {
    const items = []; const prev = document.activeElement;
    const snap = (el) => { const cs = getComputedStyle(el); return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.boxShadow, cs.borderColor, cs.backgroundColor, cs.textDecorationLine].join('|'); };
    // Selectors of authored :focus / :focus-visible rules, with the pseudo-class stripped,
    // so an element that has such a rule counts even if programmatic focus doesn't apply it.
    // A :focus-within rule on a wrapper (input inside a styled field) also counts for its descendants.
    const focusSelectors = [];
    const withinSelectors = [];
    walkRules((r) => { if (r.selectorText?.includes(':focus')) r.selectorText.split(',').filter((s) => s.includes(':focus')).forEach((s) => {
      const bare = s.replace(/:focus(-visible|-within)?/g, '').trim() || '*';
      (/:focus-within\s*$/.test(s.trim()) ? withinSelectors : focusSelectors).push(bare);
    }); });
    const hasRule = (el) => focusSelectors.some((s) => { try { return el.matches(s); } catch { return false; } })
      || withinSelectors.some((s) => { try { return !!el.closest(s); } catch { return false; } });
    for (const el of focusables.slice(0, 40)) {
      const before = snap(el);
      el.focus({ preventScroll: true, focusVisible: true });
      if (document.activeElement === el && snap(el) === before && !hasRule(el)) items.push(sel(el));
    }
    prev?.focus?.({ preventScroll: true });
    if (prev === document.body) document.activeElement?.blur?.();
    add('focusStyles', items.length ? (unreadable ? 'unverified' : 'warn') : 'pass', items,
      `no visible change on programmatic focus${unreadable ? ` (${unreadable} cross-origin stylesheets unreadable, so their :focus-visible rules could not be seen)` : ''} — confirm by pressing Tab in a real browser`);
  }

  // 5. Motion: infinite loops, reduced-motion support, animated layout properties
  {
    let reducedRule = false;
    walkRules((r) => { if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) reducedRule = true; });
    const anims = document.getAnimations().filter((a) => a.playState === 'running');
    const loops = anims.filter((a) => a.effect?.getTiming().iterations === Infinity);
    // Composited or paint-only properties; anything else (width, height, top, margin, max-height…) causes layout.
    const ok = new Set(['offset', 'composite', 'easing', 'computedOffset', 'transform', 'opacity', 'filter', 'backdropFilter', 'translate', 'scale', 'rotate', 'offsetDistance', 'offsetRotate', 'strokeDashoffset', 'strokeDasharray', 'clipPath', 'fill', 'stroke', 'boxShadow', 'textShadow', 'visibility', 'backgroundPosition', 'backgroundImage', 'maskPosition']);
    const paintOnly = (k) => ok.has(k) || /Color$/.test(k) || k === 'color' || k === 'all';
    const layout = [];
    for (const a of anims) {
      const keys = new Set((a.effect?.getKeyframes?.() || []).flatMap(Object.keys));
      if (a.transitionProperty) keys.add(a.transitionProperty.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
      const bad = [...keys].filter((k) => !paintOnly(k));
      if (bad.length) layout.push(`${sel(a.effect?.target)} animates ${bad.join(', ')}`);
    }
    const noRule = !reducedRule && anims.length;
    add('reducedMotion', report.reducedMotion && loops.length ? 'fail' : (noRule ? (unreadable ? 'unverified' : 'warn') : 'pass'),
      loops.map((a) => `${sel(a.effect?.target)} ${a.animationName || a.transitionProperty || 'WAAPI'} (infinite)`),
      `${reducedRule ? 'has' : 'no readable'} prefers-reduced-motion rule${unreadable ? ` (${unreadable} cross-origin stylesheets unreadable)` : ''}; ${anims.length} running animations, ${loops.length} infinite. Re-run with reduced motion emulated: infinite loops must be 0.`);
    add('layoutAnimations', layout.length ? 'warn' : 'pass', layout, 'animate transform/opacity/filter/stroke-dash only');
  }

  // 6. Images and fonts (CLS / LCP hygiene)
  {
    const imgs = [...document.images];
    add('imageAlt', imgs.some((i) => !i.hasAttribute('alt')) ? 'fail' : 'pass', imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.currentSrc || i.src), 'decorative images need alt=""');
    const unsized = imgs.filter((i) => !(i.getAttribute('width') && i.getAttribute('height')) && !getComputedStyle(i).aspectRatio.match(/\d/) && visible(i));
    add('imageSize', unsized.length ? 'warn' : 'pass', unsized.map((i) => i.currentSrc || i.src), 'set width/height or aspect-ratio to avoid layout shift');
    const lazyAbove = imgs.filter((i) => i.loading === 'lazy' && i.getBoundingClientRect().top < innerHeight && visible(i));
    add('lazyAboveFold', lazyAbove.length ? 'warn' : 'pass', lazyAbove.map((i) => i.currentSrc || i.src), 'above-the-fold (likely LCP) images should not be loading="lazy"');
    const fonts = [...document.fonts].filter((f) => f.status === 'loaded' && !['swap', 'optional', 'fallback'].includes(f.display));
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
    }
    const items = [];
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
    const families = [...used.keys()];
    if (families.length > 3) items.push(`${families.length} text families in use (${families.join(', ')}): a page needs 1–2, plus a mono at most`);
    add('fontMatch', items.length ? 'warn' : 'pass', items, 'missing weights (faux bold), letters outside the loaded subset, form controls on the system face, too many families');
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
    if (!document.documentElement.lang) items.push('<html> has no lang');
    if (!document.querySelector('meta[name=viewport]')) items.push('no viewport meta');
    if (!document.title.trim()) items.push('empty <title>');
    if (document.querySelectorAll('h1').length !== 1) items.push(`${document.querySelectorAll('h1').length} <h1> elements`);
    add('document', items.length ? 'warn' : 'pass', items);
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
    add('aiNumberedEyebrows', numbered.length ? 'warn' : 'pass', numbered.map((e) => sel(e)), 'numbered eyebrows ("02 — Konum") only when the page is a real numbered sequence');

    // Dash separators and dot chains in visible copy.
    const dashes = [], dots = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode, el = n.parentElement, t = n.textContent;
      if (!el || !t.trim() || !shown(el)) continue;
      // Separators live in short copy (headings, labels, list items). A parenthetical
      // dash inside running prose ("the case — with a speaker — finds itself") is punctuation.
      const block = el.closest('p, li, h1, h2, h3, h4, h5, h6, a, button, td, figcaption') || el;
      if (textOf(block).length <= 90 && /\s[—–]\s|^\s*[—–]\s|\s[—–]\s*$/.test(t)) dashes.push(`${sel(el)}`);
      if ((t.match(/·/g) || []).length > 1) dots.push(`${sel(el)}`);
    }
    add('aiDashSeparators', dashes.length ? 'warn' : 'pass', [...new Set(dashes)], 'em/en dash used as a separator in visible copy: rewrite with a period or a line break');
    add('aiDotChains', dots.length ? 'warn' : 'pass', [...new Set(dots)], 'more than one middle dot (·) in one line');

    // CTAs: wrapping labels at desktop, and how many distinct labels there are.
    const ctas = [...document.querySelectorAll('button, a[href], [role=button]')].filter((el) => {
      if (!shown(el) || el.closest('nav, footer, header')) return false;
      const cs = getComputedStyle(el), t = textOf(el);
      // Button-sized only: a whole clickable card (bento tile) isn't a CTA label.
      const r = el.getBoundingClientRect();
      return t && t.length <= 40 && /\p{L}{2}/u.test(t) && r.height <= 72 && r.width <= 480 && (el.tagName === 'BUTTON' || rgba(cs.backgroundColor).a > 0.5 || parseFloat(cs.borderTopWidth) >= 1 || cs.display.includes('flex') || cs.display === 'inline-block');
    });
    const wrapped = desktop ? ctas.filter((el) => lines(el) > 1) : [];
    add('aiCtaWrap', wrapped.length ? 'warn' : 'pass', wrapped.map((e) => sel(e)), desktop ? 'button labels that wrap at desktop width' : 'checked only at ≥ 1024px wide');
    const labels = [...new Set(ctas.map((el) => textOf(el).toLocaleLowerCase(lang)))];
    add('aiCtaLabels', 'pass', labels, `${labels.length} distinct button labels outside nav/footer: read the list, one label per intent ("İletişime geç" + "Bize yaz" for one action = too many)`);

    // Nav: height and wrapping.
    // A real nav: near the top (a cookie, locale or promo strip may sit above it)
    // and holding at least two links (a title block isn't one).
    const nav = [...document.querySelectorAll('header, nav, [role=banner]')].find((el) => shown(el) && el.getBoundingClientRect().top < Math.min(160, innerHeight * 0.2) && el.querySelectorAll('a[href]').length >= 2);
    const navItems = [];
    if (nav) {
      // Measure the bar, not a closed menu panel inside it (pointer-events: none / opacity 0).
      const live = [...nav.querySelectorAll('a, button')].filter((a) => { const cs = getComputedStyle(a); return visible(a) && cs.pointerEvents !== 'none' && +cs.opacity > 0; });
      let bar = nav;
      if (live.length && live.length < nav.querySelectorAll('a, button').length) {
        bar = live[0].parentElement;
        while (bar !== nav && !live.every((a) => bar.contains(a))) bar = bar.parentElement;
      }
      const h = Math.round(bar.getBoundingClientRect().height);
      if (h > 80 && h < innerHeight * 0.5) navItems.push(`${sel(nav)} is ${h}px tall (> 80)`);
      const tops = live.map((a) => Math.round(a.getBoundingClientRect().top));
      if (desktop && tops.length && Math.max(...tops) - Math.min(...tops) > 24) navItems.push('nav items sit on more than one line');
    }
    add('aiNav', navItems.length ? 'warn' : 'pass', navItems, nav ? 'nav ≤ 80px, one line' : 'no header/nav at the top found');

    // Hero: headline lines, sub-text length, text elements in the first screen.
    const h1 = document.querySelector('h1');
    const heroItems = [];
    if (h1 && shown(h1)) {
      const n = lines(h1);
      const maxLines = desktop ? 3 : 5;
      if (n > maxLines) heroItems.push(`h1 runs ${n} lines (≤ ${maxLines} at this width; aim for 2 on desktop)`);
      const hero = h1.closest('section, header, [data-scene]') || h1.parentElement;
      const sub = [...hero.querySelectorAll('p')].find((p) => shown(p) && p.getBoundingClientRect().top > h1.getBoundingClientRect().top);
      const words = sub ? textOf(sub).split(' ').length : 0;
      if (words > 20) heroItems.push(`hero sub-text ${words} words (≤ 20)`);
      const texts = [...hero.querySelectorAll('h1, h2, h3, p, li, small, [class*=eyebrow], [class*=badge], [class*=pill]')].filter((e) => shown(e) && textOf(e) && e.getBoundingClientRect().top < innerHeight && !e.querySelector('h1, h2, h3, p'));
      if (texts.length > 4) heroItems.push(`${texts.length} text elements in the first screen's hero (≤ 4)`);
    }
    add('aiHero', heroItems.length ? 'warn' : 'pass', heroItems, h1 ? 'headline ≤ 2 lines, sub-text ≤ 20 words, ≤ 4 text elements' : 'no h1 found');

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
      if (kids.length < 4 || !visible(el)) continue;
      const single = kids.filter((k) => !k.children.length && (k.textContent || '').trim().length === 1).length;
      if (single / kids.length < 0.6) continue;
      if (el.closest('[aria-hidden="true"]') || kids.every((k) => k.getAttribute('aria-hidden') === 'true')) continue;
      // Report the phrase (heading, link, paragraph), not every split word inside it.
      const block = el.closest('h1, h2, h3, h4, h5, h6, p, a, button, li') || el;
      if (!split.includes(block)) split.push(block);
    }
    add('splitText', split.length ? 'warn' : 'pass', split.map((e) => sel(e)),
      'per-letter spans: keep the phrase once as readable text (visually hidden span) and put aria-hidden="true" on the letters');
  }

  const statuses = Object.values(report.checks).map((c) => c.status);
  report.summary = Object.fromEntries(['fail', 'warn', 'unverified', 'pass'].map((k) => [k, statuses.filter((s) => s === k).length]));
  return report;
})();
