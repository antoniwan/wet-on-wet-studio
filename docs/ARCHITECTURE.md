# Architecture

## Layers

    data  <  engine  <  lessons  <  studio  <  saves  <  ui        main.js puts them together

A module imports only from its own layer or an earlier one. `main.js`, and `observable.js`, which imports nothing, stand outside the layers. `tests/check.py` enforces this.

| Layer | Responsibility | Does not know about |
|---|---|---|
| `data/` | Everything that is content or a fact and not a calculation: see "Data" | Any code |
| `engine/` | Paint: colour, surface, brush, stroke | Lessons, saving, the page |
| `lessons/` | The demos, joined to the lesson texts, and `DemoRunner`, which paints a demo | Undo, saving, the page |
| `studio/` | State and actions: `Painting` (canvas and undo), `Palette`, `Hand` (tool and paint held), `Course` (lesson and step), `Player` (demo playback). `Studio` joins them | Buttons, layout |
| `saves/` | Storing paintings: `database`, `library`, `keeper`, `packing`, `arrange`, `settings` | Buttons, layout |
| `ui/` | Everything on the page | |

`Painting`, `Hand`, `Course`, `Player` and `Keeper` extend `Observable`. The interface calls a method, the object changes and calls `notify()`, and the parts that subscribed redraw. Interface code does not change state directly. `Palette` is not observable, because strokes change its paint all the time: whoever changes it calls `stage.refresh()`.

What happens on every frame is too frequent for `notify()`. `Player.onFrame` and `Stage.onDraw` have one listener each, set in `main.js`.

State objects, `Stage` and `PointerPainter` are classes. The panels of the interface are functions that set up one part of the page and return what other parts may call. A panel does not press another panel's buttons: `main.js` passes the action on.

`Studio` uses one thing from a later layer: `studio.keeper`, which `main.js` sets after both exist.

## Data

`site/js/data/` holds values only: no functions, no page access, no randomness. Code reads these files and does not keep its own copy. Messages and button names stay in the code, beside the action that shows them.

| File | Content |
|---|---|
| `canvas.js` | Size and scale of the canvas, and the ways to begin one, with the words of the New canvas dialog |
| `paints.js` | Names and colours of the paints and of liquid white |
| `palette.js` | Size of the palette and the places of the piles |
| `tools.js` | Physical values, name and icon size of each brush and knife |
| `hold.js` | Parts of a tool, and the limits and steps of pressure and angle |
| `keys.js` | Keyboard shortcuts and their Help text |
| `storage.js` | Names in IndexedDB and localStorage, and the default of every setting |
| `paintings.js` | When the Paintings screen shows more controls, and their labels |
| `lessons/` | Texts, kits, holds and guides of each lesson, free painting, and the list of supplies |

- Order matters. `PAINTS` sets the order in which mixes are recorded, `TOOLS` sets keys 1 to 8, and the order inside a mix sets the order in which it is added up. Changing any of them can change the paint slightly.
- A demo is code, so it is in `lessons/demos/`. `lessons/index.js` joins it to its step by the step's `id`.
- A number that only one calculation uses stays beside that calculation, for example how fast a shadow falls in `relief.js`.
- CSS cannot read these files. The canvas colour (`--canvas`) and the shapes of the canvas (4/3) and the palette (3/2) are repeated in `css/`, and `check.py` compares them.

## Paint model

- Each pixel stores absorbance (-ln of linear reflectance) for r, g and b, plus thickness. Mixing is an average of absorbance weighted by thickness, so blue and yellow give green.
- Each bristle holds its own colour and load. On contact it drags wet paint, lifts some, then lays some down (`Brush.touch`).
- `data/tools.js` holds the physical values of each tool. Tune these before changing the calculations in `brush.js`.
- 50 px is one inch. The canvas is 24 x 18 inches, 1200 x 900 px.
- A tap without movement calls `Brush.dab`: a few short bristle marks, used for trees and bushes.
- Firm paint sticks poorly to thick wet paint, and thinned paint sticks well. This is the "thin over thick" rule.
- `Surface.grab` is 7 on the palette, so brushes load faster there than on the canvas.
- What a mix is made of is stored as one share per paint (`PARTS` in `colour.js`, 14 paints and one entry for paint lifted from the canvas). Shares are averaged with the same weights as the colour, so they agree with it. Every bristle has them. A surface has them only after `recordParts()`, which the palette calls and the canvas does not, because of the memory. They never change the paint itself.
- `describeMix` turns shares into amount and effect. Effect is a paint's share of the light that the mix absorbs: this is how the studio shows colour strength.
- All randomness comes from `engine/random.js`. The order of calls matters: an extra call changes every later stroke.

## Palette

- `Palette` uses `ReliefSurface`, which draws the same paint seen at an angle: height is thickness, and shadows fall to the right. `locate` converts a point of the picture to the paint that shows there.
- A tap takes one load (`Hand` DIP, 0.32) from the pile or mix under it, and the paint gets lower. The paint removed is 15% of what the brush gains, so that a pile lasts for several loads. A pile below 35% is filled up first. A tap where there is no paint makes a brush mark.
- A stroke moves paint as it does on the canvas. Liquid white picked up on the palette thins the paint on the brush.
- Recording the mix makes a contact on the palette about three times slower than on the canvas (1.7 ms against 0.5 ms for the 2-inch brush, measured in headless Chrome on Linux).

- With Corner selected, a tap takes an eighth of a load (`SMALL_DIP`), for strong paints.
- `reset()` keeps the old paint, about 26 MB, until the palette is used again. The button then reads "Restore palette".

## Brush, undo and lesson kits

- Undo gives the brush back the paint it had before the stroke. `Hand.begin` and `Hand.finish` make a record, `Painting.commit` stores it with the undo step, and `Hand.putBack` restores it only if the brush was not washed or loaded since. A stroke in progress (`Hand.live`) blocks undo, redo and the keys, except pressure.
- `Hand.kit` is the kit in use. Its `hold` (part, pressure range, angle) is drawn in blue on the brush drawings and is not set for the learner. A test compares the pressure with what the demo does.
- "Mix it yourself" (`Hand.mixing`) makes a kit select the tool only. `difference` in `colour.js` compares the brush with the target in the OKLab colour space, and `mix-view.js` puts it in words. Kits thinned without liquid white are still loaded, because the palette has no thinner.
- `Player` runs a demo at a speed that makes it last about 12 s, between hand speed and 6.3 px/ms. Slow is hand speed.

## Input

`ui/pointer.js` handles mouse, touch and pen on the canvas and palette. `ui/drag-slider.js` makes the brush drawings work as sliders, by dragging or with the arrow keys.

- A tap may move 10 px (finger), 5 px (pen) or 4 px (mouse) and still make one mark. After 250 ms, 4 px is enough to start a stroke.
- A second finger within 300 ms cancels the first finger's paint on the canvas. Later than that, the stroke continues.
- Pressure comes from the pen, or from the brush settings for a mouse, touchpad or finger.

## Storage

Everything is in the visitor's browser. `privacy.html` describes it to them, so change both together.

IndexedDB `wow-studio`, version 2:

| Store | Key | Value |
|---|---|---|
| `paintings` | `id` | `{id, name, folder, lesson, step, created, updated, ground, blank}` |
| `pixels` | painting id | `{colour, thick}` as Float32Array (17 MB), or `{packed: true, colour, thick}` gzipped (about 10 MB) |
| `pictures` | painting id | Full-size JPEG data URL for the Paintings screen |

localStorage: `wow-lesson`, `wow-step`, `wow-press`, `wow-mix` (mix it yourself), `wow-current` (open painting), `wow-view` (sorting and grouping).

- Version 1 held one painting in store `s`, key `cv`. The upgrade in `database.js` moves it in as the first painting, in one transaction.
- `Keeper` saves 0.9 s after the last change, when the page is hidden, and before switching. If a save fails, it shows a message and does not switch. If a painting cannot be opened, the one on the canvas stays open.
- While `Keeper.busy` is true, paintings are being switched, and `Studio` ignores undo, demos and changes of lesson or step.
- A change of lesson or step without a stroke is saved in the painting's record, but the date of the painting stays. At the start of a visit the painting's own lesson is used, because another tab may have chosen a different one.
- The open painting is stored unpacked so that saving is fast. It is packed after you switch away from it.
- A folder is a name on a painting, so an empty folder disappears.
- One painting can be open in two tabs. Returning to a tab loads the newer version if there is nothing unsaved there, which clears its undo history. If both tabs have new strokes, `Library.save` finds that the stored `updated` time is not the one this tab continued from, and saves this version as a separate painting.
- Undo history is per session. Switching paintings clears it.

`saves/arrange.js` decides, from the numbers in `data/paintings.js`, when the Paintings screen shows more controls: sorting from 6 paintings, folders and grouping from 12 (grouped by month at first) or as soon as a folder exists. `ui/gallery.js` shows the Paintings button from 2 paintings. The Folder field is one of those controls, so the first folder can only be made from 12 paintings.

## Layout

The page does not scroll. On wide screens everything is visible: the canvas with the lesson below it, and the brush and palette beside it. On compact screens the brush in use is below the canvas, and under it the palette, the brush settings or the lesson (`ui/views.js`). A lesson step shows one of four texts at a time, because the space is small and hidden text was missed. On phones held upright (up to 620 px wide) a lesson step puts its buttons and brushes first and the row with the lesson name below them, so that the demo button and the first two brushes fit at 390 x 664; `tests/check.py` checks every step. The media query for compact screens is in `css/layout.css`, `css/bench.css` and `css/lesson.css`: change all three together.

While a step's colour is being mixed on a wide screen, the target takes the place of the "Effect on colour" band, because the brush area is at most 300 px high.

`ui/toast.js` puts its message inside the open dialog, if there is one, because a dialog covers the rest of the page.

`ui/brush-panel.js` shows `studio.inUse`: the brush in hand, or the demo's brush while a demo plays. `ui/brush-drawing.js` draws it from the bristles' own data, so colour, load and contact are what the engine uses. `ui/mix-view.js` shows amounts as mounds and effect as a band.

## Search and link previews

There is no build step, so each page in `site/` has its own title, description, canonical address, Open Graph tags (link previews) and icons in its head. `index.html` also has structured data (JSON-LD) with the site's name and what the application is. `sitemap.xml` lists the pages and `robots.txt` points to it. The home page address is `/`, so link to it as `./`, not `index.html`.

`images/link-preview.jpg` is a 1200 x 630 part of the last Mountain lake test image, with the logo and the name on it.

`images/logo.svg` is the logo. `icon.png` (192 px) is made from it, and `apple-touch-icon.png` (180 px) too, without the rounded corners because iOS adds its own. Make both again when the logo changes.

Vercel tells search engines not to index preview deployments, so only the public address can appear in results.

## How to

- **Add a lesson:** write its texts in a file like `data/lessons/dusk.js` and list it in `data/lessons/index.js`. Write its demos in a file like `lessons/demos/dusk.js`, with the same step ids, and list them in `lessons/index.js`. Add a picture in `site/images/`, then run `tests/check.py --accept` once the images look right. That also writes the pictures of the finished steps to `site/images/steps/`. `data/lessons/common.js` describes the fields of a step. `print.html` prints any lesson from the same data.
- **Add a paint:** add it at the end of `PAINTS` in `data/paints.js`, and give it a place in `rows` in `data/palette.js`. Both rows are full, so also change `first` and `apart` there and the width of the names in `css/bench.css`. Piles must be more than 80 px apart, because a tap reaches 40 px.
- **Change stored data:** raise `version` in `data/storage.js` and add a block to `upgrade` in `saves/database.js`. Never drop a store before its data has moved. Add a check like `check_upgrade`.
- **Change the address or the name:** replace it in every file with the commands below, then run `tests/check.py`. It fails if any page, the sitemap or `robots.txt` still differs. Read "Hosting" in `HANDOFF.md` first: saved paintings do not move to a new address.

      grep -rlI "wet-on-wet-studio.vercel.app" site tests README.md HANDOFF.md | xargs perl -pi -e 's/wet-on-wet-studio\.vercel\.app/NEW-ADDRESS/g'
      grep -rlI "Sky First" site tests *.md | xargs perl -pi -e 's/Sky First/NEW NAME/g'

- **Add a page:** copy the head of `privacy.html`, change its text and address, and add the page to `sitemap.xml`. A page that should not appear in search results gets `<meta name="robots" content="noindex">` instead, and stays out of the sitemap.

## Tests

`tests/check.py` runs everything in Chrome:

- that imports follow the layers, and that the names of paints, tools and lessons, the canvas width and the `wow-` keys are not repeated in the code
- titles, descriptions, addresses, icons, sitemap and structured data of every page
- `unit.js`: data (values only, complete, every demo joined to a step), engine, palette piles, lesson data, sorting and grouping, packing
- lesson renders compared with `golden.json`, a coarse colour grid. This detects a change in the paint, not whether it looks right. After an intended change, look at the images and run `--accept`
- painting, undo, demos and downloads; loading and mixing on the palette, pressure and angle; saving, switching, deleting and folders; one painting in two tabs; the upgrade from version 1; touch; the layout at four phone and tablet sizes and five computer sizes
- failed, slow and blocked storage, and paintings deleted in another tab; room for the mix beside Wash at six window sizes
- trying a stroke again after undo, undo during a stroke, palette restore, changing lessons, mixing a step's colour, pausing a demo, keyboard focus, a failed save, and the print page
- no page errors and no requests to other sites
