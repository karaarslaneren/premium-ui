# Art direction: pictures and type that carry the page

Motion lands only when the pictures are already strong. This file covers
what to do with the images a project has, what to ask for when it has
none, how to draw product visuals from real data, and how to make type
itself the image.

## 1. Inventory first

Before designing, list every usable visual in the project: `public/`,
`storage/app/public`, `assets/`, `static/`, CMS uploads, the live site, the
logo files (prefer SVG). For each: subject, size, ratio, quality (sharp?
noisy? watermark?). Note what's missing for the scene plan.

## 2. One treatment for every image

Photos from different sources look like a scrapbook. Give them one
treatment, chosen with the direction, applied in CSS so originals stay
untouched:

| Treatment | How | Suits |
| --- | --- | --- |
| Colour grade | `filter: saturate(.85) contrast(1.05) sepia(.08)` + a tinted overlay with `mix-blend-mode: soft-light` | warm, editorial, places |
| Duotone | grayscale image + two-colour gradient overlay with `mix-blend-mode: color` (or an SVG `feColorMatrix`) | bold, brand-heavy |
| Monochrome + accent | grayscale photos, one accent element in colour | serious, technical |
| Grain | SVG `feTurbulence` noise at 4–8 % opacity on top | film, craft, food |
| Brand-shape mask | `mask-image` / `clip-path: path()` with the motif from `high-end.md` §2 | everywhere the motif lives |

Crops follow intent: subject off-centre on the thirds, clear space where
type will sit, the same horizon height across a series. Set `object-fit:
cover` with an explicit `object-position` per image; never let the browser
centre a face out of frame.

Loading: modern formats (AVIF/WebP via the framework's image component),
explicit `width`/`height`, lazy below the fold, a blurred or dominant-colour
placeholder that matches the grade.

## 2b. The photos are small, dark or badly framed

What a small firm really sends: phone pictures through a chat app, a few hundred pixels wide.
Enlarging them makes the whole page look cheap.

- **The file sets the size.** Sharp on today's screens means drawn at half its pixel width: a
  900 px file is a 450 px picture. `verify.js` `imageQuality` reports files drawn beyond their pixels.
- Small ones work together: a tight row or contact sheet of eight at 200 px, captioned with facts
  ("Mart, Karşıyaka, 3 gün"), says more than one blurred hero. The first screen is then type
  (§4) or a drawing, not the least bad photo.
- Crop before you correct: cut to the hands, the joint, the plate. That removes the bin, the
  finger and the ceiling lamp. Then one treatment for all (§2).
- **Ask once for the originals,** in words the owner can follow: "WhatsApp'tan fotoğraf olarak
  değil, belge olarak gönderin; küçülmüyor."
- No AI enlarging or retouching of work, food, rooms or people: it invents the detail the customer
  is judging.

## 3. No photos? Write a shot list, then draw

Never fill gaps with stock or generated people. (In Turkey an AI picture or person that could sway a buyer
must be marked: `recipes.md` "What customers say".) Two things instead:

**A shot list in the reply**, so the user can get real photos:

```
Çekim listesi (Kargonet)
1. Hero — depoda raf arası, paketleyen eller, yatay 16:9, sağ üçte biri boş (başlık için), gün ışığı.
2. Kurye teslim anı — kapı eşiği, yüz yok, dikey 4:5.
3. Ekip — 3–5 kişi masada ekran başında, doğal, 3:2.
```

**Bespoke visuals from the product**, until photos arrive (and often
better than photos):

- **The real UI**, framed: screenshot the product's own screens (or
  rebuild the key widget in HTML with real data) inside a device or window
  frame that uses the direction's shape.
- **Diagrams from real data**, in SVG: a floor plan from room data, a map
  from coordinates, a flow from the actual pipeline steps, a timeline from
  real durations. Isometric works for buildings, warehouses and stacks
  (`transform: rotateX(55deg) rotateZ(-45deg)` on a flat SVG, or draw in
  isometric coordinates).
- **Objects of the product's world,** drawn in a technique that comes from how they
  are made (engraving, halftone, technical drawing, woven grid): rules and tested
  functions in `drawing.md`. A simple outline icon of the object is clip-art.

- **Things for sale are not illustrated away.** A drawing may show size, shape and colour, at one
  scale, and says that it is a drawing; whatever the text claims (half unglazed, a flaw) is visible
  in it. The real picture is one tap away ("Fotoğrafını isteyin"). One drawing recoloured six
  times is a placeholder.

**A place that waits for the photo.** The drawing stands in the photo's frame; the day `usta.jpg` lands in
the folder it takes over, with nobody touching the page:

```html
<figure class="slot" style="aspect-ratio: 4 / 5">
  <svg viewBox="0 0 400 500" role="img" aria-label="Şarj dinamosu, kesit"><!-- the drawing --></svg>
  <img src="/foto/usta.jpg" alt="Halil Usta tezgâhta marş motoru söküyor" width="1200" height="1500" hidden>
</figure>
```
```css
.slot { position: relative; margin: 0; overflow: clip; } .slot > * { position: absolute; inset: 0; width: 100%; height: 100%; } .slot img { object-fit: cover; }
```
```js
document.querySelectorAll('.slot img').forEach((img) => {
  const show = () => { if (!img.naturalWidth) return; img.hidden = false; img.previousElementSibling.setAttribute('hidden', ''); }; // no photo yet: the drawing stays, no broken-picture sign
  if (img.complete) show(); else img.addEventListener('load', show);
});
```

Write the file names, what each shows and its shape ("usta.jpg, dikey 4:5") into the reply: that is the client's list.
A note like "Fotoğraf yerine çizim" goes with the last drawing: `body:not(:has(.slot svg:not([hidden]))) .cizim-not { display: none }`.
No slot for a person: a door in place of the owner means nothing, leave the place out until the picture is there. Before launch remove the
slots that never got one, or their failed requests stay in the log.

Placeholders that must remain are honest and well-proportioned: the right
ratio, the grade colour, a small label ("Fotoğraf: depo, 16:9").

## 4. Type as image

When there are no pictures, or as the signature moment, type carries the
page:

- **Kinetic headline:** lines rise from a mask, a word swaps through the
  product's real values ("Trendyol → Hepsiburada → n11"), a number counts
  to the real figure. One per page.
- **Variable fonts:** animate `font-variation-settings` / `font-weight`
  with scroll or hover (weight 300 → 800 as a word comes into focus).
  Choose a variable face in `type-library.md` and load the axis range
  you use.
- **The word is the object** (`drawing.md` §3): set and cut so it looks like what it
  names, with the Turkish marks shaping the layout.
- **Scale as composition:** a single word at 18–30vw cropped by the
  viewport, or a number set huge with its unit small. Make it a scene's
  idea, not the footer's decoration (`high-end.md`, footer note).
- **Outline / fill play:** outline text that fills as you scroll (a
  `background-clip: text` gradient whose stop moves with scroll progress).

Keep real text real: selectable, translated, in the accessibility tree once.

## 5. Many videos on one page

A gallery of product clips (templates, case studies, UI loops) can carry a
page, if only what's visible costs anything:

```html
<figure class="clip">
  <video muted playsinline loop preload="none" poster="clip-first-frame.avif" data-src="clip.mp4" width="640" height="400"></video>
  <button type="button" hidden data-stop="Dalga animasyonunu durdur" data-play="Dalga animasyonunu oynat" data-again="Dalga animasyonunu baştan oynat"></button>
</figure>
```
```css
.clip { position: relative; margin: 0; }
.clip video { display: block; width: 100%; height: auto; }
.clip button { position: absolute; right: 12px; bottom: 12px; min-height: 44px; padding: 0 14px; border: 0; background: var(--ink); color: var(--bg); font: inherit; }
```
```js
const start = (v) => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
const io = new IntersectionObserver((entries) => entries.forEach(({ target: v, intersectionRatio: seen }) => {
  if (!seen) v.pause(); else if (seen >= .4 && !v.dataset.held) start(v);
}), { threshold: [0, .4] });
document.querySelectorAll('.clip').forEach((clip) => {
  const v = clip.querySelector('video'), b = clip.querySelector('button');
  const say = () => { b.textContent = v.ended ? b.dataset.again : v.paused ? b.dataset.play : b.dataset.stop; };
  for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, say);
  v.addEventListener('ended', () => { v.dataset.held = 1; }); // no loop: rests on its last frame
  b.onclick = () => { if (v.paused) { delete v.dataset.held; start(v); } else { v.dataset.held = 1; v.pause(); } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) v.dataset.held = 1; // poster, until asked
  b.hidden = false; say(); io.observe(v);
});
```

- **`held` is the visitor's word.** An observer that only knows "in view" starts a stopped clip again
  on the next scroll. Starting at 40 % seen, not 200 px early, also keeps a play-once film from
  ending below the fold.
- **The label follows the video's own events,** never the click: a phone saving battery refuses
  `play()`, and the button must then still say "oynat". `:paused` and `:playing` reached the last
  engine in Nov 2026 (Chrome 158): use them for looks only, older phones ignore the whole rule.
- Always a poster (the first frame, AVIF/WebP): screenshots, reduced motion
  and slow networks see it.
- Clips are short (4–8 s), silent, ≤ 1–2 MB, 720p at most, H.264 + a
  WebM/AV1 source; no `autoplay` attribute on more than the first screen.
- With dozens of clips, cap how many play at once (≈ 4) and pause the rest.
- **Product films play once, ambient clips loop.** A clip that shows
  something happening (the case opens, the sound ripple spreads) plays once
  when it enters the view and rests on its last frame: drop `loop`. Only
  textures (smoke, water, a UI idling) loop.
- **Every moving clip gets the button,** and its label says what moves, not
  "Pause". WCAG 2.2.2 asks for one on anything that starts by itself and
  moves for more than 5 s.

## 6. Check

Look at the screenshots of the image-heavy scenes next to each other: do
they read as one series (same grade, same crop logic, same motif)? If one
image breaks the series, re-treat or replace it before showing.
