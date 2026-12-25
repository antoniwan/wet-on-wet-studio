# Wet-on-wet studio

An oil painting simulator for practising wet-on-wet landscape painting in a browser. Plain HTML, CSS and JavaScript modules: no framework, no build step, no server code.

## Run

    python3 -m http.server 8000 --directory site

Open http://localhost:8000. Opening `index.html` as a file does not work, because browsers do not load JavaScript modules that way.

## Check

    pip install playwright && playwright install chromium
    python3 tests/check.py

`CHROME=/path/to/chrome` uses an installed Chrome. Then look at the images in `tests/out/`: `lake-*.jpg` and `dusk-*.jpg` are the lesson steps, `screen-*.png` the interface.

## Documents

| File | Content |
|---|---|
| [HANDOFF.md](HANDOFF.md) | Goal, status, decisions, known weak spots, what has not been tested |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, paint model, storage, how to add things |
| [CLAUDE.md](CLAUDE.md) | Working rules |

## License

[MIT](LICENSE). The font Jost has its own license: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

The privacy, legal and credits pages in `site/` are drafts. Text marked TODO must be filled in before publishing.
