# 3D and WebGL: a tier, not a default

Many award-winning sites use WebGL, but the good ones use it for atmosphere
and framing, not spectacle. It costs weight, battery and accessibility, so
it is an opt-in tier with a fallback.

## 1. When it earns its place, and what the scene shows

Use it when the product is a **physical thing or place** whose shape, light or assembly
matters, or when the user asked for it. "It needs depth or particles" is not a reason: a blob
or a particle cloud has no variable, so it fits any brand. Otherwise SVG, `drawing.md` and
`depth.md` give most of the effect at a fraction of the cost.

Get the scene from a truth about the product:

1. Write the truth as a sentence with a quantity or a constraint: "weak rock comes out in
   short pieces", "every piece holds the next, no nails", "the sun reaches 5 m in at noon".
2. Name the real object where the trade sees it: the core tray, the joint, the empty room.
3. Map one variable to geometry, position or light.
4. Allow only the movement the real thing makes: joinery slides in its plane, it doesn't
   tumble or float.
5. The number in the headline comes from the same array as the geometry.
6. Draw frame 0 and the last frame as stills. If they don't hold as pictures, stop.

Check: change one data value; shape and text must both change. Cover the logo: can the trade
still be named?

## 1b. Which question does it answer, and does it ship live?

**Three.js can be the camera, not the cargo.** Count the answers the control has. Up to about six
(sizes, thicknesses, finishes): shoot one still per answer with `api.snapshot()` and ship only the
pictures, with `assets/stills.js` (measured: four stills 33-133 KB, three.js alone 159 KB). Go live
only when the answer lies between the stops.

| Visitor asks | Scene | Ship |
| --- | --- | --- |
| What is inside, why does it cost more? | cutaway; the slider changes the layer that matters | stills; flat layers need no 3D: `depth.md` §8 |
| How big is it? | the product beside a thing everyone has held, which never changes | stills |
| Matt or gloss? | same colour, same light, only the finish differs; the light moves | live |
| How does it go together? (not built yet) | parts in the real order, along the real axis | stills per step |

Not 3D: what a photo answers, food, people, existing places, a service, or when nobody can supply the
real dimensions. Spectacle: a product turning by itself, parts flying apart, camera flights.
**Reduced motion removes the movement, not the answer:** the control still works, on the stills.

- Cutaway: cut faces get one flat, saturated colour; coils and rods stay whole; every pipe ends
  somewhere. Sizes: `box` is the *largest* variant, so changing size never zooms.
- Finish: `softboxes()` blurs too much for window bars, use `fromScene(scene, 0)`; match real samples.

A cutaway for anything turned, no clipping planes; `outline` is the closed wall as [radius, height]:

```js
export function sliced(THREE, outline, skin, cut, open, seg = 96) {   // open = the slice left out, in radians; materials side: 2
  const g = new THREE.Group(), pts = outline.map(([x, y]) => new THREE.Vector2(x, y)), a = open / 2, len = Math.PI * 2 - open;
  g.add(new THREE.Mesh(new THREE.LatheGeometry([...pts, pts[0]], seg, a, len), skin));
  const face = new THREE.ShapeGeometry(new THREE.Shape(pts));         // the cut face is the wall's own outline
  for (const phi of [a, a + len]) { const m = new THREE.Mesh(face, cut); m.rotation.y = phi - Math.PI / 2; g.add(m); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g;
}
```

The slice opens towards `+z`, the camera's side; `open` of about 100° (`Math.PI * .55`) shows both walls and the floor. A pot with a wall of `w`:
`[[0,0],[1.35,0],[1.5,.15],[1.5,1.9],[1.5-w,1.9],[1.5-w,w+.12],[1.5-w-.12,w],[0,w]]`. Two of them side by side, thin and thick, answer "neden bu daha pahalı?"
without a word: the same from outside, the wall in one loud colour. Cut faces with `MeshBasicMaterial`, so no light changes them. Fine stripes on the skin are
the shadow falling on itself: in a scene of your own `light.shadow.normalBias = .04`.

## 2. Art direction: a photograph, not a demo

- **One lamp, one sky.** Hard single shadows and a glossy default material are the demo look.
  `assets/stage.js` moves the lamp over its disc and the sky over its dome, a few samples per
  frame while moving, averaged up to 64-192 when still, then stops the loop. That gives soft
  shadows, real occlusion and smooth edges with no HDR file, baking or post-processing.
- **The object lies on the page:** transparent canvas, a `ShadowMaterial` floor tinted with a
  dark shade of the page colour. The page is one colour field; the object brings two or three
  material colours. No visible canvas edge, no black shadow.
- **Fit by lens, never by moving the camera:** CSS reserves an empty cell, the harness zooms
  and shifts the lens onto it. Perspective stays the same everywhere, so still and canvas swap
  without a jump. Objects: long lens (fov 16-18). Rooms: ~36 with a level camera, so walls stay
  vertical. A phone may need the object turned (a long tray upright).
- **The still is shot by the scene itself** (`api.snapshot(1400, .35, '#1f7672')`) and is the
  first paint and the fallback. Flattened on the page colour it is 3-4x lighter than with alpha;
  fade its rim, because WebP lands 1-2 levels off the page colour. Reduced motion can get
  another frame through `<picture>` (the finished door).

```html
<section class="stage" id="stage">
  <div class="over"><h1><span id="n">24</span> tuğla, tek harman</h1></div>
  <div class="subject"><img src="tugla.webp" width="1400" height="1400" alt="Üst üste dizilmiş 24 el yapımı tuğla" fetchpriority="high"></div>
</section>
<script type="module">
import { boot } from './stage-boot.js';                       /* no three.js in here */
const host = document.getElementById('stage');
boot(host, async () => {                                       /* not called without WebGL2, on data saver, with reduced motion */
  const { stage } = await import('./stage.js');                /* imports 'three': bundle it */
  window.api = await stage(host, (await import('./scene.js')).build, { samples: 128 });
});
</script>
```
```css
.stage { position: relative; overflow: clip; display: grid; grid-template-columns: 2fr 3fr; min-height: 100svh; align-items: center; }
.over { position: relative; z-index: 1; }
.stage-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0; }
.stage.live .stage-canvas { opacity: 1; } .stage.live .subject img { visibility: hidden; }
.subject { position: relative; height: 70svh; }
/* .35 = the room snapshot() leaves around the object for its shadow */
.subject img { position: absolute; inset: -35%; width: 170%; height: 170%; max-width: none; object-fit: contain;
  mask: linear-gradient(90deg, #0000, #000 12%, #000 88%, #0000), linear-gradient(#0000, #000 12%, #000 88%, #0000); mask-composite: intersect; } /* or its box shows */
```
```js
// scene.js
const COUNT = 24, W = 1, H = .28, D = .48;                     // the truth: one kiln load
export function build(THREE) {
  const scene = new THREE.Scene(), box = new THREE.Box3();
  const clay = new THREE.MeshStandardMaterial({ color: '#b4532f', roughness: .95 });
  for (let i = 0; i < COUNT; i++) {                            // 8 a layer, every other layer turned
    const y = Math.floor(i / 8), k = i % 8, m = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), clay);
    m.position.set((k % 2 - .5) * 1.04, H * (y + .5) * 1.06, (Math.floor(k / 2) - 1.5) * .52);
    const g = new THREE.Group(); g.rotation.y = y % 2 ? Math.PI / 2 : 0; g.add(m);
    m.castShadow = m.receiveShadow = true; scene.add(g);
  }
  document.getElementById('n').textContent = COUNT;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#2b3a24', opacity: .5 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const light = (power, x, y, z, map) => { const l = new THREE.DirectionalLight('#fff', power); l.position.set(x, y, z); l.castShadow = true;
    l.shadow.mapSize.set(map, map); Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 40 }); l.shadow.normalBias = .02; scene.add(l, l.target); return l; };
  const lamp = light(3, -5, 7, 3, 1024), sky = light(1.4, 0, 16, 0, 512);
  const camera = new THREE.PerspectiveCamera(17, 1, .1, 100); camera.position.set(6, 6, 12); camera.lookAt(0, .4, 0);
  scene.add(new THREE.HemisphereLight('#fff', '#c3cbb2', .7)); // the page colour bounces into the dark sides
  scene.updateMatrixWorld(true); scene.children.forEach((o) => o.isGroup && box.expandByObject(o));
  return { scene, camera, box, fit: 'contain', key: { light: lamp, spread: .12 }, sky, update: () => false };
}
```

`update(dt)` returns true while something moves (scroll-driven: ease towards the scroll
progress and call `api.wake()` in the scroll listener). `tone`: Neutral keeps material colours,
AgX suits a sunlit room.

## 3. Stack and budget

- **three.js `WebGLRenderer`** for one signature scene (~200 KB gzip bundled; tree-shaking saves
  little). `WebGPURenderer` + TSL only when you need compute: still called experimental (r188),
  no `ShaderMaterial`, `onBeforeCompile` or `EffectComposer`. React: React Three Fiber.
- Bundle it. Without a bundler, a CDN's minified module still pulls the core unminified; the import map
  can redirect both (159 KB; for a client, copy the two files to its own server):
  `"three": "…/three.module.min.js", "…/three.core.js": "…/three.core.min.js"`. Models: glTF, Meshopt or Draco, KTX2 textures; whole payload under ~2 MB.
- three.js loads after first paint, near the viewport. Don't wait for `load`: one slow font holds
  it back. The LCP element is the still.
- **Measure, don't guess the device:** over 24 ms a frame while moving, drop samples 4 → 1, then
  the pixel ratio to 1 (the harness does this). CPU throttling doesn't slow the GPU: test one
  real mid-range phone.
- Check: frames drawn in the second after settling = 0, and off screen = 0 (`api.stats.frames`).
- No WebGL2, reduced motion, `saveData`: the still, and three.js is never requested. Software drawing
  (over 60 ms a sample at best) and a lost context: back to the still.

| Symptom | Cause |
| --- | --- |
| All custom materials look the same | three reuses the first `onBeforeCompile` shader: set `customProgramCacheKey` |
| Bright line in room corners | back faces in the shadow map: `shadowSide = FrontSide`, let walls overlap |
| Wood turned greyish pink | AgX tone mapping: use Neutral |
| Speckled relief | detail smaller than a pixel: fade it with `fwidth` |
| Old AO, SSR or soft-shadow code fails | r188 removed `SAOPass`, `SSAOPass`, `GTAOPass`, `SSRPass`; `PCFShadowMap` is now the soft one |

## 4. Accessibility and content

- The canvas is decoration or illustration: `aria-hidden="true"` with the
  information also in HTML (labels, list of floors, the numbers).
- Pointer-driven rotation needs keyboard controls or is purely ambient.
- Reduced motion: still render, no camera flights.
- Text never lives only inside the canvas.

## 5. Log it

`learn.py build … --moves webgl-scene` so later projects see it was used
and don't reach for it by habit.

## 6. One live canvas across many scroll scenes (worked on a shipped product tour, Dec 2026)

- **Move the canvas into the active section** (`position: absolute` inside its
  sticky inner box) instead of fixing it to the viewport. A fixed canvas
  slides against the text while scrolling, so scenes overlap headings, worst
  on phones. Re-parenting keeps the WebGL context.
- **Hand over at the edge, without a fade.** Take the section entering in the
  scroll direction as soon as ~24 px of it shows; copy the last frame to a 2D
  canvas (`drawImage` right after `render`) and leave it in the section that
  is leaving. A fade plus a "most visible section" rule reads as late.
- Start the scene clock when the section top passes 80 % of the viewport and
  play faster than in a film (~1.6x). Keep progress while it is on screen;
  reset only once it has fully left.
- Build scenes in idle time and call `renderer.compile` + `initTexture`, or
  the first scroll into each scene drops frames.
- Portrait: fit each scene to the space the text leaves (§2, fit by lens), not to the viewport.
- Section height rules must hang on a class set before first paint; adding
  them when WebGL is ready shifts the page and breaks anchors.
- A character that looks at the pointer (offset from its projected screen
  position, eased) and lights up when the pointer is near is a strong
  signature for a brand with a face. Idle: follow the nearest moving object.
- Fallback: transparent stills shot from the same scenes
  (`Emulation.setDefaultBackgroundColorOverride` alpha 0), shown under
  reduced motion, no WebGL2, saveData or context loss.
