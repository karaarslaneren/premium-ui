// Will the layout survive another language? Paste into the page (or run it like verify.js).
// Makes every text 35 % longer, then turns the page right to left, and lists what that newly cuts, spills or pushes off the page.
// It changes the page: take a screenshot of the result, then reload. Rules: references/recipes.md, "More than one language".
(() => {
  const root = document.documentElement, pen = document.createElement('canvas').getContext('2d');
  const name = (e, t) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + t.trim().replace(/\s+/g, ' ').slice(0, 40) + '"';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentElement.closest('script, style, noscript, template, svg, textarea, [aria-hidden="true"]')) nodes.push(w.currentNode);
  const fields = [...document.querySelectorAll('input[placeholder]')];
  const sliders = new Set([...document.querySelectorAll('body *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(getComputedStyle(e).overflowX))); // wider than their window on purpose
  const wide = () => root.scrollWidth > root.clientWidth + 1;
  const look = () => { const found = new Map(), edge = root.getBoundingClientRect(), range = document.createRange(); // measured from the page's own edge: it may be scrolled sideways
    for (const n of nodes) { const e = n.parentElement; if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      range.selectNodeContents(n); const t = range.getBoundingClientRect(); if (t.width < 2 || t.height < 2) continue;
      let held = false;
      for (let p = e, i = 0; p && p !== document.body; p = p.parentElement, i++) { const s = getComputedStyle(p); if (/^(inline|contents)$/.test(s.display)) continue;
        const r = p.getBoundingClientRect(), clip = /hidden|clip/.test(s.overflowX + s.overflowY);
        if (r.width <= 1 || r.height <= 1 || s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none' || /auto|scroll/.test(s.overflowX + s.overflowY)) { held = true; break; } // screen-reader text, shortened on purpose, or scrollable
        if (i < 5 && (clip || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0) && t.right > r.left && t.left < r.right) {
          const side = !sliders.has(p) && (t.right > r.right + 3 || t.left < r.left - 3);
          if (side || t.bottom > r.bottom + 3 || t.top < r.top - 3) { found.set(n, name(p, n.data) + (clip ? ' is cut' : ' spills out')); held = true; break; } }
        if (clip) { held = true; break; } }
      if (!held && (t.right > edge.right + 1 || t.left < edge.left - 1)) found.set(n, name(e, n.data) + (t.right <= edge.left || t.left >= edge.right ? ' lies outside the page' : ' runs off the page')); }
    for (const f of fields) { const s = getComputedStyle(f); pen.font = s.font; if (f.clientWidth && !f.value && pen.measureText(f.placeholder).width > f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1) found.set(f, name(f, f.placeholder) + ' placeholder is cut'); }
    return found; };
  // One word grows as one word, the way German joins them; prices, times and codes stay as they are.
  const grow = (t) => /\p{L}{2}/u.test(t) ? t + (/\s/.test(t) ? ' ' : '') + t.slice(0, Math.ceil(t.length * .35)).trim() : t;
  const now = look(), wideNow = wide();
  for (const n of nodes) { const t = n.data.trim(); n.data = n.data.replace(t, () => grow(t)); }
  for (const f of fields) f.placeholder = grow(f.placeholder);
  const long = look(), wideLong = wide(); root.dir = 'rtl'; const turned = look(), wideTurned = wide();
  const fresh = (list, old, scrolls) => [...new Set([...list].filter(([n, what]) => !old.has(n) || (scrolls && / the page$/.test(what))).map(([, what]) => what)), ...(scrolls ? [`the page scrolls sideways by ${root.scrollWidth - root.clientWidth}px`] : [])]; // a skip link parked at left: -9999px is harmless until the page turns
  return { longer: fresh(long, now, wideLong && !wideNow), mirrored: fresh(turned, new Map([...now, ...long]), wideTurned && !wideLong) };
})()
