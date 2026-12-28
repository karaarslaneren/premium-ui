// The phone's Back closes an open menu, sheet or photo viewer first, instead of leaving the page.
//   backCloses(document.getElementById('menu'))        any <dialog> opened with showModal(), or commandfor
// Needs <script type="module"> (it exports). Opening adds one history entry; closing in any way takes it away again, so
// Back is never "eaten". A link inside the dialog takes that entry over, so Back from the next place returns here, menu closed.
// Rules: references/mobile.md §6. Not for a form with typed text: there Back should ask first.
const mine = (d) => history.state?.dialog === d.id;
export function backCloses(dialog) {
  if (dialog.dataset.back) return; dialog.dataset.back = '1'; dialog.id ||= `d${Math.random().toString(36).slice(2, 8)}`;
  let leaving = false;
  new MutationObserver(() => {
    if (dialog.open && !mine(dialog)) history.pushState({ ...history.state, dialog: dialog.id }, '');
    else if (!dialog.open && mine(dialog) && !leaving) history.back(); // Esc, Kapat, a tap outside
    leaving = false;
  }).observe(dialog, { attributeFilter: ['open'] });
  addEventListener('popstate', () => { if (dialog.open && !mine(dialog)) dialog.close(); });
  dialog.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || !/^https?:|^file:/.test(a.href) || !mine(dialog)) return;
    e.preventDefault(); leaving = true; dialog.close(); location.replace(a.href);
  });
  if (mine(dialog) && !dialog.open) history.replaceState({ ...history.state, dialog: undefined }, ''); // reloaded while it was open
}
