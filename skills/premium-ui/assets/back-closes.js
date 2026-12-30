// The phone's Back closes an open menu, sheet or photo viewer first, instead of leaving the page.
//   backCloses(document.getElementById('menu'))        any <dialog> opened with showModal(), or commandfor
// Needs <script type="module"> (it exports). Opening adds one history entry; closing in any way takes it away again, so
// Back is never "eaten". A link inside the dialog takes that entry over, so Back from the next place returns here, menu closed.
// Rules: references/mobile.md §6. A form with typed text: add keepTyped(), recipes.md "A form in a dialog".
let going = false; addEventListener('popstate', () => { going = false; }); // our own history.back() is on its way
const mine = (d) => history.state?.dialog === d.id;
export function backCloses(dialog) {
  if (dialog.dataset.back) return; dialog.dataset.back = '1'; dialog.id ||= `d${Math.random().toString(36).slice(2, 8)}`;
  let leaving = false, held = false; // held: this dialog's own entry is on top
  const push = () => { if (!dialog.open || held) return; if (going) return addEventListener('popstate', push, { once: true }); if (!mine(dialog)) history.pushState({ ...history.state, dialog: dialog.id }, ''); held = true; };
  new MutationObserver(() => {
    if (dialog.open) setTimeout(push); // after the dialog that opened this one has given its entry back
    else { if (mine(dialog) && !leaving) { going = true; history.back(); } held = leaving = false; } // Esc, Kapat, a tap outside
  }).observe(dialog, { attributeFilter: ['open'] });
  addEventListener('popstate', () => { if (dialog.open && held && !mine(dialog)) dialog.close(); });
  dialog.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || !/^https?:|^file:/.test(a.href) || !mine(dialog)) return;
    e.preventDefault(); leaving = true; dialog.close(); history.replaceState({ ...history.state, dialog: undefined }, ''); location.replace(a.href); // Safari keeps the old state under a #address: the next opening would think its entry is there
  });
  if (mine(dialog) && !dialog.open) history.replaceState({ ...history.state, dialog: undefined }, ''); // reloaded while it was open
}
