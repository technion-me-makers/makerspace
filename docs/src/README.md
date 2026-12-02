# Sources of the PDFs

Each PDF in `docs/` (English) and `docs/he/` (Hebrew) is printed from an HTML file here:
`en/<name>.html` and `he/<name>.html`, sharing `sheet.css` and the photos in `assets/img/`.

To change a sheet, edit its HTML in both languages and push. The **Build PDFs** GitHub Action
(`.github/workflows/build-docs.yml`) prints every sheet again and commits the PDFs.
To build on your own computer instead: `python3 docs/src/build.py <name>` (needs Python Playwright with Chromium).

The draft number and date in the footer are set at the top of `build.py`.

Sheets that have a source so far: `3d-printers-instructions`, `3d-printers-safety` (draft 0.2). The other PDFs are still the
original draft 0.1 files; a source is added for each one when it is first edited.
