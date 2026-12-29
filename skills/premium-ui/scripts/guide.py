#!/usr/bin/env python3
"""Print only the guide sections a job needs.

    python3 guide.py landing | panel | shop | redesign    what to read before the first line of code, in one go (~10-34 KB)
    python3 guide.py panel-patterns                       that guide's sections with their sizes
    python3 guide.py panel-patterns 8b 12                 two sections of it
    python3 guide.py recipes "Sign in"                    a section by the words in its heading
"""
import re
import sys
from pathlib import Path

GUIDES = Path(__file__).resolve().parent.parent / "references"
SETS = {
    "landing": (["direction-finding 1 2 2a 4 5", "high-end 1 1b", "copy 2 3", "mobile 1 3", "human-look 1",
                 'type-library "How to choose" "Wiring"', "visual-critique 2b"],
                "board: proposal-board · colours and scales: craft-baseline 1 · no photos: drawing 1 2 3 · something to operate: interaction 1 2 · "
                'the answer changes with the day or hour: interaction 6 · booking, contact: recipes Booking Contact WhatsApp "After sending", component-craft "Form flow" · '
                "call or buy bar: mobile 4 · other pieces: recipes · before showing: human-look 2, visual-critique 1 2, high-end \"Level check\", mobile \"Level check\""),
    "panel": (["panel-patterns 1 2 3 4 6 10 12", "panel-shapes 1", "direction-finding 1", "craft-baseline 1",
               'type-library "How to choose" "Wiring"', "copy 6 7", "mobile 4"],
              "tables: panel-patterns 8 · schedule: 8b · map: 8f · charts: 7 · finding: 9 · settings: 11 · approvals: 8g · sync, import, backup: 8h · roles: 13 · any form: component-craft \"Form flow\" \"Choosing the control\", mobile 5 · phone menus, sheets, tables: mobile 6 · before showing: panel-patterns 15 \"Level check\""),
    "redesign": (["redesign 1 2 3 3b 4"], "a rebuild also needs the set of its kind: landing, panel or shop"),
}
SETS["shop"] = (SETS["landing"][0] + ['recipes "Filtered list" "Does it fit"'], SETS["landing"][1] + ' · product page: high-end "Lessons" (Shops), mobile 4 · basket: recipes Basket · checkout: component-craft "Form flow" · after the order: recipes "After sending"')


def sections(name):
    path = next((p for p in (GUIDES / f"{name}.md", GUIDES / "sectors" / f"{name}.md", GUIDES / "stacks" / f"{name}.md") if p.exists()), None)
    if not path:
        sys.exit(f"no guide {name}. There are: {', '.join(sorted(p.stem for p in GUIDES.rglob('*.md')))}; sets: {', '.join(SETS)}")
    parts, code = [["(top)", ""]], False
    for line in path.read_text(encoding="utf-8").splitlines(keepends=True):
        code ^= line.lstrip().startswith("```")
        if line.startswith("## ") and not code:
            parts.append([line[3:].strip(), ""])
        parts[-1][1] += line
    return parts


def pick(name, wanted):
    parts, out = sections(name), []
    for w in wanted:
        by_number = re.fullmatch(r"§?(\d+[a-z]?)\.?", w)
        hit = [p for p in parts if (p[0].startswith(by_number[1] + ".") if by_number else w.lower() in p[0].lower())]
        if not hit:
            sys.exit(f"{name} has no section {w}. It has: {' | '.join(h for h, _ in parts[1:])}")
        out += [p for p in hit if p not in out]
    return "".join(f"<!-- {name}.md -->\n{text.rstrip()}\n\n" for _, text in out)


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
    elif argv[0] in SETS and len(argv) == 1:
        jobs, later = SETS[argv[0]]
        split = [re.findall(r'"[^"]+"|\S+', j) for j in jobs]
        print("".join(pick(name, [w.strip('"') for w in rest]) for name, *rest in split) + f"Later, when its step comes (guide.py <guide> <section>): {later}")
    elif len(argv) == 1:
        print("\n".join(f"{len(t.encode()):6d}  {h}" for h, t in sections(argv[0].removesuffix(".md"))))
    else:
        print(pick(argv[0].removesuffix(".md"), argv[1:]))


if __name__ == "__main__":
    main(sys.argv[1:])
