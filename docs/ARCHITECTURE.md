# How it is built

This is the house plan: what is in which room, who may talk to whom, and where your new thing goes. The paint has its own page, [PAINT.md](PAINT.md), and so has everything you can click, [INTERFACE.md](INTERFACE.md).

Read this before changing code. It is friendly, but it means what it says.

## What it is made of

| Ingredient | What it does here |
|---|---|
| **TypeScript**, in strict mode | Catches the mistakes before the paint does |
| **React** | Buttons, panels and dialogs. Nothing else |
| **Vite** | Gathers the code into something a browser can load |
| **Phosphor** | The icons. Brushes are drawn by hand, or at least by code |
| **Plain typed arrays** | The paint. No library, no graphics processor, just very long rows of numbers |
| **WebGL 2** | Only the 3D *picture* of the palette. Without a library, too |
| **IndexedDB and localStorage** | Your paintings and your habits, in your own browser |
| **Playwright, with Python** | Opens Chrome and checks everything |
| **Vercel** | Puts it on the web. There is no server code of ours |

The published code is bundled but not minified, and it has source maps. You can open the developer tools on the live site and read it. Guests are welcome in the kitchen.

## One brushstroke, from hand to screen

1. Your finger moves. `ui/pointer.ts` works out where that is on the canvas, and whether it is a tap, a stroke, a pinch or somebody's palm.
2. `Hand` knows which tool you hold, how hard and at what angle.
3. `Stroke` turns the wobbly path into evenly spaced contacts.
4. `Brush.touch` lets every bristle drag, lift and lay. This is the hot part, in both senses.
5. `Surface.render` lights the part that changed, and only that part.
6. `Painting` files the stroke under undo, together with the paint the brush had before it.
7. After 0.9 seconds of peace, `Keeper` saves it.

React tidies its buttons when it is over. Only the drawings of the brush and the palette follow along live.

## Files

| Place | Content |
|---|---|
| `site/*.html` | The pages. Each is an entry of the build. `guide.html` and `faq.html` are the documentation for visitors |
| `site/public/guide/` | The pictures and videos of those two. `tests/guide.py` makes them, nobody draws them |
| `site/src/` | The code, in TypeScript |
| `site/css/` | Styles: `tokens.css` has the fonts and colours of every page, six more files are for the studio, `print.css` for the print page, `pages.css` for the text pages |
| `site/public/` | Files published as they are: pictures, font, licenses, `robots.txt`, `sitemap.xml`, `llms.txt` (a Markdown guide to the site for AI agents; change it with the pages) |
| `site/dist/` | The built site. Not in git |
| `site/vercel.json` | How Vercel builds the site. It also sends an AI agent that asks for Markdown (`Accept: text/markdown`) at a missing address to `site/api/agent-404.js`, a short Markdown 404 |
| `site/middleware.ts` | Answers `/` with `llms.txt` when the request asks for Markdown. Browsers get the normal page |
| `package.json` | The version, the libraries and the commands |
| `CHANGELOG.md` | What changed in each version |
| `.github/workflows/release.yml` | Makes the GitHub release of a new version |
| `vite.config.ts` | How Vite builds it. The code is bundled but not minified, with source maps |

`npm run build` runs `tsc`, which only checks types, and then Vite. An import names the file with its ending, `.ts` or `.tsx`.

## Layers

    data  <  engine  <  lessons  <  studio  <  saves  <  ui

Think of a building with six floors. A module may borrow from its own floor or from any floor below, and may never shout up the stairs. The paint does not know that buttons exist, and is happier for it. `tests/check.py` patrols the stairs.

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

React is in charge of the buttons. It is not allowed near the wet paint.

`Painting`, `Hand`, `Course`, `Player` and `Keeper` extend `Observable`. The interface calls a method, the object changes and calls `notify()`, and the components that watch it are drawn again. Interface code does not change state directly.

- `useWatch(object)` makes a component watch an object. The component then reads what it needs from the object itself. A component must watch every object that it reads. For something that notifies on every frame, `useWatch(object, shown)` compares only what the component shows, because redrawing the same thing sixty times a second is how a laptop learns to fly.
- `useStudio()` gives a component the studio, the stage, the settings and the messages.
- `App` keeps only what belongs to the interface: which view, panels and dialog are open, zen mode, and whether colours show as greys. A panel does not act on another panel: `App` passes the action on.
- `Palette` is not observable, because strokes change its paint all the time: whoever changes it calls `stage.refresh()`.
- What happens on every frame is too frequent for `notify()`. `Player.onFrame` has one listener, set in `create-studio.ts`. `Stage.drawn` tells the palette and the reminder to reload that a frame was drawn. `Stage.brush` tells the brush components that the brush in use looks different, during a stroke or a demo at most ten times a second: drawing all those bristles takes about as long as drawing the paint. `drawnBrush` in `ui/aim.ts` lists what counts, and `Brush.version` goes up whenever the paint on a brush may have changed.
- `Stage` keeps the guide marks as a picture and draws them again only for another step or size. It leaves the layers over the canvas and the palette alone while nothing on them changes.
- React does not draw the paint. The two canvases that hold it, and the message line, are made in `create-studio.ts`, and `ui/easel.tsx` and `ui/palette-panel.tsx` put them in the page. They stay the same elements for the whole visit.
- State objects, `Stage`, `PointerPainter` and `Toast` are classes. Everything drawn by React is a function component. `ui/components/` holds the parts used in more than one place.

## Data

The pantry. `site/src/data/` holds values and their types only: no functions, no page access, no randomness. Everybody else comes here to read the label, and nobody keeps a private jar: code reads these files and does not keep its own copy. Messages and button names stay in the code, beside the action that shows them.

| File | Content |
|---|---|
| `canvas.ts` | Scale and sizes of the canvas, and the surfaces to begin with, with the words of the start screen |
| `paints.ts` | The library of paints, with names, colours and pigments, the groups in which they are listed, liquid white and the mediums |
| `palette.ts` | Size of the palette, the order of the paints on it, how many fit, which are set out at first, and the ready-made palettes |
| `tools.ts` | Physical values and name of each tool, `TOOL_GROUPS`, the groups and order in which every list shows them, which tools are set out at first, how many fit, and the ready-made sets |
| `hold.ts` | Parts of a tool, and the limits and steps of pressure and angle |
| `keys.ts` | Keyboard shortcuts and their Help text |
| `storage.ts` | Names in IndexedDB and localStorage, and the default of every setting |
| `paintings.ts` | When the Paintings screen shows more controls, and their labels |
| `feedback.ts` | Types of feedback, the address of the issues page, and the limits of the text |
| `version.ts` | The version, read from `package.json`, and the address of the changelog |
| `lessons/` | Texts, kits, holds and guides of each lesson, free painting, and the list of supplies |

- Order matters. The order inside a mix sets the order in which it is added up. Changing it can change the paint slightly. The order inside `TOOLS` does not matter: `TOOL_GROUPS` sets the order everywhere, from wide to narrow in each group, and `GROUP_KEYS` gives each group a number key by its place. `Hand.groups` is what the row and the keys use: the same groups with only the tools that are set out, those of the open lesson and the one in the hand. An empty group is not drawn, and the keys of the others stay.
- A step's `actions` are its instructions in order, and `check` says what the canvas should look like before the next step. They must name what the demo does and a learner cannot guess: where to paint, how many rows, when to reload or wash the brush. The guides must cover the area that the demo paints.
- A demo is code, so it is in `lessons/demos/`. `lessons/index.ts` joins it to its step by the step's `id`.
- A number that only one calculation uses stays beside that calculation, for example how fast a shadow falls in `relief.ts`.
- CSS cannot read these files. The canvas colour (`--canvas`) and the shapes of the canvas (4/3) and the palette (3/2) are repeated in `css/`, and `check.py` compares them.

## Brush, undo and lesson kits

- Undo gives the brush back the paint it had before the stroke. `Hand.begin` and `Hand.finish` make a record, `Painting.commit` stores it with the undo step, and `Hand.putBack` restores it only if the brush was not washed or loaded since. A stroke in progress (`Hand.live`) blocks undo, redo and the keys, except pressure.
- `Hand.kit` is the kit in use. Its `hold` (part or parts, pressure range, angle) is drawn in blue on the brush drawings and is not set for the learner. A test compares the parts and the pressure with what the demo does.
- "Mix it yourself" (`Hand.mixing`) makes a kit select the tool only. `difference` in `colour.ts` compares the brush with the target in the OKLab colour space, and `ui/mix-words.ts` puts it in words. Kits thinned without liquid white are still loaded, because the palette has no thinner.
- `Player` runs a demo at a speed that makes it last about 12 s, between hand speed and 6.3 px/ms. Slow is hand speed.

## Input

Mice are steady, fingers roll, pens come with a palm attached. `ui/pointer.ts` handles mouse, touch and pen on the canvas and palette. `ui/components/slider-canvas.tsx` makes the brush drawings work as sliders, by dragging or with the arrow keys.

- A tap may move 10 px (finger), 5 px (pen) or 4 px (mouse) and still make one mark. After 250 ms, 4 px is enough to start a stroke.
- A second finger within 300 ms cancels the first finger's paint on the canvas. Later than that, the stroke continues.
- Two fingers zoom the canvas (`ui/zoom-input.ts`), and so do pinching a touchpad and Ctrl with the wheel. `Zoom` in `ui/zoom.ts` holds the scale, up to 6, and the place. Only a CSS transform on the canvases changes, so `pointer.ts` still finds the right px from their box on the page, and `Stage` divides line widths by the scale. While two fingers are down, nothing paints until one is lifted and set down again. The palette does not zoom. Another painting on the canvas resets the zoom (`Painting.onReplace`).
- Pressure comes from the pen, or from the brush settings for a mouse, touchpad or finger. `PEN_CURVE` gives a pen a little more pressure than its force in the middle, and full pressure only at full force.
- A pen cancels a touch stroke in progress, which was a palm. Touches are ignored while a pen is used and for 2 s after its last event.
- The eraser end of a pen paints with a clean brush of the same tool, apart from the brush in the hand, so it takes no paint from it.

## Storage

The attic. It is the visitor's attic, in the visitor's browser, and we never go up there. `privacy.html` tells them what is in it, so change both together.

IndexedDB `wow-studio`, version 2:

| Store | Key | Value |
|---|---|---|
| `paintings` | `id` | `{id, name, folder, lesson, step, reached, created, updated, ground, blank, varnish, width, height}`. Without `width` and `height`, the painting is 1200 x 900. `reached` is how many steps of the lesson were painted; older ones do not have it. `varnish` is `matte`, `satin`, `gloss` or null, and is missing before 3.2.0 |
| `pixels` | painting id | `{colour, thick, format, density}` as Uint16Array (35 MB for the standard size), or the same with `packed: true`, gzipped (about 22 MB for a finished lesson). Older ones have Float32Array values and no `density`. If there is dry paint, all of this is one level down: `{packed: true, onDry: {...}}`. If there is clear medium in the wet paint, it is `{packed: true, glazed: {..., medium}, hasDry}` instead, with `medium` as Uint16Array |
| `pixels` | painting id and `.dry` | The dry paint, `{colour, height}` as Uint16Array (35 MB for the standard size), or gzipped with `packed: true`. Missing if nothing is dry |
| `pictures` | painting id | Full-size JPEG data URL for the Paintings screen |

IndexedDB `wow-session`, version 1, is written by `Session` (`saves/session.ts`), 1 s after the last change and when the page is hidden. It is a separate database, because losing it costs little:

| Store | Key | Value |
|---|---|---|
| `state` | `now` | The tool, settings and paint of each brush, the lesson and step, the keys of the undo steps in order, and the painting they belong to |
| `state` | `palette` | Colour, thickness and shares of the palette, about 10 MB, and `paints`, the list of paints that were set out (missing before 3.6.0) |
| `steps` | key of the step | One undo step: its rectangle of paint, the brush before and after, and the key of the dry paint under it |
| `steps` | key of the dry paint | Dry paint that a step needs and that is not on the canvas now, once for all steps that share it |

- `Session` ignores its own failures. When the storage is full, `Keeper` asks it to delete the steps (`makeRoom`) and saves the painting again.
- Undo steps are used again only if the open painting is the stored one, with the same `updated` time. A step gets a new `key` when it is undone or redone, because it then holds the other side of the change.
- With two tabs, the one used last decides what the next visit starts with.

localStorage: `wow-lesson`, `wow-step`, `wow-press`, `wow-mix` (mix it yourself), `wow-palette3d` (palette in 3D), `wow-paints` (paints set out), `wow-palettes` (palettes saved by name), `wow-tools` (tools set out), `wow-toolsets` (sets of tools saved by name), `wow-current` (open painting), `wow-panels` (which panels are open), `wow-view` (sorting and grouping).

- `saves/packing.ts` stores each value in two bytes, in steps too small to see, with `format: 'absorption'` and the `density`. Older paintings hold plain numbers at one pixel per px, and the oldest have no `format` and hold absorbance. They are converted when opened: `enlarge.ts` doubles them, so they look the same but not sharper. Versions of the site from before `density` cannot open the new paintings, so do not roll back past it.
- Dry paint has its own key because it changes seldom: `Library` writes 35 MB when you dry the canvas, and not again after every stroke. The wet and the dry paint are always written and read in one transaction. If the dry paint is missing, the painting is not opened, because it would look wrong and then be saved like that.
- `onDry` is a locked door for versions before 2.0.0. They find no paint where they look, say that the painting could not be read, and leave it alone. They still open every painting without dry paint. The `packed: true` beside it stops them from packing it, which would write over the paint. That is why the database is still version 2.
- `glazed` is the same door with another lock, for versions before 3.0.0, which would show a glaze as opaque paint. A painting whose glazes are all dry has no wet medium, so it is stored as `onDry`.
- Since 3.1.0 the brushes in `wow-session` are stored as `holding`, and `hand` from older versions is still read. The older versions showed an empty page when the stored brush was a tool they had never met. Now they find nothing, shrug, and start with clean brushes and no undo steps. From 3.1.0 on, a strange tool is skipped.
- A version before 3.2.0 shows a varnished painting without varnish, and leaves the varnish in the record when it paints on it. So varnish on a painting with wet paint is ignored when it is opened.
- Brushes and the palette in `wow-session` that were stored before clear medium existed are read with the list of paints of that time (`OLD_SLOTS` in `engine/slots.ts`). Such a palette gets a pile of medium, in place of whatever was mixed at that spot. Impasto medium arrives the same way.
- `wow-paints` decides which paints are set out. If the stored palette has others, for example because a second tab changed them, its mixes are kept and the piles are replaced.
- `wow-palettes` is a list of `{name, paints}`. Paints that a version does not know are skipped when it is read, and so are damaged entries. `wow-toolsets`, a list of `{name, tools}`, works the same way, and `studio/saved-sets.ts` reads both.
- A version before 3.12.0 cannot read the brushes and the palette stored since. It starts with clean brushes, a new palette and no undo steps. Paintings are not affected.
- Version 1 held one painting in store `s`, key `cv`. The upgrade in `database.ts` moves it in as the first painting, in one transaction.
- `Keeper` saves 0.9 s after the last change (and waits for the end of a stroke, because saving holds up the page and the hand notices), when the page is hidden, and before switching. If a save fails, it shows a message and does not switch. If a painting cannot be opened, the one on the canvas stays open.
- While `Keeper.busy` is true, paintings are being switched, and `Studio` ignores undo, demos and changes of lesson or step.
- A change of lesson or step without a stroke is saved in the painting's record, but the date of the painting stays. At the start of a visit the painting's own lesson is used, because another tab may have chosen a different one.
- The open painting is stored unpacked so that saving is fast. It is packed after you switch away from it.
- A folder is a name on a painting, so an empty folder disappears.
- One painting can be open in two tabs. Returning to a tab loads the newer version if there is nothing unsaved there, which clears its undo history. If both tabs have new strokes, `Library.save` finds that the stored `updated` time is not the one this tab continued from, and saves this version as a separate painting.
- Switching paintings clears the undo history.

`saves/arrange.ts` decides, from the numbers in `data/paintings.ts`, when the Paintings screen shows more controls: sorting from 6 paintings, folders and grouping from 12 (grouped by month at first) or as soon as a folder exists. The Paintings button in the header is always there, because it is the way back from a lesson; with no paintings, the screen says so. The Folder field is one of those controls, so the first folder can only be made from 12 paintings.

## Search and link previews

How strangers find the door. Each page in `site/` has its own title, description, canonical address, Open Graph tags (link previews) and icons in its head. They are in the HTML file and not added by React, because many search engines and link previews do not run code. `index.html` also holds the heading and a message for browsers without JavaScript, which React replaces. `index.html` also has structured data (JSON-LD) with the site's name, what the application is, its author (Antonio, by the `@id` his other sites use) and its publisher (Strong Hands, Soft Heart, by its `@id`). They sit inside the two items, because `tests/check.py` expects every item of the graph to carry the site's name and address. The full name, Sky First Oil Painting, is in all of these. The header, and the start screen of a first visit, show it with `ui/components/name.tsx`; the letters of "Oil Painting" come from their own small font file, which must be made again if those words change. The short name, Sky First, is in `alternateName` and in `apple-mobile-web-app-title`, the name under the icon on an iPhone home screen. `sitemap.xml` lists the pages and `robots.txt` points to it. The home page address is `/`, so link to it as `./`, not `index.html`.

`site/public/images/` holds the pictures below. `link-preview.jpg` is a 1200 x 630 part of the last Mountain lake test image, with the logo and the full name on it.

`logo.svg` is the logo. `icon.png` (192 px) is made from it, and `apple-touch-icon.png` (180 px) too, without the rounded corners because iOS adds its own. Make both again when the logo changes.

Vercel tells search engines not to index preview deployments, so they stay out of results. Of the earlier addresses, wet-on-wet-studio.vercel.app still serves the same site, and its canonical tags name the official one. wet-on-wet-studio.stronghandssoftheart.com redirects to the official one.

## Versions

Nobody builds on this code, but people keep paintings made with it. So the numbers are about the paintings. They have the form major.minor.patch, and the first row that applies decides:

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

- **Add a lesson:** write its texts in a file like `data/lessons/dusk.ts` and list it in `data/lessons/index.ts`. Write its demos in a file like `lessons/demos/dusk.ts`, with the same step ids, and list them in `lessons/index.ts`. `lessons/demo.ts` has building blocks that several demos use, such as `band`, `crossSky`, `crosses`, `taper`, `halves`, `evergreen` and `bush`. Add a picture in `site/public/images/`, then run `tests/check.py --accept` once the images look right. That also writes the pictures of the finished steps to `site/public/images/steps/`. `data/lessons/common.ts` describes the fields of a step. `print.html` prints any lesson from the same data.
- **Add a paint:** add it at the end of `PAINTS` in `data/paints.ts`, give it a place in `SHELVES` there, which is its place in the Paints dialog, and in `rows` in `data/palette.ts`, which is its place on the palette. The memory does not grow with the library (`engine/slots.ts`). Never rename a key: saved palettes use it. Piles must be more than 80 px apart, because a tap reaches 40 px, so 7 in a row is the most.
- **Add a ready-made palette:** add it to `PAINT_SETS` in `data/palette.ts`, with at most 13 paints, among its own kind: general, subjects, styles.
- **Add a tool or a size:** add it to `STARTER` or `SIZES` in `data/tools.ts`, by width in its group in `TOOL_GROUPS`, and give it a drawing in `ui/components/tool-icon.tsx`, or a share of the width of another one there. Never rename an id: saved sets use it. A tool in `STARTER` is set out for everybody who has not chosen. The lessons may only use those.
- **Add a ready-made set of tools:** add it to `TOOL_SETS` in `data/tools.ts`, in the order of the row, with at most 18 tools.
- **Add a component:** write it in `ui/`, or in `ui/components/` if more than one part of the page uses it. Give it what it needs as props, or let it watch state with `useStudio()` and `useWatch()`. Its styles go in `site/css/`, with the colours from `tokens.css`.
- **Add a canvas size:** add it to `SIZES` in `data/canvas.ts`. Removing one does not affect saved paintings, because each keeps its own width and height.
- **Change stored data:** raise `version` in `data/storage.ts` and add a block to `upgrade` in `saves/database.ts`. Never drop a store before its data has moved. This is a new major version. Add a check like `check_upgrade`.
- **Change the address or the name:** replace it in every file with the commands below, then run `tests/check.py`. It fails if any page, the sitemap or `robots.txt` still differs. Read "Hosting" in `HANDOFF.md` first: saved paintings do not move to a new address.

      git grep -lI "sfop.stronghandssoftheart.com" -- site tests README.md HANDOFF.md | xargs perl -pi -e 's/sfop\.stronghandssoftheart\.com/NEW-ADDRESS/g'
      git grep -lI "Sky First Oil Painting" -- site tests '*.md' | xargs perl -pi -e 's/Sky First Oil Painting/NEW FULL NAME/g'
      git grep -lI "Sky First" -- site tests '*.md' | xargs perl -pi -e 's/Sky First/NEW SHORT NAME/g'

- **Update the user guide:** when a tool, a paint, a key or a button changes, change `site/guide.html`, and `site/faq.html` if it can surprise somebody. A surprise that needs explaining belongs there on the day it is found. Then film it again:

      python3 tests/guide.py              everything, about ten minutes
      python3 tests/guide.py mix studio   only these scenes

  The script paints in the real studio with a very patient simulated mouse, one frame at a time, so a slow computer makes the same video as a fast one. It needs `ffmpeg` besides what the tests need. Each scene is a function in `tests/guide.py`. Look at the results: no test can tell you that the arrow points at nothing. A key press is shown as a label in the video, because fingers were not in the budget.
- **Add a page:** copy the head of `privacy.html`, change its text and address, and add the page to `site/public/sitemap.xml`. The build finds it by itself. A page that should not appear in search results gets `<meta name="robots" content="noindex">` instead, and stays out of the sitemap.

## Tests

The inspector. `tests/check.py` builds the site and then runs everything in Chrome, where it paints, undoes, reloads, pulls plugs and lands its palm on the canvas. It tests the pages as built, from `site/dist`. Vite serves the source, set up in `tests/vite.config.ts`, for the tests that import single modules: units, lesson renders and touch.

- types and build
- that `package.json`, `package-lock.json` and `CHANGELOG.md` give the same version, and that Help shows it
- that imports follow the layers, that only `ui/` uses React, and that the names of paints, tools and lessons, the canvas width and the `wow-` keys are not repeated in the code
- the user guide: that it has every tool with its key, every paint, canvas size, surface, lesson and shortcut, and that every picture, video and link in it and in the questions exists. A new tool without a line in the guide fails here
- titles, descriptions, addresses, icons, sitemap and structured data of every page
- `unit.ts`: data (values only, complete, every demo joined to a step), engine, palette piles, lesson data, sorting and grouping, packing
- lesson renders compared with `golden.json`, a coarse colour grid. This detects a change in the paint, not whether it looks right. After an intended change, look at the images and run `--accept`
- glazes: a glaze over dry paint, undo, and the same look after a reload, after switching paintings and after drying
- drying: dry paint under new strokes; undo, also after a reload; switching between paintings with dry paint, and deleting one
- painting, undo, demos and downloads; loading and mixing on the palette, pressure and angle; saving, switching, deleting and folders; one painting in two tabs; the upgrade from version 1; touch; the layout at four phone and tablet sizes and five computer sizes; closed panels and zen mode at the same sizes; the start screen, and paintings of every canvas size
- failed, slow and blocked storage, and paintings deleted in another tab; room for the mix beside Wash at six window sizes
- trying a stroke again after undo, undo during a stroke, palette restore, changing lessons, mixing a step's colour, pausing a demo, keyboard focus, a failed save, and the print page
- choosing paints: the limit, closing without a change, restoring, a reload, the paints of a lesson, a ready-made palette, and saving, replacing and deleting one
- the palette in 3D at five window sizes: names, taps on piles, strokes, reset, changing to the flat view and back, and a lost graphics processor. It runs on slow software drawing, so it says nothing about speed. All other checks run without 3D
- the palette, the brushes and undo after a reload, also with full or blocked storage; painting the previous steps with and without the learner's paint; zoom with two fingers and the wheel; pen, palm and eraser, with simulated events
- labels: every icon and tool shows one as soon as the pointer is on it, inside the window, at four sizes, in zen mode and in a dialog; none during a stroke or after a tap; the keyboard focus
- the feedback dialog: the address it opens, the text it keeps, and its messages. GitHub itself is not contacted
- no page errors and no requests to other sites
