// Undo one action, not the whole state: later work by anybody stays. Rules: references/panel-patterns.md §12. It exports: a page opened by double-click needs it pasted into the tag.
//   const step = commit(db, [['appts', 7]], () => { db.appts.get(7).start = '13:40'; });  toast('Taşındı', { action: 'Geri al', onAction: () => toast(undo(db, step, free) || 'Geri alındı') });
//   undoKey(db, { free, done: (problem, touched) => { draw(); toast.clear(); toast(problem || 'Geri alındı'); if (!problem) show(touched); } })        Ctrl Z, ⌘ Z: the last action, then the one before
// db = { appts: Map(id → record), … }; free(record) → '' or the reason its old place is taken
const log = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Money is never un-written: commit(db, [['pays', id]], change, { back: () => { … add the cancelling line … } }) runs `back` instead of putting the old record back.
export const last = () => log.at(-1) ?? null;                 // for a "Geri al" button that stays: disabled while null
export function commit(db, touched, change, { back } = {}) {  // touched: [['appts', 7], …]
  const before = touched.map(([t, id]) => structuredClone(db[t].get(id))); change();
  const step = { touched, back, before, after: touched.map(([t, id]) => structuredClone(db[t].get(id))) };
  log.push(step); return step;
}
export function undo(db, step, free = () => '') {      // '' = done, otherwise the sentence to show
  if (!log.includes(step)) return 'Bu işlem zaten geri alındı.';
  if (step.touched.some(([t, id], i) => !same(db[t].get(id), step.after[i]))) return 'Bu kayıt sonradan değişti. Önce sonraki işlemi geri alın.';
  const taken = step.before.map((old) => old && free(old)).find(Boolean); if (taken) return `Geri alınamadı: ${taken}`;
  if (step.back) step.back(); else step.touched.forEach(([t, id], i) => (step.before[i] ? db[t].set(id, step.before[i]) : db[t].delete(id)));
  log.splice(log.indexOf(step), 1); return '';
}
export function undoKey(db, { free, done }) {
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'z' || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.defaultPrevented) return;
    if (e.target.closest?.('textarea, [contenteditable], input:not([type=checkbox], [type=radio], [type=button], [type=submit])') || document.querySelector('dialog:modal')) return; // typing has an undo of its own; behind a dialog nobody sees what happens
    const step = log.at(-1); if (step) { e.preventDefault(); done(undo(db, step, free), step.touched); }
  });
}
