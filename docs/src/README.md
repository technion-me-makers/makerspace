# Sources of the PDFs

Each PDF in `docs/` (English) and `docs/he/` (Hebrew) is printed from an HTML file here:
`en/<name>.html` and `he/<name>.html`, sharing `sheet.css` and the photos in `assets/img/`.

To change a sheet, edit its HTML in both languages and push. The **Build PDFs** GitHub Action
(`.github/workflows/build-docs.yml`) prints every sheet again and commits the PDFs.
To build on your own computer instead: `python3 docs/src/build.py <name>` (needs Python Playwright with Chromium).

The draft number and date in the footer are set at the top of `build.py`.

Every sheet has a source except `bench-drill-instructions`, which is still the original draft 0.1 PDF.
Photos: the 3D printer sheets use the site photos in `assets/img/`; the others use `img/<name>-<n>.jpg`,
which `extract_photos.py` copied out of the original PDFs. Add `class="compact"` to `<body>` to squeeze a sheet.
