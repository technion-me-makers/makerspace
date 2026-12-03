"""Copy the photos out of an original PDF so its HTML source can use them.

For every source in docs/src/en/ that refers to ../img/<name>-<n>.jpg and the photo is
not there yet, take the n-th photo (left to right) on page 1 of docs/<name>.pdf.
Run before build.py, while that PDF is still the original. Needs PyMuPDF.
"""
import re
from pathlib import Path
import pymupdf

SRC = Path(__file__).resolve().parent
IMG = SRC / "img"

for html in sorted((SRC / "en").glob("*.html")):
    wanted = sorted(set(re.findall(r"\.\./img/(" + re.escape(html.stem) + r")-(\d+)\.jpg", html.read_text())))
    missing = [int(n) for _, n in wanted if not (IMG / f"{html.stem}-{n}.jpg").exists()]
    if not missing:
        continue
    doc = pymupdf.open(SRC.parent / f"{html.stem}.pdf")
    page = doc[0]
    infos = sorted(page.get_image_info(xrefs=True), key=lambda i: i["bbox"][0])
    IMG.mkdir(exist_ok=True)
    for n in missing:
        img = doc.extract_image(infos[n - 1]["xref"])
        out = IMG / f"{html.stem}-{n}.jpg"
        if img["ext"] in ("jpeg", "jpg"):
            out.write_bytes(img["image"])
        else:
            pymupdf.Pixmap(doc, infos[n - 1]["xref"]).save(out)
        print("extracted", out.relative_to(SRC.parent.parent))
