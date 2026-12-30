"""
Checks the inner pages. Exit code 1 if anything fails.

  files      nothing loaded from another site; every file, link target and share card exists
  typefaces  only the two the site shares, each with its licence, and a page that counts
             its font files counts them right
  leftovers  no path to a file that is not part of the site, and nothing of the typeface that left
  drafts     fails while a line on a page is still marked as draft (data-draft), and names them

Run:  python tools/test_inner.py
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ["kibsu/index.html", "404.html"]
LICENCES = {"young-serif-latin.woff2": "OFL-YoungSerif.txt", "instrument-sans-latin.woff2": "OFL-InstrumentSans.txt",
            "instrument-sans-bold-latin.woff2": "OFL-InstrumentSans.txt"}
NUMBERS = {1: "one font file", 2: "two font files", 3: "three font files", 4: "four font files"}
failed = 0


def read(name):
    return (ROOT / name.lstrip("/")).read_text(encoding="utf-8")


def report(name, problems):
    global failed
    failed += bool(problems)
    print(("FAIL  " if problems else "ok    ") + name)
    for p in problems:
        print("        " + p)


files, faces, small, drafts = [], [], [], []
for name in PAGES:
    page = read(name)
    loads = re.findall(r'\ssrc="([^"]+)"', page) + re.findall(r'<link rel="(?!canonical)[^>]*href="([^"]+)"', page)
    sheets = [read(u) for u in loads if u.endswith(".css")] + re.findall(r"<style>(.*?)</style>", page, re.S)
    fonts = [u for css in sheets for u in re.findall(r'url\("([^"]+)"\)', css)]
    for url in loads + fonts + re.findall(r'content="https://mbajalan.com(/og/[^"]+)"', page):
        if re.match(r"(https?:)?//", url):
            files.append(f"{name} loads from another site: {url}")
        elif not (ROOT / url.lstrip("/")).is_file():
            files.append(f"{name}: missing file {url}")
    home = read("index.html")
    for url in re.findall(r'<a\b[^>]*href="([^"]+)"', page):
        path, _, spot = url.partition("#")
        if url.startswith("/") and not (ROOT / path.strip("/") / "index.html").is_file():
            files.append(f"{name}: missing page {url}")
        if spot and f'id="{spot}"' not in (page if not path else home):
            files.append(f"{name}: link to nowhere {url}")

    for url in fonts:
        licence = LICENCES.get(url.rsplit("/", 1)[-1])
        if not licence:
            faces.append(f"{name}: a font that is not one of the site's: {url}")
        elif not (ROOT / "fonts" / licence).is_file():
            faces.append(f"{name}: font without its licence: {url}")
    said = re.search(r"loads (\w+ font files?)", page)
    if said and said[1] != NUMBERS[len(set(fonts))]:
        faces.append(f"{name} says {said[1]}, and has {len(set(fonts))}")

    for source in [name] + [u for u in loads if u.endswith((".css", ".js"))]:
        small += [f"{source}: {m[0]}" for m in re.finditer(r"(?i)newsreader|\b[a-z]:[\\/][\w.]|\b\w+/\w+\.py\b", read(source))
                  if not (ROOT / m[0]).is_file()]
    drafts += [f"{name}: {d}" for d in re.findall(r'data-draft="([^"]+)"', page)]

report("files, links and share cards", files)
report("typefaces and licences", faces)
report("no leftovers", list(dict.fromkeys(small)))
report("no line marked as draft", drafts)
print(f"\n{failed} failed" if failed else "\nall passed")
sys.exit(1 if failed else 0)
