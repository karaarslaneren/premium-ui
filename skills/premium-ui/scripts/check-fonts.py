#!/usr/bin/env python3
"""Check that Google Fonts families exist and cover the glyphs a UI needs.

Usage:
    python3 check-fonts.py "Family One" "Family Two" [--chars "ğĞşŞıİçÇöÖüÜ"]

Downloads the family's CSS from fonts.googleapis.com, reads every font file's
character map (needs `fonttools` and `brotli`), and prints one line per family:
OK, MISSING <chars>, UNMARKED <chars>, or NOT FOUND. UNMARKED means the letter
exists but is drawn without its mark (Golos Text's ğ looks like g). Without fonttools it falls back to checking
that a latin-ext subset exists, which is weaker: some fonts ship latin-ext but
still lack İ.
"""
import io
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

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
    wanted = set(chars) | {BARE[c] for c in chars if c in BARE}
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
    return f"{family}: {', '.join(problems) or 'OK'}", not problems


def main(argv):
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

    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(lambda f: check(f, chars, TTFont), argv))
    for line, _ in results:
        print(line)
    bad = any(not ok for _, ok in results)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
