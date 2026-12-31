#!/usr/bin/env python3
"""Check that Google Fonts families exist and cover the glyphs a UI needs.

Usage:
    python3 check-fonts.py "Family One" "Family Two" [--chars "ğĞşŞıİçÇöÖüÜ"]
    python3 check-fonts.py --fallback "Family One:wght@400;700" [--serif]
    python3 check-fonts.py --save public/fonts "Family One:wght@400;700"
    python3 check-fonts.py --lira public/fonts "Archivo:wght@700"

--fallback prints an @font-face that makes Arial (Times New Roman with --serif)
take the same room as the web font, so the text doesn't jump when it arrives.
Pass every weight the text uses: bold runs wider, and with font-synthesis: none
a missing bold fallback shows up thin. Needs fonttools and brotli.

--save downloads the woff2 files (latin and latin-ext) into a folder and prints the
@font-face rules for them, for pages without a build step. No CDN, no late faces.

--lira saves only the lira sign of a face that draws it right (~1 KB) and prints the
rule that lends it to a face that doesn't (type-library.md, "The lira sign").

Downloads the family's CSS from fonts.googleapis.com, reads every font file's
character map (needs `fonttools` and `brotli`), and prints one line per family:
OK, MISSING <chars>, UNMARKED <chars>, or NOT FOUND. UNMARKED means the letter
exists but is drawn without its mark (Golos Text's ğ looks like g). The lira sign is
reported beside it and doesn't fail a face: "no ₺" (nearly half the faces: prices borrow
it from another font), or "₺ drawn as ₽" / "as ₤". Without fonttools it falls back to checking
that a latin-ext subset exists, which is weaker: some fonts ship latin-ext but
still lack İ.
"""
import io
import time
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130 Safari/537.36"
DEFAULT_CHARS = "ğĞşŞıİçÇöÖüÜ"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for last in (False, True):  # one retry: many parallel downloads time out now and then
        try:
            return urllib.request.urlopen(req, timeout=20).read()
        except urllib.error.HTTPError:
            raise
        except OSError:
            if last:
                raise
            time.sleep(1.5)


# ₺ drawn as another currency, seen by eye
LIRA_WRONG = {"PT Sans": "₽", "PT Serif": "₽", "Schibsted Grotesk": "₤"}
# Letter → its bare form
BARE = {"ğ": "g", "Ğ": "G", "ş": "s", "Ş": "S", "İ": "I", "ç": "c", "Ç": "C", "ö": "o", "Ö": "O", "ü": "u", "Ü": "U"}


FACE = re.compile(r"url\((https://[^)]+)\)[^}]*?unicode-range:([^;}]+)")


def covers(ranges, chars):
    """Does a unicode-range hold any of chars? Skips the other subsets' files."""
    for part in ranges.replace("U+", "").split(","):
        lo, _, hi = part.strip().partition("-")
        if any(int(lo, 16) <= ord(c) <= int(hi or lo, 16) for c in chars):
            return True
    return False


def drawing(font, cmap, ch):
    """(bounding box, contour count), components resolved. A mark changes at least one:
    joined marks move the box, marks inside the letter (Syne's Ü) add contours."""
    from fontTools.pens.boundsPen import BoundsPen
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    glyphs = font.getGlyphSet()
    box, path = BoundsPen(glyphs), DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord(ch)]].draw(box)
    glyphs[cmap[ord(ch)]].draw(path)
    return box.bounds and (tuple(map(round, box.bounds)), sum(op == "moveTo" for op, _ in path.value))


def check(family, chars, TTFont):
    """One result line and whether the family is usable."""
    url = "https://fonts.googleapis.com/css2?family=" + urllib.parse.quote_plus(family)
    try:
        css = get(url).decode()
    except urllib.error.HTTPError:
        return f"{family}: NOT FOUND", False
    except OSError as e:
        return f"{family}: NOT CHECKED (network: {e})", False
    if TTFont is None:
        ok = "latin-ext" in css
        return f"{family}: {'latin-ext present' if ok else 'NO latin-ext'}", ok
    strokes, cps = {}, set()
    wanted = set(chars) | {BARE[c] for c in chars if c in BARE} | set("₺₽₤£")
    try:
        for font_url in sorted({m[1] for m in FACE.finditer(css) if covers(m[2], wanted)}):
            font = TTFont(io.BytesIO(get(font_url)))
            cmap = font.getBestCmap()
            cps |= set(cmap)
            for c in wanted:
                if ord(c) in cmap and c not in strokes:
                    strokes[c] = drawing(font, cmap, c)
    except OSError as e:
        return f"{family}: NOT CHECKED (network: {e})", False
    missing = "".join(c for c in chars if ord(c) not in cps)
    flat = "".join(c for c in chars if c in BARE and strokes.get(c) and strokes[c] == strokes.get(BARE[c]))
    problems = [f"{k} {v}" for k, v in (("MISSING", missing), ("UNMARKED", flat)) if v]
    note = ""
    if "₺" not in chars and ord("₺") not in cps:
        note = " (no ₺)"
    elif strokes.get("₺"):  # the same outline as another currency, or known by eye (type-library.md)
        twin = next((c for c in "₽₤£" if strokes.get(c) == strokes["₺"]), LIRA_WRONG.get(family))
        note = f" (₺ drawn as {twin})" if twin else ""
    return f"{family}: {', '.join(problems) or 'OK'}{note}", not problems


# Average advance of SAMPLE in em, regular and bold, measured from the system files.
SAMPLE = ("Siparişin nerede? Artık sen de biliyorsun. Kargo kodu 15 dakikada müşterinde, "
          "ödeme ve iade tek ekranda. Çağrı bırak, şubeye uğramadan öğren.")
SYSTEM = {"Arial": (0.4597, 0.4911), "Times New Roman": (0.4138, 0.4447)}


def weights(spec):
    """("Family", [400, 700]) from "Family:wght@400;700"."""
    family, _, axis = spec.partition(":")
    return family, [int(w) for w in re.findall(r"\d+", axis.partition("@")[2])] or [400]


def save(spec, folder):
    """Download the Latin and Turkish files and return @font-face rules that point at them."""
    family, _, axis = spec.partition(":")
    css = get(f"https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(family)}:{axis or 'wght@400'}&display=swap").decode()
    folder.mkdir(parents=True, exist_ok=True)
    out, seen, total = {}, {}, 0
    extra = "".join(f"-{a.lower()}" for a in axis.split("@")[0].split(",") if a and a not in ("wght", "ital"))  # FLAR,wght is another file than wght
    for block in re.findall(r"@font-face\s*{[^}]*}", css):
        m = FACE.search(block)
        if not m or not (covers(m[2], "a") or covers(m[2], "ğ")):
            continue
        if m[1] not in seen:  # a variable font serves every weight from one file
            weight = re.search(r"font-weight:\s*([\d ]+)", block)[1].strip().replace(" ", "-")
            italic = "-italic" if "font-style: italic" in block else ""
            name = f"{re.sub(r'[^a-z0-9]+', '-', family.lower())}{extra}-{weight}{italic}-{'latin' if covers(m[2], 'a') else 'latin-ext'}.woff2"
            data = get(m[1])
            (folder / name).write_bytes(data)
            seen[m[1]] = name
            total += len(data)
        out.setdefault(m[1], []).append(block.replace(m[1], f"{folder.name}/{seen[m[1]]}"))
    rules = []
    for blocks in out.values():  # the same file for 400 and 700 is a variable font: one rule with the range
        w = sorted({int(n) for b in blocks for n in re.search(r"font-weight:\s*([\d ]+)", b)[1].split()})
        rules.append(re.sub(r"font-weight:\s*[\d ]+", f"font-weight: {w[0]} {w[-1]}", blocks[0]) if len(w) > 1 else blocks[0])
    return "\n".join(rules) + f"\n/* {family}: {len(seen)} files, {total / 1024:.0f} KB in {folder}. Paths are relative to a page beside that folder. */"


def lira(spec, folder, TTFont):
    """One glyph, ₺, from a face that has it, as a face of its own."""
    family, wanted = weights(spec)
    out = []
    folder.mkdir(parents=True, exist_ok=True)
    for w in wanted:
        try:
            css = get(f"https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(family)}:wght@{w}&text=%E2%82%BA").decode()
            data = get(re.search(r"url\((https://[^)]+)\)", css)[1])
        except urllib.error.HTTPError:  # Google refuses a file for a glyph the face doesn't have
            return f"{family} {w}: no ₺ in it (or no such family or weight), take another face"
        if ord("₺") not in TTFont(io.BytesIO(data)).getBestCmap() or family in LIRA_WRONG:
            return f"{family}: no usable ₺, take another face"
        kind = "woff2" if data[:4] == b"wOF2" else "ttf"
        name = f"lira-{w}.{kind}"
        (folder / name).write_bytes(data)
        out.append(f'@font-face {{ font-family: "Lira"; font-weight: {w}; font-display: swap; src: url({folder.name}/{name}) format("{"woff2" if kind == "woff2" else "truetype"}"); unicode-range: U+20BA; }}')
    return "\n".join(out) + '\n/* put it first where prices are: font-family: "Lira", "Your Face", sans-serif; */'


def fallback(family, weight, TTFont):
    """An @font-face whose local face is scaled to the web font's width and line box."""
    css = get(f"https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(family)}:wght@{weight}").decode()
    adv, head = {}, None
    for m in FACE.finditer(css):
        if not covers(m[2], SAMPLE):
            continue
        font = TTFont(io.BytesIO(get(m[1])))
        if "fvar" in font:  # Google serves the whole axis: read the widths at this weight
            from fontTools.varLib.instancer import instantiateVariableFont
            font = instantiateVariableFont(font, {a.axisTag: weight if a.axisTag == "wght" else a.defaultValue for a in font["fvar"].axes})
        cmap, upm = font.getBestCmap(), font["head"].unitsPerEm
        adv.update({c: font["hmtx"][cmap[ord(c)]][0] / upm for c in set(SAMPLE) if ord(c) in cmap and c not in adv})
        hhea, os2 = font["hhea"], font["OS/2"]
        typo = os2.fsSelection & 128  # USE_TYPO_METRICS
        head = [v / upm for v in ((os2.sTypoAscender, -os2.sTypoDescender, os2.sTypoLineGap) if typo else (hhea.ascent, -hhea.descent, hhea.lineGap))]
    serif = "--serif" in sys.argv  # Google's CSS doesn't say
    local = "Times New Roman" if serif else "Arial"
    scale = sum(adv[c] for c in SAMPLE) / len(SAMPLE) / SYSTEM[local][weight >= 600]
    names = f'local("{local} Bold"), local("{local.replace(" ", "")}-BoldMT")' if weight >= 600 else f'local("{local}"), local("{local.replace(" ", "")}MT")'
    if serif and weight >= 600:
        names = 'local("Times New Roman Bold"), local("TimesNewRomanPS-BoldMT")'
    elif serif:
        names = 'local("Times New Roman"), local("TimesNewRomanPSMT")'
    a, d, g = (f"{v / scale * 100:.1f}%" for v in head)
    return (f'@font-face {{ font-family: "{family} Fallback"; font-weight: {weight}; src: {names}; font-display: swap;\n'
            f"  size-adjust: {scale * 100:.1f}%; ascent-override: {a}; descent-override: {d}; line-gap-override: {g}; }}")


def main(argv):
    if not argv or {"-h", "--help"} & set(argv):
        print(__doc__)
        return 0
    chars = DEFAULT_CHARS
    if "--chars" in argv:
        i = argv.index("--chars")
        chars = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if not argv:
        print(__doc__.strip())
        return 2
    try:
        from fontTools.ttLib import TTFont
    except ImportError:
        TTFont = None
        print("fonttools not installed: falling back to the latin-ext subset check")

    if "--save" in argv:
        i = argv.index("--save")
        folder = Path(argv[i + 1])
        for spec in argv[:i] + argv[i + 2:]:
            try:
                print(save(spec, folder))
            except urllib.error.HTTPError:
                print(f"{spec}: NOT FOUND (family name, or a weight it doesn't have)")
                return 1
        return 0

    if "--lira" in argv:
        if TTFont is None:
            return 2
        i = argv.index("--lira")
        for spec in argv[:i] + argv[i + 2:]:
            print(lira(spec, Path(argv[i + 1]), TTFont))
        return 0

    if "--fallback" in argv:
        if TTFont is None:
            return 2
        for spec in (a for a in argv if not a.startswith("--")):
            try:
                family, wanted = weights(spec)
                for w in wanted:
                    print(fallback(family, w, TTFont))
                print(f'/* font-family: "{family}", "{family} Fallback", {"serif" if "--serif" in argv else "sans-serif"}; */')
            except urllib.error.HTTPError:
                print(f"{spec}: NOT FOUND (family name, or a weight it doesn't have)")
                return 1
        return 0

    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(lambda f: check(f, chars, TTFont), argv))
    for line, _ in results:
        print(line)
    bad = any(not ok for _, ok in results)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
