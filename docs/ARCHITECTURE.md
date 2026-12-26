# Architecture

## Files

| Place | Content |
|---|---|
| `site/*.html` | The pages. Each is an entry of the build |
| `site/src/` | The code, in TypeScript |
| `site/css/` | Styles: `tokens.css` has the fonts and colours of every page, five more files are for the studio, `print.css` for the print page, `pages.css` for the text pages |
| `site/public/` | Files published as they are: pictures, font, licenses, `robots.txt`, `sitemap.xml` |
| `site/dist/` | The built site. Not in git |
| `site/vercel.json` | How Vercel builds the site |
| `package.json` | The version, the libraries and the commands |
| `CHANGELOG.md` | What changed in each version |
| `.github/workflows/release.yml` | Makes the GitHub release of a new version |
| `vite.config.ts` | How Vite builds it. The code is bundled but not minified, with source maps |

`npm run build` runs `tsc`, which only checks types, and then Vite. An import names the file with its ending, `.ts` or `.tsx`.

## Layers

    data  <  engine  <  lessons  <  studio  <  saves  <  ui

A module imports only from its own layer or an earlier one. `tests/check.py` enforces this.

| Layer | Responsibility | Does not know about |
|---|---|---|
| `data/` | Everything that is content or a fact and not a calculation: see "Data" | Any code |
| `engine/` | Paint: colour, surface, brush, stroke | Lessons, saving, the page |
| `lessons/` | The demos, joined to the lesson texts, and `DemoRunner`, which paints a demo | Undo, saving, the page |
| `studio/` | State and actions: `Painting` (canvas and undo), `Palette`, `Hand` (tool and paint held), `Course` (lesson and step), `Player` (demo playback). `Studio` joins them | Buttons, layout |
| `saves/` | Storing paintings: `database`, `library`, `keeper`, `session`, `packing`, `arrange`, `settings` | Buttons, layout |
| `ui/` | Everything on the page. The only layer that uses React | |

Outside the layers:

- `main.tsx` starts the studio page and `print.tsx` the print page.
- `create-studio.ts` puts together what works without React: the state, saving, the canvases and painting on them.
- `observable.ts` and `typed.ts` import nothing, and every layer after `data/` may use them.

`Studio` uses one thing from a later layer: `studio.keeper`, which `create-studio.ts` sets after both exist. `studio/settings.ts` holds the types of what `Studio` is given, so that `studio/` does not import from `saves/`.

## State and React

`Painting`, `Hand`, `Course`, `Player` and `Keeper` extend `Observable`. The interface calls a method, the object changes and calls `notify()`, and the components that watch it are drawn again. Interface code does not change state directly.

- `useWatch(object)` makes a component watch an object. The component then reads what it needs from the object itself. A component must watch every object that it reads.
- `useStudio()` gives a component the studio, the stage, the settings and the messages.
- `App` keeps only what belongs to the interface: which view, panels and dialog are open, zen mode, and whether colours show as greys. A panel does not act on another panel: `App` passes the action on.
- `Palette` is not observable, because strokes change its paint all the time: whoever changes it calls `stage.refresh()`.
- What happens on every frame is too frequent for `notify()`. `Player.onFrame` has one listener, set in `create-studio.ts`. `Stage.drawn` tells the brush and palette components that a frame was drawn, at most once per frame.
- React does not draw the paint. The two canvases that hold it, and the message line, are made in `create-studio.ts`, and `ui/easel.tsx` and `ui/palette-panel.tsx` put them in the page. They stay the same elements for the whole visit.
- State objects, `Stage`, `PointerPainter` and `Toast` are classes. Everything drawn by React is a function component. `ui/components/` holds the parts used in more than one place.

## Data

`site/src/data/` holds values and their types only: no functions, no page access, no randomness. Code reads these files and does not keep its own copy. Messages and button names stay in the code, beside the action that shows them.

| File | Content |
|---|---|
| `canvas.ts` | Scale and sizes of the canvas, and the surfaces to begin with, with the words of the start screen |
| `paints.ts` | Names and colours of the paints and of liquid white |
| `palette.ts` | Size of the palette and the places of the piles |
| `tools.ts` | Physical values and name of each brush and knife |
| `hold.ts` | Parts of a tool, and the limits and steps of pressure and angle |
| `keys.ts` | Keyboard shortcuts and their Help text |
| `storage.ts` | Names in IndexedDB and localStorage, and the default of every setting |
| `paintings.ts` | When the Paintings screen shows more controls, and their labels |
| `feedback.ts` | Types of feedback, the address of the issues page, and the limits of the text |
| `version.ts` | The version, read from `package.json`, and the address of the changelog |
| `lessons/` | Texts, kits, holds and guides of each lesson, free painting, and the list of supplies |

- Order matters. `PAINTS` sets the order in which mixes are recorded, `TOOLS` sets keys 1 to 8, and the order inside a mix sets the order in which it is added up. Changing any of them can change the paint slightly.
- A step's `actions` are its instructions in order, and `check` says what the canvas should look like before the next step. They must name what the demo does and a learner cannot guess: where to paint, how many rows, when to reload or wash the brush. The guides must cover the area that the demo paints.
- A demo is code, so it is in `lessons/demos/`. `lessons/index.ts` joins it to its step by the step's `id`.
- A number that only one calculation uses stays beside that calculation, for example how fast a shadow falls in `relief.ts`.
- CSS cannot read these files. The canvas colour (`--canvas`) and the shapes of the canvas (4/3) and the palette (3/2) are repeated in `css/`, and `check.py` compares them.

## Paint model

- Each pixel stores absorption for r, g and b, plus thickness. Absorption is the square root of K/S from the Kubelka-Munk theory, `(1 - R) / sqrt(2R)` for a linear reflectance R. Mixing is an average of it weighted by thickness, so blue and yellow give green. The square root was chosen by comparing powers of K/S with spectral.js 3.0.0 on 14 pairs of paints: the mean difference in hue path is 1.4 (OKLab x 100), against 2.6 for the absorbance used before. That reference is a calculation too, not a measurement of these paints.
- To draw, `DEPTH` turns absorption into absorbance, the light is added, and `LUT` gives the screen value.
- Dragging conserves paint: a bristle gains exactly what the canvas gives, and the reverse. A bristle starts a stroke with a copy of the paint under it, and what it still drags at the end of the stroke is dropped. A new layer hides some of what it covers, so laying paint does not conserve the colour below.
- `saves/packing.ts` stores each value in two bytes, in steps too small to see, with `format: 'absorption'` and the `density`. Older paintings hold plain numbers at one pixel per px, and the oldest have no `format` and hold absorbance. They are converted when opened: `enlarge.ts` doubles them, so they look the same but not sharper. Versions of the site from before `density` cannot open the new paintings.
- Each bristle holds its own colour and load. On contact it drags wet paint, lifts some, then lays some down (`Brush.touch`).
- `data/tools.ts` holds the physical values of each tool. Tune these before changing the calculations in `brush.ts`.
- 50 px is one inch. The canvas is 24 x 18 inches, 1200 x 900 px. Tools, lessons, the pointer and sizes all use px.
- A `Surface` holds `density` pixels per px in each direction: 2 for the canvas (`CANVAS.density`), so 2400 x 1800 pixels, and 1 for the palette. `width` and `height` are px, `columns` and `rows` are pixels. `mark` takes px. `redraw`, `dirty` and `span` use pixels. The same stroke lays the same amount of paint at every density.
- `Brush.touch` runs for every pixel under every bristle, so it decides the speed. It reads the strength of the mark from a table, keeps colours in local variables, and writes each pixel once. Run `check_bench` after changing it.
- The bristles of a brush do not all touch at the same moment (`late`), or contacts would show as notches along the edge. The paint of a knife covers less at the rim of its mark (`KNIFE_RIM`), so its edge is smooth.
- A tap without movement calls `Brush.dab`: every bristle that lands makes a short mark, used for trees and bushes. The marks differ in length and get thinner to their end. A tap is several contacts, and `ContactOptions.tap` tells `touch` how far it has come.
- A bristle's mark is placed between pixels, not on the nearest one, so slanted strokes have no steps.
- Where a brush turns, `Stroke` splits a contact into several with a `share` of its paint each, because the outer bristles travel further than the centre.
- By hand, `Stroke.curveTo` paints a curve through the pointer's positions, half a step behind the pointer, and `finish` paints the rest. Demos use `to`, which paints straight lines.
- `Surface.render` lights the canvas from the top left (`light.ts`, from tables, because it runs for every pixel drawn). It uses the height of the paint averaged over 3 x 3 pixels, plus the woven cloth. Flat paint keeps exactly its own colour. The light changes only the picture, not the stored paint. The palette has its own light.
- Firm paint sticks poorly to thick wet paint, and thinned paint sticks well. This is the "thin over thick" rule.
- `Surface.grab` is 7 on the palette, so brushes load faster there than on the canvas.
- What a mix is made of is stored as one share per paint (`PARTS` in `colour.ts`, 14 paints and one entry for paint lifted from the canvas). Shares are averaged with the same weights as the colour, so they agree with it. Every bristle has them. A surface has them only after `recordParts()`, which the palette calls and the canvas does not, because of the memory. They never change the paint itself.
- `describeMix` turns shares into amount and effect. Effect is a paint's share of the absorption of the mix: this is how the studio shows colour strength.
- All randomness comes from `engine/random.ts`. The order of calls matters: an extra call changes every later stroke.

## Palette

- `Palette` uses `ReliefSurface`, whose picture shows the same paint at an angle: height is thickness. `locate` converts a point of the picture to the paint that shows there, and `lean` says how something flat looks there, for the brush outline.
- The picture is drawn by `Board` (`engine/board.ts`, with its GLSL programs in `board-shaders.ts`) with WebGL 2. The CPU sends only the box of paint that changed: colour, and thickness averaged with its neighbours. The graphics processor makes a mesh of the heights and calculates light, shadow and gloss per pixel. It draws only when paint or size changed. The programs are balanced so that flat paint shows its own colour. Keep that when changing the light: white may be a little darker, because highlights need room.
- `Board.for` returns null without WebGL 2, or when it would run without a graphics processor. Then, or when the visitor turns 3D off, `ReliefSurface.render` draws a simpler picture on the CPU, with shadows to the right.
- `ReliefSurface.solid` chooses the view, and `wow-palette3d` keeps the choice. Both views draw the same paint arrays, so nothing is converted when it changes. Each view has its own canvas with the id `pal`, and `PalettePanel` puts one of them on the page. The class `solid` on `#palbox` means 3D. The 3D button is only there if `Board.for` returned a board.
- The size of the 3D picture follows the page (`Board.resize`), so its height in the units of `locate` changes. `picture` holds the size. The paint names are placed with `Board.place`.
- A browser can take the graphics processor away. `Board` then sets everything up again and calls `onRestore`.
- `studio/pile-shape.ts` makes the shape of new piles. It does not use the engine's random numbers, so it does not change later strokes.
- A tap takes one load (`Hand` DIP, 0.32) from the pile or mix under it, and the paint gets lower. The paint removed is 15% of what the brush gains, so that a pile lasts for several loads. A pile below 35% is filled up first. A tap where there is no paint makes a brush mark.
- A stroke moves paint as it does on the canvas. Liquid white picked up on the palette thins the paint on the brush.
- Recording the mix makes a contact on the palette about three times slower than on the canvas (1.7 ms against 0.5 ms for the 2-inch brush, measured in headless Chrome on Linux).

- With Corner selected, a tap takes an eighth of a load (`SMALL_DIP`), for strong paints.
- `reset()` keeps the old paint, about 26 MB, until the palette is used again. The button then reads "Restore palette".

## Brush, undo and lesson kits

- Undo gives the brush back the paint it had before the stroke. `Hand.begin` and `Hand.finish` make a record, `Painting.commit` stores it with the undo step, and `Hand.putBack` restores it only if the brush was not washed or loaded since. A stroke in progress (`Hand.live`) blocks undo, redo and the keys, except pressure.
- `Hand.kit` is the kit in use. Its `hold` (part or parts, pressure range, angle) is drawn in blue on the brush drawings and is not set for the learner. A test compares the parts and the pressure with what the demo does.
- "Mix it yourself" (`Hand.mixing`) makes a kit select the tool only. `difference` in `colour.ts` compares the brush with the target in the OKLab colour space, and `ui/mix-words.ts` puts it in words. Kits thinned without liquid white are still loaded, because the palette has no thinner.
- `Player` runs a demo at a speed that makes it last about 12 s, between hand speed and 6.3 px/ms. Slow is hand speed.

## Input

`ui/pointer.ts` handles mouse, touch and pen on the canvas and palette. `ui/components/slider-canvas.tsx` makes the brush drawings work as sliders, by dragging or with the arrow keys.

- A tap may move 10 px (finger), 5 px (pen) or 4 px (mouse) and still make one mark. After 250 ms, 4 px is enough to start a stroke.
- A second finger within 300 ms cancels the first finger's paint on the canvas. Later than that, the stroke continues.
- Two fingers zoom the canvas (`ui/zoom-input.ts`), and so do pinching a touchpad and Ctrl with the wheel. `Zoom` in `ui/zoom.ts` holds the scale, up to 6, and the place. Only a CSS transform on the canvases changes, so `pointer.ts` still finds the right px from their box on the page, and `Stage` divides line widths by the scale. While two fingers are down, nothing paints until one is lifted and set down again. The palette does not zoom. Another painting on the canvas resets the zoom (`Painting.onReplace`).
- Pressure comes from the pen, or from the brush settings for a mouse, touchpad or finger. `PEN_CURVE` gives a pen a little more pressure than its force in the middle, and full pressure only at full force.
- A pen cancels a touch stroke in progress, which was a palm. Touches are ignored while a pen is used and for 2 s after its last event.
- The eraser end of a pen paints with a clean brush of the same tool, apart from the brush in the hand, so it takes no paint from it.

## Storage

Everything is in the visitor's browser. `privacy.html` describes it to them, so change both together.

IndexedDB `wow-studio`, version 2:

| Store | Key | Value |
|---|---|---|
| `paintings` | `id` | `{id, name, folder, lesson, step, reached, created, updated, ground, blank, width, height}`. Without `width` and `height`, the painting is 1200 x 900. `reached` is how many steps of the lesson were painted; older ones do not have it |
| `pixels` | painting id | `{colour, thick, format, density}` as Uint16Array (35 MB for the standard size), or the same with `packed: true`, gzipped (about 22 MB for a finished lesson). Older ones have Float32Array values and no `density` |
| `pictures` | painting id | Full-size JPEG data URL for the Paintings screen |

IndexedDB `wow-session`, version 1, is written by `Session` (`saves/session.ts`), 1 s after the last change and when the page is hidden. It is a separate database, because losing it costs little:

| Store | Key | Value |
|---|---|---|
| `state` | `now` | The tool, settings and paint of each brush, the lesson and step, the keys of the undo steps in order, and the painting they belong to |
| `state` | `palette` | Colour, thickness and shares of the palette, about 8 MB |
| `steps` | key of the step | One undo step: its rectangle of paint and the brush before and after |

- `Session` ignores its own failures. When the storage is full, `Keeper` asks it to delete the steps (`makeRoom`) and saves the painting again.
- Undo steps are used again only if the open painting is the stored one, with the same `updated` time. A step gets a new `key` when it is undone or redone, because it then holds the other side of the change.
- With two tabs, the one used last decides what the next visit starts with.

localStorage: `wow-lesson`, `wow-step`, `wow-press`, `wow-mix` (mix it yourself), `wow-palette3d` (palette in 3D), `wow-current` (open painting), `wow-panels` (which panels are open), `wow-view` (sorting and grouping).

- Version 1 held one painting in store `s`, key `cv`. The upgrade in `database.ts` moves it in as the first painting, in one transaction.
- `Keeper` saves 0.9 s after the last change, when the page is hidden, and before switching. If a save fails, it shows a message and does not switch. If a painting cannot be opened, the one on the canvas stays open.
- While `Keeper.busy` is true, paintings are being switched, and `Studio` ignores undo, demos and changes of lesson or step.
- A change of lesson or step without a stroke is saved in the painting's record, but the date of the painting stays. At the start of a visit the painting's own lesson is used, because another tab may have chosen a different one.
- The open painting is stored unpacked so that saving is fast. It is packed after you switch away from it.
- A folder is a name on a painting, so an empty folder disappears.
- One painting can be open in two tabs. Returning to a tab loads the newer version if there is nothing unsaved there, which clears its undo history. If both tabs have new strokes, `Library.save` finds that the stored `updated` time is not the one this tab continued from, and saves this version as a separate painting.
- Switching paintings clears the undo history.

`saves/arrange.ts` decides, from the numbers in `data/paintings.ts`, when the Paintings screen shows more controls: sorting from 6 paintings, folders and grouping from 12 (grouped by month at first) or as soon as a folder exists. The Paintings button in the header is always there, because it is the way back from a lesson; with no paintings, the screen says so. The Folder field is one of those controls, so the first folder can only be made from 12 paintings.

## Layout

The page does not scroll. On wide screens everything is visible: the canvas with the lesson below it, and the brush and palette beside it. On compact screens the brush in use is below the canvas, and under it the palette, the brush settings or the lesson (the `view` of `ui/app.tsx`). A lesson step shows one of four texts at a time, because the space is small and hidden text was missed. On phones held upright (up to 620 px wide) a lesson step puts its buttons and brushes first and the row with the lesson name below them, so that the demo button and the first two brushes fit at 390 x 664; `tests/check.py` checks every step. The tabs for the three views (`ui/views.tsx`) are at the bottom, or in the header on a phone held sideways. The media query for compact screens is in `css/layout.css`, `css/bench.css` and `css/lesson.css`, and the opposite of it in `css/focus.css` and `ui/use-wide.ts`: change them all together.

On wide screens the lesson and the brush settings can be closed. The closed lesson is a bar with the step, its colours, the demo buttons and one action at a time (`StepBar` in `ui/lesson-panel.tsx`); the closed brush settings are one row (`ui/brush-summary.tsx`). The open lesson shows one action in full and one line of each of the others; compact screens and the print page show the whole list. In the header, Paintings and New canvas come first, and a line separates them from the buttons for the current canvas (`check_header` in `tests/check.py`). Zen mode shows the canvas at full height with a strip beside it for the brush and the palette, on wide screens and on phones held sideways. On other compact screens it only removes the lesson and most of the header. Zen mode is not stored, the closed panels are. The button that opens zen mode also closes it and does not move (`stays` in `tests/check.py`); the same goes for the button of the brush settings. The styles for all this are in `css/focus.css`.

`ui/start-screen.tsx` opens on the first visit and from New canvas: a lesson or free painting, the size and the surface. Lessons are drawn for 1200 x 900 (`CANVAS`) and always use it, so the size and the surface can only be chosen for free painting. `Painting.start` and `Painting.load` set the size of the canvas. `ratioOf` in `ui/numbers.ts` gives its shape to the style sheets as `--ratio`, and nothing else in `css/` may assume 4:3 for the canvas.

While a step's colour is being mixed on a wide screen, the target takes the place of the "Effect on colour" band, because the brush area is at most 300 px high.

`ui/components/dialog.tsx` is the window that every dialog except Paintings uses. The title and the X stay in place at the top, the content scrolls, and the actions are at the bottom with the main one last. The X, Escape and a click outside give the answer `''`, which changes nothing, so a dialog needs no Close or Cancel button. With `onSubmit` a dialog holds fields: Enter or the main button sends them, and it stays open if they were not saved. `button.tsx`, `field.tsx`, `choices.tsx`, `notice.tsx` and `icon.tsx` in the same folder are the parts it is filled with. The buttons of the header and the panels are the same `Button` and `IconButton`. Where there is little room the style sheet hides the words of a button and leaves its icon; screen readers still read the words. Their styles are in `css/base.css` (buttons and icons) and `css/dialogs.css`.

The interface is light grey (`--bg`), without a tint, so that it does not change how a colour looks. The area behind the brush is darker (`--grey`), so that white and dark paint both show. There `css/bench.css` gives the colours other values for text on a dark ground. Titles use Newsreader (`--title`), other text Instrument Sans (`--text`). `ui/components/icon.tsx` lists the Phosphor icons in use by what they mean here: outlined, or filled when a button is on. Brushes and knives are never icons; they are the drawings in `tool-icon.tsx`.

`ui/feedback-dialog.tsx` is opened from the header on wide screens and from Help everywhere, because a phone header has no room. It sends nothing: `issueAddress` in `ui/feedback-issue.ts` makes the address of a new GitHub issue with the title and text in it, and the visitor posts it there. The dialog stays open afterwards, and `App` keeps the text until the page is reloaded. The technical details are shown before they are added; when they change, change `privacy.html` too. The address has no `labels`, because GitHub answers with an error page if the visitor may not set them.

`ui/toast.ts` puts its message inside the open dialog, if there is one, because a dialog covers the rest of the page.

`ui/brush-summary.tsx` and `ui/brush-settings.tsx` show `studio.inUse`: the brush in hand, or the demo's brush while a demo plays. `ui/brush-drawing.ts` draws it from the bristles' own data, so colour, load and contact are what the engine uses. `ui/mix-view.tsx` shows amounts as mounds and effect as a band. `ui/components/tool-icon.tsx` draws the row of tools as SVG. Those drawings are fixed and do not show paint. Both take the colours of wood and steel from `ui/tool-colours.ts`.

## Search and link previews

Each page in `site/` has its own title, description, canonical address, Open Graph tags (link previews) and icons in its head. They are in the HTML file and not added by React, because many search engines and link previews do not run code. `index.html` also holds the heading and a message for browsers without JavaScript, which React replaces. `index.html` also has structured data (JSON-LD) with the site's name and what the application is. The full name, Sky First Oil Painting, is in all of these. The header, and the start screen of a first visit, show it with `ui/components/name.tsx`; the letters of "Oil Painting" come from their own small font file, which must be made again if those words change. The short name, Sky First, is in `alternateName` and in `apple-mobile-web-app-title`, the name under the icon on an iPhone home screen. `sitemap.xml` lists the pages and `robots.txt` points to it. The home page address is `/`, so link to it as `./`, not `index.html`.

`site/public/images/` holds the pictures below. `link-preview.jpg` is a 1200 x 630 part of the last Mountain lake test image, with the logo and the full name on it.

`logo.svg` is the logo. `icon.png` (192 px) is made from it, and `apple-touch-icon.png` (180 px) too, without the rounded corners because iOS adds its own. Make both again when the logo changes.

Vercel tells search engines not to index preview deployments, so they stay out of results. Of the earlier addresses, wet-on-wet-studio.vercel.app still serves the same site, and its canonical tags name the official one. wet-on-wet-studio.stronghandssoftheart.com redirects to the official one.

## Versions

Numbers have the form major.minor.patch. The first that applies decides:

| Part | Raise it when |
|---|---|
| Major | Older saved paintings are lost or cannot be opened, or the change cannot be rolled back: the version before it could not open what the new one has saved |
| Minor | There is something new, or something works in a different way |
| Patch | Something is repaired |

- Raising `version` in `data/storage.ts` is always a major change, because a browser refuses to open a database with an older version number than it has. So is a new format of the stored paint.
- Every pull request that changes the published site raises the version, because every merge is published. Changes to only documents or tests do not.
- Set it with `npm version minor --no-git-tag-version` (or `major`, `patch`). That changes `package.json` and `package-lock.json`, the only places that hold the number. Add an entry at the top of `CHANGELOG.md` with the same number and the date, in words for people who paint. `tests/check.py` compares the three.
- If `main` got a new version in the meantime, merge it and count up from there.
- After the merge, `release.yml` makes the tag (`v1.2.0`) and the GitHub release, with the text of the changelog entry. Do not make them by hand.

## How to

- **Add a lesson:** write its texts in a file like `data/lessons/dusk.ts` and list it in `data/lessons/index.ts`. Write its demos in a file like `lessons/demos/dusk.ts`, with the same step ids, and list them in `lessons/index.ts`. `lessons/demo.ts` has building blocks that several demos use, such as `band`, `blendUp`, `halves`, `evergreen` and `bush`. Add a picture in `site/public/images/`, then run `tests/check.py --accept` once the images look right. That also writes the pictures of the finished steps to `site/public/images/steps/`. `data/lessons/common.ts` describes the fields of a step. `print.html` prints any lesson from the same data.
- **Add a paint:** add it at the end of `PAINTS` in `data/paints.ts`, and give it a place in `rows` in `data/palette.ts`. Both rows are full, so also change `first` and `apart` there and the width of the names in `css/bench.css`. Piles must be more than 80 px apart, because a tap reaches 40 px.
- **Add a component:** write it in `ui/`, or in `ui/components/` if more than one part of the page uses it. Give it what it needs as props, or let it watch state with `useStudio()` and `useWatch()`. Its styles go in `site/css/`, with the colours from `tokens.css`.
- **Add a canvas size:** add it to `SIZES` in `data/canvas.ts`. Removing one does not affect saved paintings, because each keeps its own width and height.
- **Change stored data:** raise `version` in `data/storage.ts` and add a block to `upgrade` in `saves/database.ts`. Never drop a store before its data has moved. This is a new major version. Add a check like `check_upgrade`.
- **Change the address or the name:** replace it in every file with the commands below, then run `tests/check.py`. It fails if any page, the sitemap or `robots.txt` still differs. Read "Hosting" in `HANDOFF.md` first: saved paintings do not move to a new address.

      git grep -lI "sfop.stronghandssoftheart.com" -- site tests README.md HANDOFF.md | xargs perl -pi -e 's/sfop\.stronghandssoftheart\.com/NEW-ADDRESS/g'
      git grep -lI "Sky First Oil Painting" -- site tests '*.md' | xargs perl -pi -e 's/Sky First Oil Painting/NEW FULL NAME/g'
      git grep -lI "Sky First" -- site tests '*.md' | xargs perl -pi -e 's/Sky First/NEW SHORT NAME/g'

- **Add a page:** copy the head of `privacy.html`, change its text and address, and add the page to `site/public/sitemap.xml`. The build finds it by itself. A page that should not appear in search results gets `<meta name="robots" content="noindex">` instead, and stays out of the sitemap.

## Tests

`tests/check.py` builds the site and then runs everything in Chrome. It tests the pages as built, from `site/dist`. Vite serves the source, set up in `tests/vite.config.ts`, for the tests that import single modules: units, lesson renders and touch.

- types and build
- that `package.json`, `package-lock.json` and `CHANGELOG.md` give the same version, and that Help shows it
- that imports follow the layers, that only `ui/` uses React, and that the names of paints, tools and lessons, the canvas width and the `wow-` keys are not repeated in the code
- titles, descriptions, addresses, icons, sitemap and structured data of every page
- `unit.ts`: data (values only, complete, every demo joined to a step), engine, palette piles, lesson data, sorting and grouping, packing
- lesson renders compared with `golden.json`, a coarse colour grid. This detects a change in the paint, not whether it looks right. After an intended change, look at the images and run `--accept`
- painting, undo, demos and downloads; loading and mixing on the palette, pressure and angle; saving, switching, deleting and folders; one painting in two tabs; the upgrade from version 1; touch; the layout at four phone and tablet sizes and five computer sizes; closed panels and zen mode at the same sizes; the start screen, and paintings of every canvas size
- failed, slow and blocked storage, and paintings deleted in another tab; room for the mix beside Wash at six window sizes
- trying a stroke again after undo, undo during a stroke, palette restore, changing lessons, mixing a step's colour, pausing a demo, keyboard focus, a failed save, and the print page
- the palette in 3D at five window sizes: names, taps on piles, strokes, reset, changing to the flat view and back, and a lost graphics processor. It runs on slow software drawing, so it says nothing about speed. All other checks run without 3D
- the palette, the brushes and undo after a reload, also with full or blocked storage; painting the previous steps with and without the learner's paint; zoom with two fingers and the wheel; pen, palm and eraser, with simulated events
- the feedback dialog: the address it opens, the text it keeps, and its messages. GitHub itself is not contacted
- no page errors and no requests to other sites
