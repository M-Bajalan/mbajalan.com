"""
Fills in the kibsu result on the home page, so that it is not typed by hand.

It is the verdict kibsu prints. This script reads it from the last finding on
the kibsu page and writes it into the element that carries its name:  <b data-fig="kibsu.verdict">

Run:    python tools/home_figures.py
Check:  python tools/test_home.py      works the same figure out a second way
Needs:  Python, nothing else.
"""

import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def text(path):
    """A file as git keeps it. On Windows the working copy can carry other line endings."""
    return path.read_bytes().replace(b"\r\n", b"\n")


def figures():
    # Agents: the last finding kibsu prints, as the kibsu page shows it.
    page = html.unescape(text(ROOT / "kibsu" / "index.html").decode("utf-8"))
    return {"kibsu.verdict": re.search(r"\d+ of \d+ ready\.\s+\d+ could NOT be checked - that is not a pass\.", page)[0]}


SLOT = re.compile(r'(<(\w+)\b[^>]*\bdata-fig="([^"]+)"[^>]*>)([^<]*)(</\2>)')


def fill(page, values):
    return SLOT.sub(lambda m: m[1] + html.escape(values[m[3]], quote=False) + m[5], page)


def main():
    path = ROOT / "index.html"
    page = text(path).decode("utf-8")
    values = figures()
    names = [m[3] for m in SLOT.finditer(page)]
    if sorted(names) != sorted(values):
        raise SystemExit("the page and the script disagree on: %s" % sorted(set(names) ^ set(values)))
    path.write_text(fill(page, values), encoding="utf-8", newline="\n")
    print("figures written to index.html: %d" % len(names))


if __name__ == "__main__":
    main()
