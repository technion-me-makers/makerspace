"""Render the HTML sources in docs/src/{en,he}/ to the PDFs in docs/ and docs/he/.

    python3 docs/src/build.py                      # every source file
    python3 docs/src/build.py 3d-printers-instructions   # one sheet, both languages

Needs Python Playwright with Chromium and Pillow
(pip install playwright pillow; playwright install chromium).
"""
import io
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse
from PIL import Image
from playwright.sync_api import sync_playwright

SRC = Path(__file__).resolve().parent
DOCS = SRC.parent

DRAFT = {
    "en": "Draft 0.2 for review, November 2026",
    "he": "טיוטה 0.2 לבדיקה, נובמבר 2026",
}
FOOT_LEFT = {
    "en": "ME Makerspace, Undergraduate Projects Workshop &nbsp;|&nbsp; Open Sun–Thu 08:00–15:00, Sun–Tue also 16:00–20:00",
    "he": "ME Makerspace, הסדנא לפרויקטים בלימודי הסמכה &nbsp;|&nbsp; פתוח א׳–ה׳ <span dir=\"ltr\">08:00–15:00</span>, א׳–ג׳ גם <span dir=\"ltr\">16:00–20:00</span>",
}
PAGE = {
    "en": 'Page <span class="pageNumber"></span> of <span class="totalPages"></span>',
    "he": 'עמוד <span class="pageNumber"></span> מתוך <span class="totalPages"></span>',
}


def footer(lang):
    d = "rtl" if lang == "he" else "ltr"
    return (
        f'<div dir="{d}" style="width:100%;margin:0 15mm 6mm;font-family:Arial,sans-serif;'
        f'font-size:6.6pt;color:#6b777c;display:flex;justify-content:space-between;">'
        f"<span>{FOOT_LEFT[lang]}</span><span>{DRAFT[lang]} &nbsp;|&nbsp; {PAGE[lang]}</span></div>"
    )


def as_jpeg(route):
    """Chromium stores WebP photos losslessly in a PDF, which makes it huge.
    Hand it a JPEG of each photo instead, which it embeds as is."""
    im = Image.open(unquote(urlparse(route.request.url).path)).convert("RGB")
    im.thumbnail((1300, 1300))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=85)
    route.fulfill(body=buf.getvalue(), content_type="image/jpeg")


def main(names):
    jobs = []
    for lang in ("en", "he"):
        for html in sorted((SRC / lang).glob("*.html")):
            if names and html.stem not in names:
                continue
            out = DOCS / (f"{html.stem}.pdf" if lang == "en" else f"he/{html.stem}.pdf")
            jobs.append((lang, html, out))
    if not jobs:
        sys.exit("nothing to build")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.route("**/*.webp", as_jpeg)
        for lang, html, out in jobs:
            page.goto(html.as_uri())
            page.wait_for_load_state("networkidle")
            page.evaluate("document.fonts.ready")
            page.pdf(
                path=str(out), format="A4", prefer_css_page_size=True, print_background=True,
                display_header_footer=True, header_template="<span></span>",
                footer_template=footer(lang),
            )
            print("built", out.relative_to(DOCS.parent))
        browser.close()


if __name__ == "__main__":
    main(set(sys.argv[1:]))
