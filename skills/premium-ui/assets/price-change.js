// Bulk price change: the arithmetic, no screen. Rules: references/panel-patterns.md §8d. Run plan() again on the server.
// Prices are whole kuruş (1249,90 → 124990), never floats.
const NEAR = { '0,10': [10, 0], '0,50': [50, 0], '1,00': [100, 0], ',90': [100, 90] }; // [step, ending]
export function newPrice(old, percent, near) { // rounds to the nearest; a rise never ends below the old price, a cut never above it
  const [step, end] = NEAR[near], raw = old * (1 + percent / 100);
  let p = Math.round((raw - end) / step) * step + end;
  if (percent > 0) while (p < old) p += step; if (percent < 0) while (p > old) p -= step;
  return p > 0 ? p : old;
}
export function plan(items, percent, near, typed = {}) { // typed: { id: kuruş } edited by hand; a new rule doesn't touch them
  return items.map((it) => {
    const hand = it.id in typed, to = hand ? typed[it.id] : it.campaign ? it.price : newPrice(it.price, percent, near);
    const real = (to / it.price - 1) * 100, why = [];
    if (it.campaign && !hand) why.push('Kampanyada, dokunulmadı');
    else if (to < it.cost) why.push('Alışın altında');
    else if (!hand && Math.abs(real - percent) > 3) why.push(to === it.price ? 'Yuvarlama artışı yuttu' : 'Yuvarlama oranı bozdu');
    return { ...it, to, hand, real, why, changes: to !== it.price };
  });
}
export function undo(current, applied) { // applied: [{ id, from, to }]; a price somebody changed since stays, and is reported
  const back = [], kept = [];
  for (const a of applied) (current[a.id] === a.to ? back : kept).push(a);
  back.forEach((a) => { current[a.id] = a.from; }); return { back, kept };
}
