# Type library

Picking a face from memory lands on the same dozen every time (see
direction-finding §4, **Faces**). This library gives each genre a wide,
pre-checked shelf so the choice comes from the direction, not from habit.

Every face below is on Google Fonts and was checked for Turkish
(ğ Ğ ş Ş ı İ ç Ç ö Ö ü Ü) with `scripts/check-fonts.py`. Lists are
**alphabetical on purpose**: position says nothing about quality, so never
take the first entry. A face outside this file is fine if it passes the
same script.

Passing a glyph list isn't enough: Golos Text ships ğ and Ğ without the breve
("dağıtım" prints as "dagıtım"), so the script also compares the drawing.

## How to choose

1. From the direction's metaphor, decide the genre for the **UI face**
   (body, labels, tables) and, if the direction needs one, a **display
   face** for headings or the emphasis device. Many strong directions use
   one family in two weights.
2. In that genre, read the notes and pick the face whose note matches the
   metaphor ("signage", "ledger", "chalkboard"), not the one you recognise.
   If two fit, prefer the one not used in this conversation or project. Write three down with a reason from this trade before
   choosing: three sites by three readers of this list (carpets, a school, pickles) all wore Alegreya Sans, then its first line.
   Read the groups through `guide.py type-library 3`: it starts them at another row in every project folder.
3. Pair across genres, not within: a grotesk with a slab or a serif, a
   humanist sans with a mono. Two similar sans faces look like a mistake.
4. Panels are read for hours: the UI face comes from groups 1–3, 7 or
   (for data-heavy screens) 10. Display, condensed, wide, rounded and
   hand faces are for headings, numbers and short labels.
5. Check weights: some faces here have only one weight (noted as *single*).
   They can't carry weight-contrast emphasis.
6. Run `python3 scripts/check-fonts.py "Face A" "Face B"` on the final
   pair, even from this list, before writing the board.

Faces marked † are on the overused list in direction-finding §4: at most
one per board, and only with a product reason.

## 1. Geometric sans — circles and straight lines, clean, modern

| Face | Character / fits |
| --- | --- |
| Albert Sans | Scandinavian geometric, calm; furniture, home, Nordic-clean products |
| Figtree | Friendly, open, slightly soft; consumer apps, onboarding |
| Gabarito | Chunky in heavy weights, playful headlines; kids, games, snacks |
| Jost | Futura-like, 1920s poster feel; travel, posters, architecture |
| Kumbh Sans | Even, compact geometric; fintech, dashboards |
| Lexend | Built for reading ease, wide; education, accessibility-first |
| Outfit | Rounded geometry, very even; tech, delivery, logistics apps |
| Plus Jakarta Sans | Modern with slight quirks; startups, SaaS without the Inter look |
| Red Hat Display / Red Hat Text | Sturdy, a bit corporate-industrial; infrastructure, B2B; has a Mono sibling |
| Urbanist | Thin-to-black range, fashion-geometric; retail, lifestyle |

## 2. Grotesk and neo-grotesk — neutral workhorses with a voice

| Face | Character / fits |
| --- | --- |
| Archivo | Grotesk with width axis (narrow to expanded); news, sport, transport |
| Chivo | Heavy-shouldered grotesk; editorial headlines, data |
| Darker Grotesque | Tall, tight, dramatic at large sizes; fashion, culture, events |
| Epilogue | Slightly flared, editorial; agencies, magazines |
| Familjen Grotesk | Quirky Swedish grotesk; studios, indie products |
| Funnel Display / Funnel Sans | Contemporary with distinctive curves; creative tools, brands |
| Geist | Precise, technical, Swiss; developer tools (has Geist Mono) |
| Hanken Grotesk | Soft, warm neo-grotesk; HR, health, community |
| Host Grotesk | Clean, slightly humanist; marketplaces, hospitality |
| Libre Franklin | Franklin Gothic heritage, American print; news, civic, sports |
| Onest | Neutral with open forms, good at small sizes; forms, dense UIs |
| Public Sans | Government-neutral (USWDS); public, legal, utilities |
| Schibsted Grotesk † (seen on 2 of 4 boards) | Newsroom grotesk; media, publishing |
| Work Sans | Early-grotesk quirks at display sizes; craft, workshops |

## 3. Humanist sans — calligraphic roots, warm, very readable

| Face | Character / fits |
| --- | --- |
| Alegreya Sans | Literary, warm; books, culture, education |
| Atkinson Hyperlegible Next | Made for low vision: I, l, 1 and 0, O never look alike, 200–800; health, public services, older readers, codes and plates (has a Mono) |
| Be Vietnam Pro | Friendly neo-humanist; consumer and community apps |
| Cabin | Edward Johnston/Gill echoes; transport, British-flavoured, outdoors |
| Commissioner | Variable flair axis, from plain to flared; fits many, good as one-family system |
| Fira Sans | Mozilla's humanist, very legible small; dense panels, tables |
| Inclusive Sans | Built for legibility, distinct letterforms; health, public services |
| Karla | Quirky grotesk-humanist; personal tools, notes |
| Mulish | Minimal, light humanist; wellness, calm panels |
| Overpass | Highway Gothic (road signs) heritage; transport, routes, signage (has Overpass Mono) |
| PT Sans | Public-signage humanist, many scripts; municipal, maps |
| Source Sans 3 | Clear, neutral humanist; long UI sessions, docs |
| Ysabeau | Garamond-derived sans; elegant, editorial, wine and food |

## 4. Rounded and soft — friendly, approachable

| Face | Character / fits |
| --- | --- |
| Baloo 2 | Bubbly, heavy; kids, food delivery, games |
| Comfortaa | Thin rounded geometric; light, airy brands (display only) |
| Grandstander | Bouncy, hand-drawn rounded; playful headlines |
| M PLUS Rounded 1c | Japanese-heritage rounded, neat; utilities, gentle apps |
| Quicksand | Rounded geometric, light; wellness, baby, soft brands |
| Varela Round | Simple rounded sans, *single*; friendly UI labels |

Rubik † and Nunito † also belong here.

## 5. Condensed — tall, compact, loud headlines and big numbers

| Face | Character / fits |
| --- | --- |
| Anton | Impact-like, *single*; posters, sport, bold numbers |
| Antonio | Refined condensed with weights; editorial headings, scoreboards |
| Archivo Narrow | Narrow workhorse with real text weights; tables, timetables |
| Bebas Neue | All-caps display, *single*; posters, film, events |
| Big Shoulders Display | Chicago signage, from thin to black; city, industry, transport |
| Fjalla One | Sturdy condensed, *single*; news headlines |
| League Gothic | Classic American gothic, *single*; vintage posters, sport |
| Oswald | Alternate Gothic revival; tickets, menus, signage |
| Pathway Extreme | Condensed to normal widths, techy; dashboards, timers |
| Saira Condensed | Squarish, sporty; motorsport, fitness, gaming |
| Sofia Sans Condensed / Sofia Sans Extra Condensed | Modern, sharp, many weights; data labels, fashion |

Barlow Condensed † also belongs here.

## 6. Wide and extended — horizontal, confident, techno or luxury

| Face | Character / fits |
| --- | --- |
| Dela Gothic One | Heavy Japanese-gothic display, *single*; streetwear, games |
| Encode Sans Expanded | Expanded workhorse with weights; tech, automotive |
| Krona One | Wide, Scandinavian signage, *single*; architecture, design studios |
| Lexend Zetta | Very wide Lexend; luxury labels, spaced headings |
| Michroma | Wide squarish, *single*; space, hi-fi, instruments |
| Syne | Expands with weight, art-school feel; galleries, culture |
| Unbounded | Wide rounded display; web3-ish, music, events |

## 7. Serif: old-style and text — books, ledgers, tradition

| Face | Character / fits |
| --- | --- |
| Alegreya | Calligraphic, lively; literature, poetry, heritage |
| Crimson Pro | Book serif, elegant; long reading, publishing |
| EB Garamond | Classic Garamond; academia, law, archives |
| Gelasio | Georgia-metric, sturdy; news, readable body |
| Libre Caslon Text | 18th-century Caslon; ledgers, banking heritage, legal |
| Literata | Built for e-reading; reading apps, long text |
| Lora | Brushed curves, moderate contrast; blogs, food, crafts |
| Newsreader | Newspaper text optical sizes; journalism, newsletters |
| Petrona | Sturdy, slightly quirky; cookbooks, local businesses |
| Source Serif 4 | Transitional, optical sizes; docs, institutional |
| Spectral | Light and screen-first; elegant editorial, portfolios |
| Vollkorn | Dark, hearty old-style; bakeries, beer, rustic |

Instrument Serif †, Fraunces † and Cormorant (common) also belong here.

## 8. Serif: modern, high-contrast and soft display

| Face | Character / fits |
| --- | --- |
| Abril Fatface | Fat Didone, *single*; magazines, fashion headlines |
| Besley | Clarendon-flavoured, warm; Victorian print, posters, coffee |
| Bodoni Moda | True Bodoni with optical sizes; fashion, luxury, calendars |
| Brygada 1918 | Polish 1918 revival; heritage, institutions, stamps |
| DM Serif Display | High-contrast transitional, *single*; editorial headlines |
| Gloock | Sharp high-contrast, *single*; bold editorial, beauty |
| Libre Bodoni | Bodoni with text weights; formal invitations, menus |
| Roboto Serif | Neutral serif with width/grade axes; data-heavy editorial |
| Young Serif | Soft, chunky old-style, *single*; cafés, friendly brands |

Playfair Display (common) also belongs here.

## 9. Slab — typewriters, tickets, stamps, utility

| Face | Character / fits |
| --- | --- |
| Aleo | Soft slab, readable; recipes, friendly editorial |
| Alfa Slab One | Fat slab, *single*; wanted posters, crates, sports |
| Bitter | Screen slab, sturdy; reading, receipts, forms |
| Crete Round | Rounded slab, *single*; cafés, crafts |
| Podkova | Geometric slab; transport tickets, retro tech |
| Roboto Slab | Neutral slab; utilities, clean industrial |
| Rokkitt | Narrow geometric slab; labels, timetables |
| Sanchez | Slab with warmth, *single*; food, local shops |
| Ultra | Heavy display slab, *single*; circus, wood type posters |
| Zilla Slab | Mozilla's slab with highlight style; tech-editorial, stamps |

## 10. Monospace — code, labels, receipts, data

| Face | Character / fits |
| --- | --- |
| Anonymous Pro | Classic coder mono; terminals, retro tech |
| Azeret Mono | Wide, geometric mono; dashboards, metrics |
| Chivo Mono | Grotesk-like mono; data tables, editorial captions |
| Courier Prime | Typewriter Courier improved; scripts, documents, forms |
| Cutive Mono | Light typewriter, *single*; letters, archives |
| DM Mono | Soft, low-contrast; product labels, small captions |
| Fragment Mono | Helvetica-style mono, *single*; Swiss-technical labels |
| Geist Mono | Precise, pairs with Geist; developer UIs |
| Martian Mono | Wide-ish with width axis; bold technical headings |
| Overpass Mono | Road-sign mono; routes, codes, tracking numbers |
| Red Hat Mono | Sturdy, pairs with Red Hat; infra, ops |
| Sometype Mono | Tidy, compact; tables, invoices |
| Space Mono | Retro-futurist, quirky; space, sci-fi, zines |
| Special Elite | Worn typewriter, *single*; dossiers, stamps (display only) |
| Spline Sans Mono | Rounded, friendly mono; consumer apps with codes |
| Victor Mono | Narrow with cursive italic; developer tools, notes |

JetBrains Mono † and IBM Plex Mono † also belong here. Mono for *everything*
is an overused pattern; prefer mono for codes, numbers and labels only.

## 11. Handwritten and marker — notes, chalk, signatures (accents only)

| Face | Character / fits |
| --- | --- |
| Caveat | Quick pen notes; annotations, margin comments |
| Kalam | Felt-pen, legible; whiteboards, teaching |
| Patrick Hand | Neat hand-lettering, *single*; comics, friendly hints |
| Shantell Sans | Marker with variable bounce/informality; playful UI accents |

## 12. Display and characterful — one heading, one logo, not a UI

| Face | Character / fits |
| --- | --- |
| Bungee | Vertical-signage display, *single*; street, urban, arcades |
| Chakra Petch | Squared, techy Thai-heritage; gaming, hardware |
| Cinzel | Roman inscription capitals; classical, luxury, history |
| Climate Crisis | Variable "year" axis that melts the letters, *single* weight; activism, data stories |
| Josefin Sans | Vintage geometric with tall caps; 1920s, elegant retail |
| Marcellus | Flared Roman caps, *single*; spa, wine, hotels |
| Oxanium | Squarish sci-fi; dashboards with a game feel |
| Poiret One | Art-deco thin, *single*; deco, cocktails, cinema |
| Righteous | Retro rounded deco, *single*; diners, 70s |
| Shrikhand | Fat italic display, *single*; ice cream, festivals |
| Tenor Sans | Elegant humanist caps, *single*; fashion, perfume |

## Wiring the faces (where mismatches come from)

A good pair still looks broken if it is wired wrong. Every one of these
has happened, and `verify.js` `fontMatch` measures all of them in the
browser:

1. **Weights.** Load exactly the weights the CSS uses, and use only the
   weights you load. A `font-weight: 700` heading on a family loaded as
   `wght@400` gets a smeared fake bold, and a `500` falls back to the
   nearest loaded weight. A variable font loads the range in one file
   (`wght@300..700`). Add `font-synthesis: none` to `html` so a missing
   weight shows up as wrong rather than faked.
2. **Turkish letters.** `latin` alone has ç ö ü but not ğ ş ı İ; those
   live in `latin-ext`. Google Fonts CSS2 links include every subset, but
   these setups drop it:
   - `&text=`;
   - `&subset=latin`;
   - `next/font` with `subsets: ['latin']`;
   - fontsource imports of `latin` only;
   - a hand-made `@font-face` with `unicode-range` set to Latin.

   Otherwise the face itself lacks the glyph (the failing list below).
   Either way the letter is drawn from the fallback face mid-word.
3. **Form controls.** `button`, `input`, `select` and `textarea` don't
   inherit `font`; they render in the system face. Add
   `button, input, select, textarea { font: inherit; }` once in the base
   layer. Tailwind's preflight already does this; a hand-written CSS
   reset often doesn't.
4. **One source of truth.** Declare the faces once as tokens
   (`--font-sans`, `--font-display`, `--font-mono`). Components use the
   tokens and never a family name. A component library themed separately
   (shadcn, Flux, Vuetify) is pointed at the same tokens; otherwise its
   dialogs and menus keep the library's default face (stack files §1).
5. **Fallback stack.** End every token with a close fallback and a
   generic, and scale that fallback to the web font so the text doesn't jump
   when it arrives. `next/font` does it (`adjustFontFallback`); elsewhere
   `python3 scripts/check-fonts.py --fallback "Unbounded:wght@700"` (add
   `--serif` for a serif) prints the `@font-face` and the stack. Over 24
   paragraphs in four faces the jump fell from 1.342 px to 225; wide and narrow
   faces gain most. Android has no Arial: there the old jump stays, so also
   `<link rel="preload">` the headline's file. Not in a page sent as a file: opened from disk, Safari then drops the face.
6. **Count.** One family, or two (UI + display), plus a mono at most. A
   fourth face is almost always an accident (a library default, a
   copied snippet).
7. **Declared but absent.** A family name in CSS that isn't loaded or
   installed (a brand face not added yet, a typo) silently renders the
   fallback. Load it, or remove the name.
8. **A second face inside a line.** At the same size a Cormorant word in a
   Hanken Grotesk sentence looks 22 % smaller. Give the second face the
   first one's letter height: `p em { font-size-adjust: .49 }` (capitals or
   digits: `cap-height .70`); `verify.js` names the number. Never
   `from-font` on the parent (nothing happens in Safari), nor any value on
   `body`: it undoes the scaled fallback of point 5.

Plain HTML: `check-fonts.py --save <folder> "Family:wght@400;700"` downloads the
files and prints their `@font-face` rules, so no CDN decides when the text appears.

After wiring, run `verify.js` and read `fontMatch`; it lists the element
and the missing weight or letters.

## The lira sign

`check-fonts.py` prints it beside each face. All faces here were looked at on 28 Dec 2026:

- **Drawn wrong: PT Sans and PT Serif print ₽ (rouble), Schibsted Grotesk prints ₤.** On a page with
  prices take the sign from another face, or write "7.158.000 TL":

  `check-fonts.py --lira fonts "Familjen Grotesk:wght@400;700"` saves that one sign (under 1 KB a
  weight) and prints the rule; then `font-family: "Lira", "Schibsted Grotesk", sans-serif`. Choose a
  lender of the same build and weight.
- **Missing in 60 of 126** ("no ₺"; Jost, Outfit, Geist, Figtree, Urbanist, Bebas Neue, Space Mono
  among them). The system lends one, usually close enough. Look at the largest price at 200 %; if weight
  or height jumps, do the same as above.
- `tabular-nums` widens the dots too in Lora, Public Sans, Schibsted Grotesk and Shantell Sans
  ("7 . 158 . 000"): keep it for columns there, not for a single price.

## Checked and failing (do not use for Turkish)

Missing ğ ş or İ as of the last check (all faces here re-checked 28 Dec 2026): Arvo,
Atkinson Hyperlegible (no İ; the newer *Next* is fine),
Bagel Fat One, Fredoka, Gochi Hand, Italiana, Josefin Slab, Lilita One,
Permanent Marker, Prata, Titan One (no İ). A missing glyph falls back to
another font mid-word and looks broken.


## Finding a face outside this list

When no face here fits the direction, the UI UX Pro Max plugin (if
installed) ships a Google Fonts dataset (≈1900 families with subsets,
popularity rank and variable axes):

```bash
python3 ~/.claude/plugins/cache/ui-ux-pro-max-skill/ui-ux-pro-max/*/.claude/skills/ui-ux-pro-max/scripts/search.py "<character words>" --domain google-fonts -n 15
```

Prefer `latin-ext` families outside the top popularity ranks (the top ones
are what every generated site uses), then confirm Turkish glyphs with
`scripts/check-fonts.py` — `latin-ext` alone doesn't prove ğ ş ı İ. Ignore
the plugin's style presets and `--design-system` mode: directions come from
the product (`direction-finding.md`), never from a catalogue.
