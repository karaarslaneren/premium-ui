// Approval chain: who has it and since when are computed from the log, never stored. Rules: references/panel-patterns.md §8g.
//   const flow = { steps: [{ role: 'bolge' }, { role: 'genel', over: 50000 }], staff: { bolge: { id: 'selin', away: { from, until, deputy: 'okan' } }, genel: { id: 'haluk' } } };
//   const r = { by: 'murat', total: 62400, log: [{ at, who: 'murat', type: 'send' }] };
//   chain(r, flow, now) → { state: 'wait', has: { id: 'selin' }, since, signed, rev }      act(r, flow, now, 'selin', rev, { type: 'approve' }) → '' or the sentence to show
// type: send (same: true when nothing that was signed changed) · approve · back (text) · undo · close (text) · order. The server runs act(); keep log rows insert-only.
const holder = ({ steps, staff }, role, r, signed, now) => { // the person; while away the stand-in; for their own request the next one up
  const p = staff[role], a = p.away, away = a && now >= a.from && now < a.until, free = (id) => id !== r.by && !signed.some((e) => e.who === id); // nobody signs their own request, or twice
  if (!away && p.id !== r.by) return { id: p.id };
  if (away && free(a.deputy)) return { id: a.deputy, for: p.id };
  const up = steps[steps.findIndex((s) => s.role === role) + 1]; if (up) return { id: staff[up.role].id, for: p.id };
  return away ? { id: p.id, until: a.until } : { id: p.id, own: true }; // the last one's own request: say so on the screen
};
export function chain(r, flow, now) {
  let signed = [], state = 'wait', since = 0, note;
  for (const e of r.log) {
    if (e.type === 'send') { if (!e.same) signed = []; state = 'wait'; since = e.at; }
    if (e.type === 'approve') signed = [...signed, ...e.roles.map((role) => ({ ...e, role, e }))];
    if (e.type === 'undo') signed = signed.filter((x) => x.e !== signed.at(-1).e);
    if (['back', 'close', 'order'].includes(e.type)) { state = e.type; since = e.at; note = e; }
  }
  const roles = flow.steps.filter((s) => !s.over || r.total > s.over).map((s) => s.role), role = roles[signed.length];
  if (state === 'wait') { since = Math.max(since, signed.at(-1)?.at ?? 0); if (!role) state = 'ready'; } // after an undo the old age comes back
  const has = state === 'wait' ? holder(flow, role, r, signed, now) : ['close', 'order'].includes(state) ? null : { id: r.by };
  return { roles, role, signed, state, since, note, has, rev: r.log.length };
}
export function act(r, flow, now, who, rev, e) { // rev: from the chain() the person was looking at
  const c = chain(r, flow, now), last = r.log.at(-1);
  if (e.type === 'undo') { if (last.type !== 'approve' || last.who !== who) return 'Geri alınamadı: sizden sonra işlem yapıldı.'; }
  else if (rev !== c.rev) return 'Bu talep siz bakarken değişti. Son halini açtık, yeniden bakın.';
  else if (c.has?.id !== who || c.state !== { approve: 'wait', back: 'wait', close: 'wait', order: 'ready', send: 'back' }[e.type]) return 'Bu talep şu an sizde değil.';
  const done = { at: now, who, ...e }; if (e.type === 'approve') Object.assign(done, { roles: [c.role], total: r.total }, c.has.for && { for: c.has.for });
  r.log.push(done);
  if (e.type === 'approve') { const n = chain(r, flow, now); if (n.state === 'wait' && n.has.id === who) done.roles.push(n.role); } // the next one up stood in: one press, both boxes
  return '';
}
