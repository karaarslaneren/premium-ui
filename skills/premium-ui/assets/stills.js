// The same control without 3D: a few stills shot from the scene, one per stop.
// Reduced motion, data saver, no WebGL2, and the first seconds before the canvas is live.
export function stills(host, input, files) {
  const img = host.querySelector('.subject img'), fine = input.step, stop = (input.max - input.min) / (files.length - 1); let want = '';
  const live = () => host.classList.contains('live');
  const show = () => { if (live()) return; const src = files[Math.round((input.value - input.min) / stop)];
    if (src === want) return; want = src; const next = new Image(); next.src = src;
    next.decode().then(() => { if (want === src) img.src = src; }).catch(() => {}); };        // the old picture stays until the new one is ready
  const steps = () => { input.step = live() ? fine : stop; }; steps();                        // only positions that have a picture
  new MutationObserver(steps).observe(host, { attributeFilter: ['class'] });
  input.addEventListener('input', show);
  for (const e of ['pointerenter', 'focus']) input.addEventListener(e, () => files.forEach((f) => { new Image().src = f; }), { once: true });
}
