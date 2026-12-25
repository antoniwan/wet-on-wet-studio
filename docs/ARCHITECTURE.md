# Architecture

## Layers

    engine  <  lessons  <  studio  <  saves  <  ui        main.js puts them together

A module imports only from its own layer or an earlier one. `tests/check.py` enforces this.

| Layer | Responsibility | Does not know about |
|---|---|---|
| `engine/` | Paint: colour, surface, brush, stroke | Lessons, saving, the page |
| `lessons/` | Lesson text and demos, and `DemoRunner`, which paints a demo | Undo, saving, the page |
| `studio/` | State and actions: `Painting` (canvas and undo), `Palette`, `Hand` (tool and paint held), `Course` (lesson and step), `Player` (demo playback). `Studio` joins them | Buttons, layout |
| `saves/` | Storing paintings: `database`, `library`, `keeper`, `packing`, `arrange`, `settings` | Buttons, layout |
| `ui/` | Everything on the page | |

State objects extend `Observable`. The interface calls a method, the object changes and calls `notify()`, and the parts that subscribed redraw. Interface code does not change state directly.

`Studio` uses one thing from a later layer: `studio.keeper`, which `main.js` sets after both exist.

## Paint model

- Each pixel stores absorbance (-ln of linear reflectance) for r, g and b, plus thickness. Mixing is an average of absorbance weighted by thickness, so blue and yellow give green.
- Each bristle holds its own colour and load. On contact it drags wet paint, lifts some, then lays some down (`Brush.touch`).
- `engine/tools.js` holds the physical values of each tool. Tune these before changing the calculations in `brush.js`.
- 50 px is one inch. The canvas is 24 x 18 inches, 1200 x 900 px.
- A tap without movement calls `Brush.dab`: a few short bristle marks, used for trees and bushes.
- Firm paint sticks poorly to thick wet paint, and thinned paint sticks well. This is the "thin over thick" rule.
- `Surface.grab` is 7 on the palette, so brushes load faster there than on the canvas.
- All randomness comes from `engine/random.js`. The order of calls matters: an extra call changes every later stroke.

## Input

`ui/pointer.js` handles mouse, touch and pen on the canvas and palette.

- A tap may move 10 px (finger), 5 px (pen) or 4 px (mouse) and still make one mark. After 250 ms, 4 px is enough to start a stroke.
- A second finger within 300 ms cancels the first finger's paint on the canvas. Later than that, the stroke continues.
- Pressure comes from the pen, or from the slider for a mouse, touchpad or finger.

## Storage

Everything is in the visitor's browser. `privacy.html` describes it to them, so change both together.

IndexedDB `wow-studio`, version 2:

| Store | Key | Value |
|---|---|---|
| `paintings` | `id` | `{id, name, folder, lesson, step, created, updated, ground, blank}` |
| `pixels` | painting id | `{colour, thick}` as Float32Array (17 MB), or `{packed: true, colour, thick}` gzipped (about 10 MB) |
| `pictures` | painting id | Full-size JPEG data URL for the Paintings screen |

localStorage: `wow-lesson`, `wow-step`, `wow-press`, `wow-current` (open painting), `wow-view` (sorting and grouping).

- Version 1 held one painting in store `s`, key `cv`. The upgrade in `database.js` moves it in as the first painting, in one transaction.
- `Keeper` saves 0.9 s after the last change, when the page is hidden, and before switching. If a save fails, it shows a message and does not switch.
- The open painting is stored unpacked so that saving is fast. It is packed after you switch away from it.
- A folder is a name on a painting, so an empty folder disappears.
- One painting can be open in two tabs. Returning to a tab loads the newer version if there is nothing unsaved there, which clears its undo history. If both tabs have new strokes, `Library.save` finds that the stored `updated` time is not the one this tab continued from, and saves this version as a separate painting.
- Undo history is per session. Switching paintings clears it.

`saves/arrange.js` decides when the Paintings screen shows more controls: the Paintings button from 2 paintings, sorting from 6, folders and grouping from 12 (grouped by month at first) or as soon as a folder exists. The Folder field is one of those controls, so the first folder can only be made from 12 paintings.

## Layout

The page does not scroll. On wide screens the brushes are always visible, with Lesson and Paint as tabs. On compact screens Brushes, Lesson, Paint and Palette are tabs below the canvas. The media query is in `css/layout.css`, `css/panels.css` and `ui/tabs.js`: change all three together.

## How to

- **Add a lesson:** write a file like `lessons/dusk.js`, list it in `lessons/index.js`, add a picture in `site/images/`, then run `tests/check.py --accept` once the images look right.
- **Add a paint:** add it to `PAINTS` in `engine/colour.js`, and give it a place in `studio/palette.js`.
- **Change stored data:** raise `VERSION` in `database.js` and extend `upgrade`. Never drop a store before its data has moved. Add a check like `check_upgrade`.

## Tests

`tests/check.py` runs everything in Chrome:

- `unit.js`: engine, lesson data, sorting and grouping, packing
- lesson renders compared with `golden.json`, a coarse colour grid. This detects a change in the paint, not whether it looks right. After an intended change, look at the images and run `--accept`
- painting, undo, demos and downloads; saving, switching, deleting and folders; one painting in two tabs; the upgrade from version 1; touch; the layout at four phone and tablet sizes
- no page errors and no requests to other sites
