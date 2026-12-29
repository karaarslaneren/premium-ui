// Marks where the reader is in a strip of section links that sticks to the top: menus, price lists, long guides.
//   <nav class="cat" data-sections> <a href="#corba">Çorbalar</a> … </nav>   each link points at a section on this page
// Needs <script type="module">. After a page swap without a load (wire:navigate): call sectionNav() again. Give the sections scroll-margin-top as tall as the strip.
const done = new WeakSet();
export const sectionNav = () => document.querySelectorAll('[data-sections]').forEach((cat) => {
  if (done.has(cat)) return; done.add(cat);
  const part = (a) => document.getElementById(decodeURIComponent(a.hash.slice(1))); // not querySelector: "#çorba" arrives as %C3%A7, "#2-kat" isn't a selector
  const links = [...cat.querySelectorAll('a')].filter(part), parts = links.map(part); if (!links.length) return;
  const mark = () => { if (!cat.isConnected) { removeEventListener('scroll', mark); removeEventListener('resize', mark); return; } // the last section whose top has passed under the bar; at the very end, the last one
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2, i = end ? parts.length - 1 : Math.max(0, parts.findLastIndex((p) => p.getBoundingClientRect().top < cat.offsetHeight + 24)), a = links[i];
    if (a.hasAttribute('aria-current')) return;
    links.forEach((x) => x.toggleAttribute('aria-current', x === a)); a.setAttribute('aria-current', 'true');
    cat.scrollTo({ left: a.offsetLeft - (cat.clientWidth - a.offsetWidth) / 2, behavior: 'instant' }); // never scrollIntoView: it would move the page too
  };
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
});
sectionNav();
