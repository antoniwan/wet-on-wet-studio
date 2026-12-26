# Sky First Oil Painting

An oil painting simulator for practising wet-on-wet landscape painting in a browser. Written in TypeScript, with React for the interface and Vite to build it. The paint engine uses no library, and there is no server code.

Use it at https://sfop.stronghandssoftheart.com

## Run

Needs Node.js 22.12 or later.

    npm ci
    npm run dev

Open the address it prints. `npm run build` checks the types and writes the site to `site/dist/`, and `npm run preview` serves that copy.

## Check

    npm ci
    pip install playwright && playwright install chromium
    python3 tests/check.py

`CHROME=/path/to/chrome` uses an installed Chrome. Then look at the images in `tests/out/`: `lake-*.jpg`, `dusk-*.jpg`, `cabin-*.jpg`, `falls-*.jpg` and `wave-*.jpg` are the lesson steps, `screen-*.png` the interface.

## Documents

| File | Content |
|---|---|
| [HANDOFF.md](HANDOFF.md) | Goal, status, decisions, known weak spots, what has not been tested |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, paint model, storage, how to add things |
| [CHANGELOG.md](CHANGELOG.md) | What changed in each version |
| [CLAUDE.md](CLAUDE.md) | Working rules |

## License

[MIT](LICENSE). The fonts, the icons and the React library have their own licenses: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

The privacy, legal and credits pages are in `site/`.
