<p align="center"><img src="site/public/images/logo.svg" width="96" alt=""></p>

# Sky First Oil Painting

![A mountain lake painted in the studio, with the logo and the name Sky First Oil Painting](site/public/images/link-preview.jpg)

A studio where the paint dries only when you tell it to, the brushes wash themselves when you press W, and nobody has to explain the blue handprint on the fridge.

It is an oil painting simulator for practising **wet-on-wet** landscapes in a browser: you spread a slippery white coat over the canvas and paint into it while it is still wet. The first thing you paint is the sky. Hence the name.

**Paint something: https://sfop.stronghandssoftheart.com**

It is free, there is no account, and your paintings stay in your own browser.

## What is in the box

- **2285 bristles**, shared among 21 brushes and four knives. Each one remembers its own paint. Fifteen of the 29 tools are in the jar when you arrive, and you choose which ones stay. [Meet them](docs/BRUSHES.md).
- **70 paints and a pot of liquid white**. Up to 13 stand on the palette at a time: pick a ready-made palette, or choose your own and save it by name. They mix like paint: blue and yellow make green, not grey sludge. [Here is how](docs/PAINT.md).
- **A palette** where piles stand up, shrink as you use them, and tell you what is in the mess you just made.
- **Five guided paintings**: Mountain lake, Evening glow, Winter cabin, Forest waterfall and Ocean wave. The teacher paints on *your* canvas, with the same brushes you have. No video, no camera tricks. Point at a colour in a step and the canvas shows where it goes.
- **A button that dries the paint**, so that you can paint over it without making mud. In real life this takes weeks.
- **Clear medium**, for glazes: a stain of colour over a dry layer. Nothing to do with fortune telling.
- **Charcoal, and canvases in brown and grey**, for people who like a plan before they ignore it. It smudges. Dry it, and it stops.
- **Impasto medium**, for strokes that stand up and expect to be noticed.
- **A natural sponge**, for leaves and foam. It has done no washing-up.
- **A rag and the wrong end of a brush**, for taking paint off again: wiped lights, scratched grass, second thoughts.
- **Varnish**, matte, satin or gloss, for the moment you decide it is finished. You may be wrong. There is Undo.
- **A soft blender**, for clouds, mist and any edge that takes itself too seriously.
- **Free painting**, for when you want to ignore the teacher.

| Mountain lake | Evening glow |
|---|---|
| ![A snowy mountain behind a lake with evergreens](site/public/images/lake.jpg) | ![Dark trees against an orange and violet sky](site/public/images/dusk.jpg) |

| Winter cabin | Forest waterfall | Ocean wave |
|---|---|---|
| ![A log cabin with a snowy roof between evergreens](site/public/images/cabin.jpg) | ![A waterfall between dark rocks in a green forest](site/public/images/falls.jpg) | ![A green wave breaking on a beach at dusk](site/public/images/wave.jpg) |

All five pictures were painted by the lesson demos. No photograph was harmed, or used.

The manual, with videos and no jokes: [user guide](https://sfop.stronghandssoftheart.com/guide.html) and [questions and problems](https://sfop.stronghandssoftheart.com/faq.html).

## Set up your own easel

You need Node.js 22.12 or later.

    npm ci
    npm run dev

Open the address it prints. That's the whole ceremony. `npm run build` checks the types and writes the site to `site/dist/`, and `npm run preview` serves that copy.

## Check that the paint still behaves

    npm ci
    pip install playwright && playwright install chromium
    python3 tests/check.py

`CHROME=/path/to/chrome` uses an installed Chrome.

Then **look at the pictures** in `tests/out/`: `lake-*.jpg`, `dusk-*.jpg`, `cabin-*.jpg`, `falls-*.jpg` and `wave-*.jpg` are the lesson steps, `screen-*.png` the interface. A test can tell you that the mountain changed. It cannot tell you that the mountain now looks like a tooth.

## The tour

| Read this | When you wonder |
|---|---|
| [docs/PAINT.md](docs/PAINT.md) | How can a number be wet? |
| [docs/BRUSHES.md](docs/BRUSHES.md) | Which brush does what, and what is the filbert *for*? |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How is it built, with what, and where do I put my new thing? |
| [docs/INTERFACE.md](docs/INTERFACE.md) | Why is that button there, and may I move it? |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Why on earth did they do it like that? |
| [HANDOFF.md](HANDOFF.md) | Where do things stand, and what is still wobbly? |
| [CHANGELOG.md](CHANGELOG.md) | What changed in each version? |
| [CLAUDE.md](CLAUDE.md) | What are the house rules? |

## License

[MIT](LICENSE): take it, change it, paint with it. The fonts, the icons and the React library have their own licenses, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

The privacy, legal and credits pages are in `site/`. They keep a straight face.
