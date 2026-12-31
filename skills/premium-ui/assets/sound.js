// A short sound without a file: the new order in the kitchen, a tuner's two strings. Rules: references/interaction.md §5, panel-patterns.md §15c.
//   button.onclick = async () => { await sound.on(); sound.tone([440, 442], { secs: 4 }); };      two notes a hair apart: the beat a tuner listens for
//   const ring = bell({ play: () => sound.chime(), mute: () => show('Ses kapalı. Açmak için dokunun') }); setInterval(() => ring(waiting.map((o) => o.id)), 1000);
// Browsers keep a page silent until somebody touches it. A kitchen screen that reloaded at night is mute, looks fine, and orders pile up: `mute` must be seen.
let ctx = null;
export const sound = {
  ready: () => ctx?.state === 'running',
  async on() { // from a tap or a key; again after the phone was locked (Safari: "interrupted")
    ctx ??= new AudioContext(); if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    return ctx.state === 'running';
  },
  use(c) { ctx = c; }, // an OfflineAudioContext, to test or to draw the wave from
  tone(freqs, { secs = 1.2, volume = .25, at = 0 } = {}) { // together; → stop()
    if (!ctx) return () => {}; const t = ctx.currentTime + at, out = ctx.createGain(); out.connect(ctx.destination);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(volume, t + .012); out.gain.setValueAtTime(volume, t + Math.max(.012, secs - .12)); out.gain.linearRampToValueAtTime(0, t + secs); // no ramp: it clicks
    const all = [freqs].flat().map((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = 1 / [freqs].flat().length; o.connect(g).connect(out); o.start(t); o.stop(t + secs + .02); return o; });
    return () => { const n = ctx.currentTime; out.gain.cancelScheduledValues(n); out.gain.setTargetAtTime(0, n, .02); all.forEach((o) => { try { o.stop(n + .12); } catch {} }); };
  },
  chime(notes = [659, 880], opts = {}) { if (!sound.ready()) return false; notes.forEach((f, i) => sound.tone([f, f * 2.01], { secs: .5, at: i * .18, ...opts })); return true; },
};
// Rings when something new is waiting, then every so many seconds until nobody waits. → 'quiet' | 'rang' | 'wait' | 'mute'
export function bell({ play, mute = () => {}, every = 25, now = Date.now }) {
  let last = -Infinity, known = new Set();
  return (ids) => { const fresh = ids.some((i) => !known.has(i)); known = new Set(ids); if (!ids.length) return 'quiet'; if (!fresh && now() - last < every * 1000) return 'wait'; if (play()) { last = now(); return 'rang'; } last = -Infinity; mute(ids.length); return 'mute'; }; // mute: tried again on the next call, so it rings the moment sound is back
}
