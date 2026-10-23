"""
Builds the social share cards (og:image) for mbajalan.com - from the pages themselves.

Each card is a nameplate on the left and, on the right, a piece of the real page: the
tiles and the chart, the slider and its verdict, the tool's own output. Nothing on the
right is drawn for the card, except one line of label where the picture would otherwise
not say what it is. A browser opens the page, the script cuts a rectangle out of what it
rendered, and that rectangle is the picture. If the page changes, running
this again changes the card; a card that shows a dashboard the site does not have is
not possible.

The words on the left are set by the same browser from the site's own tokens.css and
its own typeface file, so the card cannot drift from the stylesheet either.

Three things about og:image that decide the rest:

  1. SVG is not accepted as an og:image by any major platform. The rest of this site
     is SVG all the way down; the share card cannot be. It has to be a raster PNG.
  2. No platform re-themes the image for dark mode. The pixels you export are the
     pixels everyone sees, in every chat and feed, light or dark. So the card is the
     light theme, always, on a ground of its own.
  3. Facebook caches by URL essentially forever. The output filenames carry a version
     suffix so a new card can bust the cache by changing the URL, which is the only
     mechanism that reliably works, and a card's number goes up whenever its picture
     changes. v1 was type only, drawn in Georgia. Old files stay in this folder, so a
     preview cached against an old address still finds its picture.

Needs:  Playwright for Python (python -m pip install playwright) and a Chromium to
        drive - Edge or Chrome if one is installed, otherwise `playwright install
        chromium`. Pillow is optional: with it, a card over the size ceiling is reduced
        to a 256-colour palette instead of merely being reported.
Run:    python og/build_card.py            (from anywhere; it serves the repo itself)
Out:    og/card-home-v3.png, og/card-demo-v2.png, og/card-margin-v2.png, og/card-kibsu-v3.png
"""

from __future__ import annotations

import base64
import functools
import html
import http.server
import io
import math
import pathlib
import sys
import threading

try:
    from playwright.sync_api import sync_playwright
except ImportError:  # pragma: no cover
    sys.exit("Playwright is required:  python -m pip install playwright")

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent

WIDTH, HEIGHT = 1200, 630          # 1.91:1, the ratio every platform accepts uncropped
CEILING_KB = 300                   # WhatsApp degrades well below its documented cap

# The picture's frame: a sheet that starts inside the card and runs off its right and
# bottom edges. Only the top-left corner of it is ever seen.
FRAME_LEFT, FRAME_TOP = 500, 78
PAD = 22                           # the sheet's own margin, between its edge and the piece
VIEW_W = WIDTH - FRAME_LEFT - 1 - PAD     # room for the piece: frame, less hairline and margin
VIEW_H = HEIGHT - FRAME_TOP - 1 - PAD
LABEL_H = 37                       # a label line above the piece: 25px of type and a 12px gap


# --------------------------------------------------------------------------
# The cards. `page` is the page the picture is cut from. The cut begins exactly at
# the top-left corner of `start` and runs until the frame is full, so it usually
# leaves the card through the right and bottom edges mid-chart, which is the point:
# it is a piece of something larger. `end`, when given, stops it at the bottom of
# that element instead, for a piece that should be shown whole or that has a
# sentence under it which must not be sliced. `viewport` sets the width the page is
# laid out at - it is a responsive page, so this chooses which layout is shown -
# and `zoom` is the browser's own zoom, for type that would be too small to read
# on a card. `prepare` runs in the page first, for a state worth showing. `label`
# puts one line above the picture, for a picture that would not say what it is.
# --------------------------------------------------------------------------

CARDS = {
    "card-home-v3.png": dict(
        headline="Mohammed<br>Bajalan",
        headline_px=68,
        standfirst="IT &amp; Business Intelligence Lead",
        body="Nineteen years across networks, SAP and data. I build and run the data platforms "
             "behind sales and distribution.",
        foot="mbajalan.com",
        page="/demo/sales/",       # the front page is prose; its card shows the work it points to
        viewport=1128,
        start="section[aria-labelledby='trend-h']",
        end="[data-trend] svg",    # the chart and its month labels; the legend would be cut in half
        zoom=1.17,                 # the whole chart, under its label
        # Under his name, a dollar chart with no word of where it comes from reads as real
        # figures. The other cards say it in their standfirst; this one says it on the picture.
        label="Demo dashboard &mdash; synthetic data",
    ),
    "card-demo-v2.png": dict(
        kicker="Mohammed Bajalan",
        headline="Sales &amp;<br>distribution",
        headline_px=70,
        standfirst="Demo &mdash; synthetic data",       # the page's own banner label, word for word
        body="No chart library, no build step, no external requests.",
        foot="mbajalan.com/demo/sales",
        page="/demo/sales/",
        viewport=1128,
        start=".kpi-grid",
    ),
    "card-margin-v2.png": dict(
        kicker="Mohammed Bajalan",
        headline="Margin<br>&amp; mix",
        headline_px=78,
        standfirst="Demo what-if &mdash; synthetic data",
        body="Push volume on one product and read the verdict on gross profit.",
        foot="mbajalan.com/demo/margin",
        page="/demo/margin/",
        viewport=700,              # under 40rem of dashboard the product list sits above the slider
        start="section[aria-labelledby='push-h']",
        end="section[aria-labelledby='push-h']",
        zoom=1.04,                 # 630px of panel fills the frame's width less its two margins
        # A twenty per cent push on the default product: revenue up, profit down.
        prepare="""() => { const r = document.querySelector('[data-push]');
                           r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true })); }""",
    ),
    "card-kibsu-v3.png": dict(
        kicker="Mohammed Bajalan",
        headline="kibsu",
        headline_px=92,
        standfirst="Open source &mdash; Python, no dependencies, MIT",
        body="Reads the instructions written for coding agents and reports which could actually be verified.",
        foot="mbajalan.com/kibsu",
        page="/kibsu/",
        viewport=1128,
        start="pre.cmd",
        # Stops under the output. The note that follows it is prose, and a card edge
        # through the middle of a sentence reads as a mistake.
        end="pre.output",
        zoom=1.15,                 # the terminal block is 12px type; too small to read at 1:1
    ),
}


# --------------------------------------------------------------------------
# The card itself: one HTML page, 1200 x 630, styled from the site's tokens.
# The site builds hierarchy from small capitals and letter-spacing rather than from
# size and colour, so the card does the same or it stops looking related.
# --------------------------------------------------------------------------

CARD_HTML = """<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8">
<base href="{base}/">
<link rel="stylesheet" href="/tokens.css">
<style>
  html {{ color-scheme: light; }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; width: {w}px; height: {h}px; overflow: hidden; position: relative;
    background: var(--color-paper-2); color: var(--color-ink);
    font-family: var(--font-body); -webkit-font-smoothing: antialiased;
  }}
  .words {{
    position: absolute; left: 64px; top: {top}px; bottom: 60px; width: {col}px;
    display: flex; flex-direction: column;
  }}
  .small {{
    margin: 0; font-size: 17px; line-height: 1.45; letter-spacing: 0.17em;
    text-transform: uppercase; color: var(--color-neutral);
  }}
  .kicker {{ margin-bottom: 18px; }}
  h1 {{
    margin: 0; font-family: var(--font-display); font-weight: 600;
    font-size: {headline_px}px; line-height: 0.98; letter-spacing: -0.018em;
    color: var(--color-ink-2);
  }}
  /* .mast-rule, in its two weights */
  .rule {{
    height: 8px; margin: 24px 0 22px; border: 0;
    border-top: 3px solid var(--color-rule-strong);
    border-bottom: 1px solid var(--color-rule);
  }}
  .standfirst {{ color: var(--color-accent); text-wrap: balance; }}
  .body {{ margin: 16px 0 0; font-size: 25px; line-height: 1.32; }}
  .foot {{
    margin-top: auto; padding-top: 16px;
    border-top: 1px solid var(--color-rule-strong);
  }}
  /* The sheet. Lighter than the card, the way the page is lighter than its footer
     band; a hairline, not a shadow - the house rule. */
  .sheet {{
    position: absolute; left: {fl}px; top: {ft}px; right: 0; bottom: 0; overflow: hidden;
    background: var(--color-paper);
    border-top: 1px solid var(--color-rule-strong);
    border-left: 1px solid var(--color-rule-strong);
    border-top-left-radius: var(--radius-sm);
    padding: {pad}px 0 0 {pad}px;
  }}
  .sheet img {{ display: block; width: {iw}px; height: {ih}px; max-width: none; }}
  .sheet .label {{ margin: 0 0 12px; line-height: 25px; }}
</style>
</head>
<body>
  <div class="words">
    {kicker}
    <h1>{headline}</h1>
    <hr class="rule">
    <p class="small standfirst">{standfirst}</p>
    <p class="body">{body}</p>
    <p class="small foot">{foot}</p>
  </div>
  <div class="sheet">{label}<img alt="" src="data:image/png;base64,{figure}"></div>
</body>
</html>
"""


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):       # the build log is the card list, not the requests
        pass


def serve() -> tuple[http.server.ThreadingHTTPServer, str]:
    """The repo, on a free local port: the pages load their own styles, scripts and typeface."""
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}"


# Drawn in software, on one thread. With the graphics card in the loop a chart scaled
# by the browser's zoom came out a shade different in a few dozen pixels from one run to
# the next - nothing an eye could find, but enough to make every rebuild look like a
# change. Software rendering gives the same bytes every time.
STEADY = ["--disable-gpu", "--num-raster-threads=1"]


def launch(pw):
    for channel in ("msedge", "chrome", None):
        options = dict(headless=True, args=STEADY)
        if channel:
            options["channel"] = channel
        try:
            return pw.chromium.launch(**options)
        except Exception:
            continue
    raise SystemExit("no Chromium to drive: install Edge or Chrome, or run  playwright install chromium")


# True once the site's typeface has actually arrived. Asked of the loaded faces, not of
# fonts.check(): that answers "yes" for a family the page never declared.
TYPEFACE_IN = """() => [...document.fonts].some(
    f => f.family.replace(/["']/g, '') === 'Newsreader' && f.status === 'loaded')"""


def settle(page) -> None:
    """Typeface in, scripts done, nothing mid-animation."""
    # fonts.ready on its own is not enough: it resolves at once when the typeface has not
    # *started* loading yet, and a picture taken in that moment is set in the stand-in face.
    try:
        page.wait_for_function(TYPEFACE_IN, timeout=15000)
    except Exception:
        raise SystemExit("the typeface did not load; the card would be set in the fallback face")
    page.evaluate("document.fonts.ready")
    page.wait_for_function("!document.documentElement.classList.contains('is-loading')")
    page.wait_for_timeout(250)


def figure(browser, base: str, spec: dict) -> tuple[bytes, int, int]:
    """Open the real page and cut the picture out of it. Returns PNG bytes and its size on the card."""
    zoom = spec.get("zoom", 1)
    ctx = browser.new_context(
        viewport={"width": spec["viewport"], "height": 2400},
        device_scale_factor=zoom,           # the browser's zoom: more pixels, not stretched ones
        reduced_motion="reduce",            # the finished page, not a frame of its entrance
        color_scheme="light",
    )
    page = ctx.new_page()
    page.goto(base + spec["page"], wait_until="load")
    settle(page)
    if spec.get("prepare"):
        page.evaluate(spec["prepare"])
        page.wait_for_timeout(250)

    box = page.evaluate(
        """([a, b]) => { const s = document.querySelector(a), e = b ? document.querySelector(b) : null;
                         if (!s || (b && !e)) return null;
                         const r = s.getBoundingClientRect(), doc = document.documentElement;
                         return { x: r.left + scrollX, y: r.top + scrollY,
                                  stop: e ? e.getBoundingClientRect().bottom + scrollY : null,
                                  docW: doc.scrollWidth, docH: doc.scrollHeight }; }""",
        [spec["start"], spec.get("end")])
    if box is None:
        raise SystemExit(f"{spec['page']}: `start` or `end` matches nothing - the page changed; fix the card")

    # In page pixels: enough to fill the frame, never past `end`, never more than the page has.
    w = min(VIEW_W / zoom, box["docW"] - box["x"])
    room = VIEW_H - (LABEL_H if spec.get("label") else 0)
    h = min(room / zoom, (box["stop"] or box["docH"]) - box["y"])
    if box["y"] + h > 2400:
        raise SystemExit(f"{spec['page']}: the cut runs past the window the page was rendered in")
    # Snapped outward to whole device pixels: a border that lands on the edge of the cut
    # (the bottom rule of a panel shown whole) is otherwise rounded away.
    x0, y0 = math.floor(box["x"] * zoom) / zoom, math.floor(box["y"] * zoom) / zoom
    x1, y1 = math.ceil((box["x"] + w) * zoom) / zoom, math.ceil((box["y"] + h) * zoom) / zoom
    png = page.screenshot(clip={"x": x0, "y": y0, "width": x1 - x0, "height": y1 - y0})
    ctx.close()
    # The size it came out at, read from the file: the card shows it pixel for pixel.
    return png, int.from_bytes(png[16:20], "big"), int.from_bytes(png[20:24], "big")


def card(browser, base: str, spec: dict, fig: tuple[bytes, int, int]) -> bytes:
    png, iw, ih = fig
    kicker = f'<p class="small kicker">{spec["kicker"]}</p>' if spec.get("kicker") else ""
    label = f'<p class="small standfirst label">{spec["label"]}</p>' if spec.get("label") else ""
    doc = CARD_HTML.format(
        base=base, w=WIDTH, h=HEIGHT, fl=FRAME_LEFT, ft=FRAME_TOP, pad=PAD, iw=iw, ih=ih,
        top=FRAME_TOP if kicker else FRAME_TOP + 6, col=FRAME_LEFT - 64 - 44,
        kicker=kicker, label=label, headline=spec["headline"], headline_px=spec["headline_px"],
        standfirst=spec["standfirst"], body=spec["body"], foot=html.escape(spec["foot"]),
        figure=base64.b64encode(png).decode("ascii"),
    )
    ctx = browser.new_context(viewport={"width": WIDTH, "height": HEIGHT},
                              device_scale_factor=1, color_scheme="light")
    page = ctx.new_page()
    page.goto(base + "/tokens.css", wait_until="commit")   # an origin, so the typeface is same-origin
    page.set_content(doc, wait_until="load")
    settle(page)
    fit = page.evaluate(
        """() => { const w = document.querySelector('.words'), col = w.getBoundingClientRect(),
                         f = w.querySelector('.foot').getBoundingClientRect(),
                         b = w.querySelector('.body').getBoundingClientRect();
                   // Too tall shows two ways: the foot is pushed out of the bottom of the column,
                   // or the body has closed the gap that keeps it apart from the foot.
                   return { wide: Math.ceil(w.scrollWidth - w.clientWidth),
                            tall: Math.ceil(Math.max(f.bottom - col.bottom, b.bottom + 12 - f.top)) }; }""")
    if fit["wide"] > 0:
        raise SystemExit(f"{spec['foot']}: the headline is {fit['wide']}px wider than its column - lower headline_px")
    if fit["tall"] > 0:
        raise SystemExit(f"{spec['foot']}: the words are {fit['tall']}px too tall for their column - shorten the body")
    out = page.screenshot(clip={"x": 0, "y": 0, "width": WIDTH, "height": HEIGHT})
    ctx.close()
    return out


def slim(png: bytes) -> bytes:
    """Under the ceiling as rendered, a card is left alone. Over it, and with Pillow to hand, it
    goes down to a 256-colour palette - flat colour and type survive that without a mark."""
    if len(png) / 1024 < CEILING_KB:
        return png
    try:
        from PIL import Image
    except ImportError:
        return png
    img = Image.open(io.BytesIO(png)).convert("RGB").quantize(
        colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return buf.getvalue()


def main() -> None:
    srv, base = serve()
    try:
        with sync_playwright() as pw:
            browser = launch(pw)
            for name, spec in CARDS.items():
                png = slim(card(browser, base, spec, figure(browser, base, spec)))
                (HERE / name).write_bytes(png)
                kb = len(png) / 1024
                flag = "" if kb < CEILING_KB else f"   <-- OVER {CEILING_KB} KB, WhatsApp will drop it"
                print(f"{name:22} {WIDTH}x{HEIGHT}  {kb:6.1f} KB{flag}")
            browser.close()
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
