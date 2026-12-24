# 3D and WebGL: a tier, not a default

Many award-winning sites use WebGL, but the good ones use it for atmosphere
and framing, not spectacle. It costs weight, battery and accessibility, so
it is an opt-in tier with a fallback.

## 1. When it earns its place

Use it only when one of these is true, and say which in the plan:

- The product is a **physical thing or place** whose shape matters
  (a building, a device, furniture, a vehicle, a campus): a model the
  visitor can turn or fly through explains it better than photos.
- The signature moment needs **depth or particles** that SVG/CSS can't
  carry (thousands of points becoming a map, a material changing).
- The user asked for it, and the audience is on desktop or recent phones.

Otherwise: SVG, CSS 3D transforms (`perspective`, `rotateX/Y`) and
scroll-scrubbed images give 80 % of the effect at 5 % of the cost.

## 2. Stack

- **three.js** (most common), or **React Three Fiber** + drei in React
  projects; **OGL** when you need tiny shaders without a scene graph.
- Models: glTF/GLB, Draco- or Meshopt-compressed, textures as KTX2;
  bake lighting and shadows into textures instead of computing them live.
- Drive the camera with the same scroll timeline as the DOM (GSAP
  timeline → camera position/target keys), so 3D and text move as one.

## 3. Budget and tiers

| Tier | Detect | What runs |
| --- | --- | --- |
| High | desktop, `navigator.hardwareConcurrency >= 8`, no `saveData` | full model, post-processing, particles |
| Mid | recent phone / laptop | reduced DPR (`Math.min(devicePixelRatio, 1.5)`), no post-processing, fewer particles |
| Low / fallback | no WebGL2, `prefers-reduced-motion`, `saveData`, low memory, failed context | a still render (pre-rendered image/video poster) and the normal HTML content |

- Per-frame work under ~4 ms; pause the render loop when the canvas is off
  screen (IntersectionObserver) or the tab is hidden.
- Load the 3D chunk lazily after first paint; the LCP element is never the
  canvas. Total 3D payload under ~2 MB.
- Measure with DevTools at 4× CPU slowdown; if it drops below ~50 fps,
  move down a tier.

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
- Portrait: give each scene a bounding box and fit it to the space the text
  leaves (measure the text element), not to the viewport.
- Section height rules must hang on a class set before first paint; adding
  them when WebGL is ready shifts the page and breaks anchors.
- A character that looks at the pointer (offset from its projected screen
  position, eased) and lights up when the pointer is near is a strong
  signature for a brand with a face. Idle: follow the nearest moving object.
- Fallback: transparent stills shot from the same scenes
  (`Emulation.setDefaultBackgroundColorOverride` alpha 0), shown under
  reduced motion, no WebGL2, saveData or context loss.
