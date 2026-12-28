// Will the layout survive another language? Paste into the page (or run it like verify.js).
// Makes every text 35 % longer, then turns the page right to left, and lists what sticks out or is cut.
// It changes the page: take a screenshot of the result, then reload. Rules: references/recipes.md, "More than one language".
(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentElement.closest('script, style, svg')) nodes.push(w.currentNode);
  const bad = () => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width && (r.right > document.documentElement.clientWidth + 1 || r.left < -1 || (e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(s.overflowX) && e.innerText)); }).map((e) => e.tagName.toLowerCase() + (e.className ? '.' + e.className : '') + ' ' + (e.innerText || '').slice(0, 30));
  const now = bad(); nodes.forEach((n) => { const t = n.data.trim(); n.data = n.data.replace(t, t + ' ' + t.slice(0, Math.ceil(t.length * .35)).trim()); });
  const longer = bad().filter((x) => !now.includes(x)); document.documentElement.dir = 'rtl';
  return { longer, mirrored: bad() };
})()
