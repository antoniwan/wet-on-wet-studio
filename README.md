<p align="center"><img src="site/public/images/logo.svg" width="96" alt=""></p>

# Sky First Oil Painting

![A mountain lake painted in the studio, with the logo and the name Sky First Oil Painting](site/public/images/link-preview.jpg)

Sky First is an oil painting simulator for learning and practising landscape painting. It runs in a web browser. It is free, needs no account, and saves your paintings in your browser.

**Open the studio: https://sfop.stronghandssoftheart.com**

## Wet-on-wet painting

The lessons teach wet-on-wet painting, in which new paint goes onto paint that is still wet:

1. Cover the canvas with a thin coat of liquid white. Colours blend with this wet layer and get lighter.
2. Paint the sky first, then the land from far to near.
3. Put thin paint over thick paint. Firm paint sticks poorly to thick wet paint.
4. Blend with a clean brush. A brush that still holds paint adds its colour to the blend.

You can also dry the paint and work in layers. Real oil paint takes days or weeks to dry.

## Lessons

Each step has instructions, a demo on your canvas, solutions to common problems, the reason for the step, and what to do differently with real paint.

| Lesson | Result | Subjects |
|---|---|---|
| Mountain lake | <img src="site/public/images/lake.jpg" width="240" alt="A snowy mountain behind a lake with evergreens"> | Clouds, mountain, snow, mist, evergreens |
| Evening glow | <img src="site/public/images/dusk.jpg" width="240" alt="Dark trees against an orange and violet sky"> | Sunset sky, distant hills, dark trees |
| Winter cabin | <img src="site/public/images/cabin.jpg" width="240" alt="A log cabin with a snowy roof between evergreens"> | Winter sky, evergreens with snow, cabin, bare tree, fence |
| Forest waterfall | <img src="site/public/images/falls.jpg" width="240" alt="A waterfall between dark rocks in a green forest"> | Light in a forest, rocks, waterfall, ripples, bushes |
| Ocean wave | <img src="site/public/images/wave.jpg" width="240" alt="A green wave breaking on a beach at dusk"> | Evening sky, sea, wave, foam, beach |

The lesson demos painted these pictures. In Free painting there are no steps, and you choose the canvas.

## Materials

- **Brushes:** background, landscape, soft blender, fan, round, bristle flat, angled, filbert, rigger and script liner, 21 in all with their sizes. You set the pressure and the angle.
- **Other tools:** four painting knives, two natural sponges, a cotton rag and charcoal. The handle of a brush scratches lines into wet paint.
- **Tool sets:** up to 18 of the 29 tools in the row at a time. Pick a ready-made set, or choose your own and save it by name.
- **Paints:** 70 colours, up to 13 on the palette at a time. You can mix them on the palette, on the brush or on the canvas.
- **Mediums:** liquid white thins and lightens paint, clear medium makes it transparent for glazes, and impasto medium thickens it.
- **Canvases:** five sizes, with a wet or dry surface in white, a wet one in black, or a dry one in brown or grey.
- **Varnish:** matte, satin or gloss.

The [user guide](https://sfop.stronghandssoftheart.com/guide.html) explains each tool and technique, with videos. See also [questions and problems](https://sfop.stronghandssoftheart.com/faq.html).

## Limits

Colours on the screen differ from real paint, and were not measured from it. In the studio, all paints hide equally well. Real paints range from opaque to transparent.

## Development

You need Node.js 22.12 or later.

    npm ci
    npm run dev

`npm run build` checks the types and writes the site to `site/dist/`. `npm run preview` serves that copy.

To run the tests:

    pip install playwright && playwright install chromium
    python3 tests/check.py

`CHROME=/path/to/chrome` uses an installed Chrome. Then look at the images in `tests/out/`, because the tests cannot tell whether a painting looks right.

| Document | Content |
|---|---|
| [docs/PAINT.md](docs/PAINT.md) | How the paint is simulated |
| [docs/BRUSHES.md](docs/BRUSHES.md) | How the tools are simulated |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Code structure, storage and versions |
| [docs/INTERFACE.md](docs/INTERFACE.md) | Interface design |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Reasons for past decisions |
| [HANDOFF.md](HANDOFF.md) | Current state and known problems |
| [CHANGELOG.md](CHANGELOG.md) | Changes in each version |
| [CLAUDE.md](CLAUDE.md) | Rules for working on the code |

## License

[MIT](LICENSE). The fonts, the icons and the React library have their own licenses, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
