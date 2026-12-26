# Wet-on-wet studio

- Read HANDOFF.md before working, and docs/ARCHITECTURE.md before changing code.
- Run with: `python3 -m http.server 8000 --directory site`
- Check with: `python3 tests/check.py`, then look at the images in `tests/out/`. Passing tests don't prove the painting looks right.
- No bundling or minifying.
- Keep the `wow-` localStorage keys, the `wow-studio` IndexedDB name and the 1200x900 canvas, or migrate the saved paintings.
- Interface and lesson text: simple, honest, technical language only. Use the standard term for each tool and action. No marketing, jokes or decorative wording.
- Keep the layers: `data < engine < lessons < studio < saves < ui`. A module imports only from its own layer or an earlier one.
- Paints, tools, lesson text, sizes, limits, labels in lists and storage names belong in `site/js/data/`. Code reads them from there and keeps no copy.
- When code changes, update the documents that describe it in the same commit. That includes `site/privacy.html` when storage changes and `site/credits.html` when the method changes.
- Format with: `npx prettier@3 --write "site/js/**/*.js" "tests/*.js" "site/css/*.css"`
