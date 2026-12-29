// stage.js: one art-directed three.js scene inside a normal page (three r188, WebGLRenderer).
// The page works without it: the <img> still is the first paint, the canvas replaces it once a frame is ready.
//
//  .stage          section, position: relative
//    .subject      an EMPTY-looking grid cell: CSS decides where the object sits, on every screen size
//      <img>       the still, shot from this same scene (snapshot())
//    <canvas>      added here, covers the section, never takes pointer events
//
// world = build(THREE) returns:
//   scene, camera          camera placed by hand (distance = perspective); never moved to make things fit
//   box: THREE.Box3        what must be visible, shadow included
//   fit: 'contain'|'cover'
//   key: { light, spread } DirectionalLight + softness (size of the lamp relative to its distance)
//   sky: light | null      a second DirectionalLight used as the sky: one direction per sample = real ambient occlusion
//   up: Vector3            normal of the ground (default +y)
//   far                    how far away the sky light stands (scene units, outside the scene)
//   onsample(u, v)         optional, called before each sample
//   update(dt) -> bool     true while something still moves
import * as THREE from 'three';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const halton = (i, b) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };

// The whole sky, one direction per sample. A scene can bring its own (a window only sees half of it).
// `up` is the normal of the surface the object lies on.
const Y = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion();
const dome = (l, u, v, up = Y, far = 16) => { const y = .22 + .78 * u, q = Math.sqrt(1 - y * y), a = v * Math.PI * 2;
  l.position.set(Math.cos(a) * q, y, Math.sin(a) * q).applyQuaternion(turn.setFromUnitVectors(Y, up)).multiplyScalar(far).add(l.target.position); };

// A studio without a download: glowing cards in a dark room, turned into an environment map.
export function softboxes(renderer, cards, ground = 0x202020) {
  const s = new THREE.Scene(); s.background = new THREE.Color(ground);
  for (const { at, size, power, color = 0xffffff } of cards) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: 2 }));
    m.position.set(...at); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}

export async function stage(host, build, { samples = 64, perFrame = 4, maxRatio = 1.5, tone = THREE.AgXToneMapping, exposure = 1 } = {}) {
  const cell = host.querySelector('.subject'), canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'stage-canvas';
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const w = await build(THREE, r); // may yield between heavy steps
  const { scene, camera, box, key, sky } = w;

  // Every sample is drawn into `one`, blended into `sum` as a running average, then toned to the screen.
  const opt = { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
  const one = new THREE.WebGLRenderTarget(4, 4, opt), sum = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false;
  const vs = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const mix = new THREE.ShaderMaterial({ uniforms: { t: { value: one.texture }, a: { value: 1 } }, vertexShader: vs, depthTest: false, depthWrite: false, toneMapped: false,
    fragmentShader: 'uniform sampler2D t; uniform float a; varying vec2 u; void main(){ gl_FragColor = min(texture2D(t, u), vec4(8.)) * a; }',
    transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor });
  const out = new THREE.ShaderMaterial({ uniforms: { t: { value: sum.texture }, grain: { value: 1 } }, vertexShader: vs, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    fragmentShader: `uniform sampler2D t; uniform float grain; varying vec2 u; void main(){ vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb / max(c.a, 1e-4), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      c.a = mix(floor(c.a * 127. + .5) / 127., c.a, grain); // still: WebP stores alpha losslessly, so grain in a soft shadow makes the file several times heavier
      gl_FragColor = vec4((gl_FragColor.rgb + grain * (n - .5) / 255.) * c.a, c.a); }` });
  r.toneMapping = tone; r.toneMappingExposure = exposure;

  let W = 1, H = 1, ratio = 1, offX = 0, offY = 0, per = perFrame;
  const pts = Array.from({ length: 8 }, () => new THREE.Vector3());
  // Fit by lens (zoom + shift), not by moving the camera: perspective, light and still stay identical on every screen.
  function frame(area) {
    camera.aspect = W / H; camera.zoom = 1; camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    pts.forEach((p, i) => { p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
    const bw = (x1 - x0) * W / 2, bh = (y1 - y0) * H / 2;
    camera.zoom = (w.fit === 'cover' ? Math.max : Math.min)(area.w / bw, area.h / bh);
    offX = W / 2 + (x0 + x1) / 2 * camera.zoom * W / 2 - (area.x + area.w / 2);
    offY = H / 2 - (y0 + y1) / 2 * camera.zoom * H / 2 - (area.y + area.h / 2);
    camera.setViewOffset(W, H, offX, offY, W, H); camera.updateProjectionMatrix();
    return bw / bh;
  }
  function size(width, height, dpr, area) {
    W = width; H = height; ratio = dpr; r.setPixelRatio(dpr); r.setSize(W, H, false);
    const x = Math.floor(W * dpr), y = Math.floor(H * dpr); one.setSize(x, y); sum.setSize(x, y);
    return frame(area);
  }

  const dir = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), home = new THREE.Vector3();
  let n = 0;
  function sample() {
    const i = n++;
    // Lamp: a point on its disc. Sky: a direction from the dome. Lens: a sub-pixel step (this is the anti-aliasing).
    home.copy(key.light.position); dir.copy(home).sub(key.light.target.position); const far = dir.length(); dir.normalize();
    side.set(0, 1, 0).cross(dir).normalize(); up.copy(dir).cross(side);
    const a = halton(i, 2) * Math.PI * 2, q = Math.sqrt(halton(i, 3)) * key.spread * far;
    key.light.position.addScaledVector(side, Math.cos(a) * q).addScaledVector(up, Math.sin(a) * q);
    if (sky) (w.dome || dome)(sky, halton(i, 5), halton(i, 7), w.up, w.far);
    w.onsample?.(halton(i, 11), halton(i, 13)); // e.g. move a bounce light to another spot
    camera.setViewOffset(W, H, offX + (halton(i, 2) - .5) / ratio, offY + (halton(i, 3) - .5) / ratio, W, H);
    r.setRenderTarget(one); r.clear(); r.render(scene, camera);
    key.light.position.copy(home);
    quad.material = mix; mix.uniforms.a.value = 1 / n; mix.blendAlpha = 1 / n;
    r.autoClear = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(sum); r.render(quad, flat); r.autoClear = true; r.shadowMap.autoUpdate = true;
  }
  function present() { quad.material = out; r.setRenderTarget(null); r.render(quad, flat); }

  let raf = 0, last = 0, seen = false, slow = 0, dead = false; const stats = { frames: 0, moving: 0, samples: 0, sleeping: true };
  function tick(now) {
    raf = 0; const gap = now - last, dt = Math.min(.05, gap / 1000 || .016); last = now;
    const moving = w.update(dt); if (moving) { n = 0; stats.moving++; }
    // Too slow while moving: fewer samples first, then fewer pixels. Never the other way round: edges are what people see.
    if (moving && gap > 24 && gap < 200 && ++slow > 6) { slow = 0; if (per > 1) per--; else if (ratio > 1) layout(1); }
    for (let k = 0; k < per && n < samples; k++) sample();
    present(); stats.frames++; stats.samples = n; stats.per = per; stats.ratio = ratio;
    if (!host.classList.contains('live')) host.classList.add('live');
    if (moving || n < samples) wake(false); else stats.sleeping = true;
  }
  function wake(restart = true) { if (restart) n = 0; if (!raf && seen && !document.hidden && !dead) { if (stats.sleeping) { last = performance.now(); stats.sleeping = false; } raf = requestAnimationFrame(tick); } }
  const sleep = () => { cancelAnimationFrame(raf); raf = 0; stats.sleeping = true; };
  function layout(dpr) {
    const a = host.getBoundingClientRect(), c = cell.getBoundingClientRect();
    size(Math.round(a.width), Math.round(a.height), Math.min(devicePixelRatio, typeof dpr === 'number' ? dpr : maxRatio), { x: c.left - a.left, y: c.top - a.top, w: c.width, h: c.height });
    camera.updateMatrixWorld(); w.onlayout?.((v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; });
    wake();
  }

  host.append(canvas);
  await r.compileAsync(scene, camera);
  // failIfMajorPerformanceCaveat lets some software renderers through (~340 ms a sample): time a few before the still is replaced.
  // The best of up to six counts, not the average: a computer busy for a moment is not a slow one.
  layout(); const gl = r.getContext(), done = () => { present(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };
  sample(); done(); let ms = Infinity; for (let k = 0; k < 6 && ms > 30; k++) { const t0 = performance.now(); sample(); done(); ms = Math.min(ms, performance.now() - t0); } n = 0;
  if (ms > 60) { canvas.remove(); r.dispose(); r.forceContextLoss(); throw new Error(`${Math.round(ms)} ms per sample`); }
  new ResizeObserver(() => layout()).observe(host);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? wake(n === 0) : sleep(); }, { rootMargin: '10% 0px' }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake(false)));
  const drop = () => { dead = true; sleep(); host.classList.remove('live'); }; // the still comes back
  canvas.addEventListener('webglcontextlost', drop); reduced.addEventListener('change', () => reduced.matches && drop());

  return { wake, stats, world: w, renderer: r,
    // The fallback image comes from the scene itself: same camera, same light, transparent.
    snapshot(width, pad = .35, page = '', count = 256, type = 'image/webp', q = .82) { // pad must equal --pad in the CSS; page = the page colour: a flat still is 3-4x lighter than one with alpha
      sleep(); const aspect = size(1000, 1000, 1, { x: 0, y: 0, w: 1000, h: 1000 }), h = Math.round(width / aspect);
      const f = 1 / (1 + 2 * pad); size(width, h, 1, { x: width * pad * f, y: h * pad * f, w: width * f, h: h * f }); n = 0; while (n < count) sample(); out.uniforms.grain.value = 0; present(); out.uniforms.grain.value = 1;
      if (!page) return canvas.toDataURL(type, q);
      const flat2d = Object.assign(document.createElement('canvas'), { width, height: h }), c = flat2d.getContext('2d'); c.fillStyle = page; c.fillRect(0, 0, width, h); c.drawImage(canvas, 0, 0); return flat2d.toDataURL(type, q);
    },
    // ms per sample on this GPU: draw k samples, then force the GPU to finish by reading one pixel.
    cost(k = 40) { sleep(); const gl = r.getContext(), px = new Uint8Array(4), done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      n = 0; r.info.autoReset = false; sample(); present(); done(); r.info.reset(); sample(); const calls = r.info.render.calls, tris = r.info.render.triangles; r.info.autoReset = true; done(); const t = performance.now(); n = 0; for (let i = 0; i < k; i++) sample(); present(); done(); const ms = (performance.now() - t) / k; layout(); return { ms, calls, tris }; } };
}
