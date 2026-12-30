"""
Builds the home page's link-preview card: his name, and the line as the page draws it.

The line, its words and its colours are taken from index.html and home.css, so the card cannot
show something the page does not. The other pages' cards are built by build_card.py. A new
picture gets a new number: previews are cached by address.

Needs:  Playwright for Python, and Edge or Chrome.
Run:    python og/build_home_card.py
Out:    og/card-home-v4.png
"""

import pathlib
import re

from build_card import CEILING_KB, launch, serve
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "card-home-v4.png"

page = (HERE.parent / "index.html").read_text(encoding="utf-8")
symbols = re.search(r'<svg width="0".*?</svg>', page, re.S)[0]
line = re.search(r'<svg class="map".*?</svg>', page, re.S)[0]
where = re.search(r'<p class="where"[^>]*>(.*?)</p>', page)[1]

CARD = """<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="UTF-8"><base href="{base}/">
<link rel="stylesheet" href="/home.css"><style>
body {{ width: 1200px; height: 630px; overflow: hidden; padding: 38px 48px 0; }}
.top {{ display: flex; justify-content: space-between; align-items: end; }}
h1 {{ font: 400 58px/1 var(--display); letter-spacing: -.02em; }}
.top p {{ font-size: 22px; line-height: 1.35; text-align: right; }}
.map {{ display: block; width: 1104px; margin-top: 14px; }}
.map .s {{ display: none; }}
</style></head><body>{symbols}
<div class="top"><h1>Mohammed Bajalan</h1><p>IT &amp; Business Intelligence Lead<br><b>{where}</b></p></div>
{line}</body></html>"""

server, base = serve()
with sync_playwright() as pw:
    browser = launch(pw)
    tab = browser.new_context(viewport={"width": 1200, "height": 630}, color_scheme="light").new_page()
    tab.goto(base + "/home.css", wait_until="commit")
    tab.set_content(CARD.format(base=base, symbols=symbols, line=line, where=where), wait_until="load")
    tab.evaluate("document.fonts.ready")
    tab.wait_for_function("[...document.fonts].filter(f => f.status === 'loaded').length >= 3")
    tab.wait_for_timeout(250)
    tab.screenshot(path=str(OUT))
    browser.close()
server.shutdown()
size = OUT.stat().st_size / 1024
print(f"{OUT.name}  {size:.0f} KB" + ("  over the ceiling" if size > CEILING_KB else ""))
