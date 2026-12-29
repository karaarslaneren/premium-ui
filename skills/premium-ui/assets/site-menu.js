// Sub-menus of a wide site menu: opens on hover as well, survives a click after the hover, closes when Tab leaves.
// Markup, styles and rules: references/recipes.md, "Site menu with sub-menus". Without this file a click still opens each panel (popover).
// Needs <script type="module">. After a page swap without a load (wire:navigate): call siteMenu() again.
const done = new WeakSet();
export function siteMenu() {
  for (const b of document.querySelectorAll('.site [popovertarget]')) {
    if (done.has(b)) continue; done.add(b);
    const panel = b.popoverTargetElement, li = b.parentElement, open = () => panel.matches(':popover-open');
    let timer, hovered = false;
    li.addEventListener('pointerenter', (e) => {
      clearTimeout(timer);
      if (e.pointerType === 'mouse' && !open()) timer = setTimeout(() => { if (!open()) { b.click(); hovered = true; } }, 120); // click(), not showPopover(): the panel then knows its button, so it hangs under it
    });
    li.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      if (hovered) timer = setTimeout(() => { if (!panel.contains(document.activeElement)) panel.hidePopover(); }, 250);
    });
    b.addEventListener('click', (e) => { clearTimeout(timer); if (e.detail && hovered) { e.preventDefault(); hovered = false; } }); // the click keeps it open
    panel.addEventListener('toggle', (e) => { if (e.newState === 'closed') hovered = false; });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) panel.hidePopover(); }); // "#section" links
    li.addEventListener('focusout', (e) => { if (open() && e.relatedTarget && !li.contains(e.relatedTarget)) panel.hidePopover(); });
  }
}
siteMenu();
