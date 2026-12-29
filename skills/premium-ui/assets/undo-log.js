// Undo one action, not the whole state: later work by anybody stays. Rules: references/panel-patterns.md §12.
//   const step = commit(db, [['appts', 7]], () => { db.appts.get(7).start = '13:40'; });  toast('Taşındı', { action: 'Geri al', onAction: () => toast(undo(db, step, free) || 'Geri alındı') });
// db = { appts: Map(id → record), … }; free(record) → '' or the reason its old place is taken
const log = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function commit(db, touched, change) {          // touched: [['appts', 7], …]
  const before = touched.map(([t, id]) => structuredClone(db[t].get(id))); change();
  const step = { touched, before, after: touched.map(([t, id]) => structuredClone(db[t].get(id))) };
  log.push(step); return step;
}
export function undo(db, step, free = () => '') {      // '' = done, otherwise the sentence to show
  if (!log.includes(step)) return 'Bu işlem zaten geri alındı.';
  if (step.touched.some(([t, id], i) => !same(db[t].get(id), step.after[i]))) return 'Bu kayıt sonradan değişti. Önce sonraki işlemi geri alın.';
  const taken = step.before.map((old) => old && free(old)).find(Boolean); if (taken) return `Geri alınamadı: ${taken}`;
  step.touched.forEach(([t, id], i) => (step.before[i] ? db[t].set(id, step.before[i]) : db[t].delete(id)));
  log.splice(log.indexOf(step), 1); return '';
}
