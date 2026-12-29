// Stock count while the shop stays open: the arithmetic, no screen. Rules: references/panel-patterns.md §8e.
// Each line remembers the stock on record at the moment it was counted.
const tidy = (n) => +n.toFixed(3); // 2,1 kg + 0,2 kg is 2,3, not 2,3000000000000003
export function enter(line, qty, stockNow, add) { // add: the same product found on a second shelf
  if (!add || line.count === null) { line.count = qty; line.base = stockNow; line.moved = false; }
  else { line.count = tidy(line.count + qty); if (stockNow !== line.base) line.moved = true; } // sold between the two shelves: nobody can say from which
  return line;
}
export function result(lines, uncounted = 'keep') { // only differences are written, so sales made since the count stay deducted
  return lines.filter((l) => l.count !== null || uncounted === 'zero')
    .map((l) => ({ id: l.id, diff: l.count === null ? -l.stock : tidy(l.count - l.base), recount: !!l.moved }));
}
export function readField(text, codes) { // one field takes both: '12' is a quantity, a scanned code is the next product
  const t = text.trim(); if (codes.has(t)) return { product: codes.get(t) };
  if (/^\d{8,14}$/.test(t)) return { unknown: t }; // a barcode we don't have, never a quantity of 8 billion
  return /^\d{1,5}([.,]\d{1,2}|,\d{3})?$/.test(t) ? { qty: +t.replace(',', '.') } : { bad: t }; // '1.250' may be 1250 or 1,25: ask
}
