# Sky First Oil Painting

- Read HANDOFF.md before working, and docs/ARCHITECTURE.md before changing code. Also read docs/PAINT.md before changing the engine or the palette, docs/BRUSHES.md before changing a tool, docs/INTERFACE.md before changing the interface, and docs/DECISIONS.md before undoing something that looks odd.
- Run with: `npm ci`, then `npm run dev`
- Check with: `python3 tests/check.py` (it also checks the types and builds the site), then look at the images in `tests/out/`. Passing tests don't prove the painting looks right.
- TypeScript, React and Vite. The build bundles the code, and Vite needs that. It does not minify: keep `minify: false` and the source maps in `vite.config.ts`.
- React only in `site/src/ui/`. The paint engine and the state do not use it.
- Ask the owner before adding another library.
- Keep the `wow-` localStorage keys, the `wow-studio` IndexedDB name and the canvas measures (1200 x 900 px, two pixels per px), or migrate the saved paintings.
- Interface and lesson text: simple, honest, technical language only. Use the standard term for each tool and action. No marketing, jokes or decorative wording. This includes README.md, the pages in `site/` and `CHANGELOG.md`, which visitors read. README.md is about oil painting and learning it: keep the part about code short.
- HANDOFF.md and everything in `docs/` are whimsical (the owner's request). Joke around the facts, never instead of them: names, numbers, warnings and steps stay exact and easy to find.
- Keep the layers: `data < engine < lessons < studio < saves < ui`. A module imports only from its own layer or an earlier one.
- Paints, tools, lesson text, sizes, limits, labels in lists and storage names belong in `site/src/data/`. Code reads them from there and keeps no copy.
- When code changes, update the documents that describe it in the same commit. That includes `site/privacy.html` when storage changes and `site/credits.html` when the method changes.
- A pull request that changes the published site raises the version in `package.json` and adds an entry to `CHANGELOG.md`: see "Versions" in docs/ARCHITECTURE.md.
- Format with: `npm run format`
