// boot.js: decides, then loads three.js only after the page has painted and only when the section is near.
// Kept free of three.js so that a phone on data saver downloads ~1 KB instead of ~200 KB.
export function boot(host, load) {
  const ok = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  const start = () => ok() && load().catch((e) => console.warn('3D skipped, still stays:', e.message));
  new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect();
    // Not the load event: one slow third-party font or tag would hold the scene back for seconds.
    requestAnimationFrame(() => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(start, { timeout: 2000 }));
  }, { rootMargin: '50% 0px' }).observe(host);
}
