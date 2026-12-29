// Runs inside the page of test-assets.mjs, after assets/approval.js: who has the request after each step.
window.T = [];
const F = (s) => ({ steps: [{ role: 'bolge' }, { role: 'genel', over: 50000 }], staff: s }), chain0 = chain, act0 = act; { const chain = (r, s, t) => chain0(r, F(s), t), act = (r, s, ...x) => act0(r, F(s), ...x), eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); T.push([m, ok ? 'ok' : JSON.stringify(a) + ' / ' + JSON.stringify(b)]); };
const S = (x = {}) => ({ bolge: { id: 'selin', away: x.b }, genel: { id: 'haluk', away: x.g } });
const R = (total) => ({ by: 'murat', total, log: [{ at: 1, who: 'murat', type: 'send' }] });
const a = (r, s, t, who, type, x = {}, rev = r.log.length) => act(r, s, t, who, rev, { type, ...x });
let s = S(), r = R(50000); eq(a(r, s, 5, 'selin', 'approve'), '', 'region signs'); eq(chain(r, s, 6).state, 'ready', 'exactly 50.000 stops at region');
r = R(50001); a(r, s, 5, 'selin', 'approve'); let c = chain(r, s, 6); eq([c.state, c.has.id, c.since], ['wait', 'haluk', 5], 'over the limit goes on');
eq(a(r, s, 7, 'selin', 'undo'), '', 'undo'); c = chain(r, s, 8); eq([c.has.id, c.since, r.log.length], ['selin', 1, 3], 'undo gives the old age back, log grows');
a(r, s, 9, 'selin', 'approve'); a(r, s, 10, 'haluk', 'approve'); eq(a(r, s, 11, 'selin', 'undo') !== '', true, 'undo refused after the next signature');
r = R(60000); a(r, s, 2, 'selin', 'approve'); a(r, s, 3, 'haluk', 'back', { text: 'x' }); eq(chain(r, s, 4).has.id, 'murat', 'back to the branch');
let k = structuredClone(r); a(k, s, 5, 'murat', 'send', { same: true }); eq(chain(k, s, 6).has.id, 'haluk', 'same content: to who sent it back');
a(r, s, 5, 'murat', 'send'); eq(chain(r, s, 6).has.id, 'selin', 'changed: from the start');
r = R(60000); eq(a(r, s, 2, 'haluk', 'approve') !== '', true, 'not your turn'); eq(a(r, s, 2, 'selin', 'approve', {}, 0) !== '', true, 'stale rev refused');
s = S({ b: { from: 2, until: 9, deputy: 'derya' } }); r = R(60000); eq(chain(r, s, 3).has, { id: 'derya', for: 'selin' }, 'stand-in'); eq(chain(r, s, 9).has.id, 'selin', 'back from leave');
s = S({ b: { from: 2, until: 9, deputy: 'murat' } }); eq(chain(r, s, 3).has.id, 'haluk', 'stand-in is the requester: one up');
a(r, s, 3, 'haluk', 'approve'); eq(chain(r, s, 4).state, 'ready', 'the top one stands in: one press signs both'); a(r, s, 5, 'haluk', 'undo'); eq(chain(r, s, 6).signed.length, 0, 'and undo takes both back');
s = S({ g: { from: 2, until: 9, deputy: 'selin' } }); r = R(60000); a(r, s, 3, 'selin', 'approve'); eq(chain(r, s, 4).has, { id: 'haluk', until: 9 }, 'the same person cannot be both signatures');
s = S(); r = { ...R(20000), by: 'selin' }; r.log[0].who = 'selin'; eq(chain(r, s, 2).has, { id: 'haluk', for: 'selin' }, 'own request goes one up'); r = { ...R(60000), by: 'haluk' }; a(r, s, 2, 'selin', 'approve'); eq(chain(r, s, 3).has, { id: 'haluk', own: true }, 'the last one: marked as own'); }
