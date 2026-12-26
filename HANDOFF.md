# Handoff: Sky First Oil Painting (updated 2026-12-26)

## Goal
Learn and practise wet-on-wet landscape painting without physical paint at hand. The app should teach skills that transfer to real paint, not only make pictures.

Main targets: a MacBook touchpad, a mouse on Windows 11, and touch on an iPhone.

## Status
- DONE: paint engine, 8 tools, 13 paints plus liquid white, mixing palette, undo and redo.
- DONE: interface built around the brush and the palette, without tabs on wide screens. The palette shows paint height, replaces the paint tubes and records what each mix is made of. The brush is drawn from its bristles, with its load and mix. The paint on the canvas did not change: the lesson renders match the earlier reference.
- DONE: two guided paintings (Mountain lake, 10 steps; Evening glow, 6 steps) with demos and guides, plus free painting.
- DONE: three more lessons (2026-12-26): Winter cabin (10 steps), Forest waterfall (9) and Ocean wave (9). The owner asked for lessons in the tradition of television wet-on-wet painting; the scenes and the text are original. Each teaches something the first two do not: shapes cut with the knife and thin branches; water over rock and light in a forest; a wave, foam and a beach. The two earlier lessons paint the same as before. Tested with the demos only: nobody has followed the new instructions by hand yet.
- DONE: many saved paintings, a full-screen Paintings screen, sorting, grouping by month, folders (from 12 paintings), names, delete. The painting saved by the first version is moved in.
- DONE: one painting open in two tabs keeps the strokes of both. If both changed, the second is saved as a separate painting.
- DONE: interface for phone, touchpad and mouse. Interface and lesson text in simple technical language.
- DONE: moved from plain JavaScript to TypeScript, React and Vite (2026-12-26). The look, texts, storage and addresses did not change. The stored values of every lesson step, and of scripted strokes with every tool, were identical before and after, screenshots at three sizes matched, and a painting saved by either version opened in the other.
- DONE: all content and facts are in `site/src/data/`, and the code reads them from there. The move did not change the paint: the stored values of every lesson step, and of scripted strokes with every tool, were identical before and after.
- DONE: code in layers. The restructure did not change the paint: 33 fingerprints of lesson renders and scripted strokes were identical before and after.
- DONE: search basics: title, description, canonical address, link preview and icon on every page, structured data, `sitemap.xml` and `robots.txt`. The site has not been registered with Google Search Console or Bing Webmaster Tools.
- DONE: name and logo. The studio is called Sky First Oil Painting since 2026-12-26 (before: Wet-on-wet studio). Page titles, descriptions, link previews and structured data use the full name. The header, and the start screen on a first visit, show the logo with the full name, with "Oil Painting" in a lighter italic (the owner's request). A phone header has no room for a name, so a phone shows it only on that start screen. The home screen icon uses the short name, Sky First. The web address, the Vercel project, the GitHub repository and the storage names keep the old name. Web searches found no painting app called Sky First; no trademark search was made.
- DONE: MIT license, credited to antoniwan (the owner's choice).
- DONE: new drawings of the eight tools (2026-12-26), in the row of tools and in the brush area. The owner approved the row. They are the first part of the design system.
- DONE: second part of the design system (2026-12-26): shared dialog, button, icon button, choices and notice in `site/src/ui/components/`, used by Save picture, the start screen, Change lesson, Not saved and Help. Every dialog closes with an X at the top right, Escape or a click outside. On a phone held upright it is attached to the bottom edge.
- DONE: third part of the design system (2026-12-26): the Paintings screen. Edit opens a dialog with the name and folder, which are kept when Save is pressed (before: as soon as a field was left). Delete painting asks in its own dialog, with the picture. Shared field component.
- DONE: the Daylight look (2026-12-26), chosen by the owner from three mock-ups: light neutral grey, the fonts Newsreader and Instrument Sans, and Phosphor icons. The header, panels and lesson use the shared buttons. Phones have tabs for the lesson, the brush and the palette. A bar shows how much paint the brush holds. The size of a tool and the length of its stroke moved from the brush area to the tooltip of the tool; how to hold the brush for a step moved from the colour buttons to their tooltip and the brush area.
- DONE: the palette in 3D (2026-12-26): a board seen at an angle, with glossy piles, shadows and brush marks. The owner approved a prototype. New piles look as if put out with a knife. Browsers without WebGL 2 or without a graphics processor keep the earlier, flat drawing. Everyone else can choose it with the 3D button (a cube) below the palette (requested by the owner).
- DONE: privacy, legal and credits pages. Not reviewed by a lawyer.
- DONE: changes from a review by six simulated reviewers (Claude agents in set roles, not real users). Defects: undo during a stroke, undo now restores the brush, changing lessons keeps the old painting under its own lesson, palette restore, a lasting "Not saved" button, keyboard focus, layout at 125% and 150% zoom. Lessons: tool position and pressure per step, guides that show the motion, finished-step pictures, problems and remedies, demo pause and slow. Colour: mix it yourself, small amounts, values. A print page per lesson.
- DONE: a review of the code by five Claude agents (data, structure, repetition, defects, interface). Defects fixed: a painting that failed to open could block all painting, a stroke made while the page loaded was replaced, the first click after typing a name was lost, the lesson of a painting could be wrong, blocked storage gave no message, and keyboard focus was lost in Paintings. `check_recovery` in `tests/check.py` covers them.
- DONE: lesson instructions rewritten as numbered actions with a check at the end of each step, after the owner followed the lessons and got different pictures. Guides mark the whole area that the demo paints. Trunk and branches are separate brush buttons. The demos paint the same as before. Tested with scripted strokes only, which used the demos' positions.
- DONE: panels that close to one line, and zen mode (2026-12-26). The owner chose both from mock-ups. Phones keep their three views, because the lesson and the palette do not fit together in 664 px of height.
- DONE: a start screen with five canvas sizes (2026-12-26), chosen by the owner from mock-ups. It replaces the New canvas dialog and opens on the first visit. Each painting stores its size. Lessons keep the 24 x 18 inch canvas.
- DONE: smoother strokes, new tap marks, light on thick paint, and corrected demos (2026-12-26), after an audit of the paint quality. Fast strokes by hand are curves, bends have no dots, and the ridge, tree trunks and Evening glow sky of the demos were repaired. This changed the paint, so the reference and all lesson pictures are new. Saved paintings keep their paint, but the new light changes how they look. Drawing the whole canvas takes about twice as long as before; a stroke only draws the part that changed.
- DONE: blending that keeps colour, and mixing closer to real pigment (2026-12-26), the second part of the paint quality work. Mixes with white are clearer, and dark paints are stronger than before. The lesson mixes have less dark paint or more white for that reason. Saved paintings are converted when opened and look the same.
- DONE: twice the resolution (2026-12-26), the third part of the paint quality work, chosen by the owner after a test. The canvas has 2400 x 1800 pixels, and so have saved pictures. The paint calculation was rewritten and still runs on the processor, not the graphics processor: it is fast enough, and it works the same on every device. Older paintings are enlarged when opened. They look the same, not sharper.
- DONE: Send feedback (2026-12-26). The owner chose a GitHub issue, filled in for the visitor, over a private form with its own server and storage. It needs a GitHub account and is public. The studio still sends nothing by itself.
- DONE: version numbers, from 1.0.0 (2026-12-26), with `CHANGELOG.md` and a GitHub release for each. Help shows the number, and feedback includes it.
- DONE: Paintings and New canvas side by side in the header, with a line before the buttons for the current canvas (2026-12-26). Paintings is shown from the first visit; before, it appeared with the second painting. A phone user did not find the way back after choosing a lesson, and suggested this.
- DONE: weak spots chosen by the owner (2026-12-26). The palette, the brushes and the last undo steps are kept for the next visit. "Paint previous steps" can keep the learner's own paint. Two fingers, a touchpad or Ctrl and the wheel enlarge the canvas. Pens: a stroke replaces a palm that came first, fingers work again two seconds after the pen, full pressure needs full force, and the eraser end is a clean brush. The mist of Mountain lake is tapped instead of dragged, and the reflections of Evening glow follow the hills, so the reference and those lesson pictures are new.
- PLANNED, rules not decided: two modes with the same paint behaviour and different consequences, for example no undo.
- NOT STARTED: the items under "Known weak spots". Ask the owner first.

## Decisions
- The paint is calculated on the CPU in typed arrays, not with WebGL. Why: simpler to tune per bristle, no GPU dependency. Revisit if real devices lag.
- Only the picture of the palette is drawn with WebGL 2, without a library. Why: light, gloss and shadows at full resolution are too slow on the CPU. Flat paint keeps its own colour there, so that mixes can be judged.
- TypeScript with React and Vite, since 2026-12-26. Before: JavaScript modules without a build step. Why: the owner asked for TypeScript plus a framework and left the choice to Claude. Types catch mistakes before the page runs, and the interface is easier to change as components. React was chosen because it is widely used and documented.
- Phosphor for icons, since 2026-12-26. Why: the owner asked for a good icon library. It has an outlined and a filled form of each icon, and only the icons in use are in the build. The drawn brushes stay, because the owner likes them.
- React draws only the interface. Why: the paint engine changes pixels many times a second and has nothing for React to do.
- The build bundles but does not minify. Why: the owner wanted no bundling or minifying. Vite needs the first, not the second, so the published code can still be read.
- Version numbers follow the paintings, not an API. Why: nobody builds on this code, but people keep paintings made with it. The owner agreed to the rules (2026-12-26). They are under "Versions" in docs/ARCHITECTURE.md.
- No ESLint. Why: its TypeScript plugin did not support TypeScript 7 when this was set up. `tsc` in strict mode and `tests/check.py` do the checking.
- Lessons have one canvas size. Why: their guides, demos and pictures are drawn for it.
- New canvas with a lesson selected starts that lesson at step 1. Why: the start screen asks what to paint, so it begins something new.
- The button that opens zen mode also closes it, at the same place on the screen. The owner asked for this (2026-12-26).
- Closed panels are kept for the next visit, zen mode is not. Why: a page that opens without its header and lesson is hard to understand.
- Demos run on the real engine on the learner's own canvas, as one undo entry. Why: they prove the result is reachable with the same tools.
- Each step has a "With real paint" note. Why: transfer to physical painting is the point.
- The page does not use Bob Ross's name, likeness or quotes.
- The name Sky First: after the liquid white, the lessons start with the sky (Forest waterfall with the light behind the trees). Why: the old name had an unwanted double meaning. The logo is one brush stroke in the shape of an S, in the colours of a sky.
- Neutral grey interface. Why: colour is easier to judge against a surround without a tint. It was dark until the Daylight look.
- Height on the palette means amount of paint. Colour strength is shown separately: a line under each paint name, and the "Effect on colour" band for the brush. Why: one height cannot show both. This is a reading of the owner's request, so it may change.
- Taps on the palette use up less paint than the brush gains, and low piles are filled up. Why: refilling by hand would interrupt painting.
- New canvas, and "Apply liquid white" on a painted canvas, start another painting and keep the current one. Why: no action should cost finished work.
- "Paint previous steps" asks where to start when the canvas has the learner's own paint. The first step lays a fresh coat and so replaces the painting; later steps are painted on top of it. Why not mix the two: wet paint cannot be put under paint that is already there. The start offered is the step after the last one that was painted, by hand or by a demo.
- One finger always paints, also on the enlarged canvas. Why: moving the picture with one finger would need a mode, and the learner would paint by accident or not at all.
- Lessons show how to hold the tool but do not set it. Why: the reviewers who first wanted it set agreed that nobody sets a real brush for you.
- Steps load a finished mix unless "Mix it yourself" is on. Why: if the mix and the stroke both fail, a beginner cannot tell which was wrong.
- On phones a brush button shows its purpose and paint, not the tool. Why: the space is needed for the demo button and two brushes. The line below the canvas names the tool once it is loaded.
- The undo history of the last visit is kept only for the painting that is open, and only its newest steps (up to 40, about 70 MB before the browser compresses them). If the storage is full, it is dropped so that the painting can be saved. "Restore palette" is not kept.
- Undo covers the canvas and the brush, not the palette. Why: a shared order would remove a mix when the learner meant a stroke. The reviewers split 3 to 3 on this.
- Left out after the review: colour matching as a separate exercise, a reference photo, strokes without holding the button, a small mirrored view, notes per painting, the mouse wheel for pressure (a touchpad would change it by accident). No scores, layers or colour picker.
- Pictures are exported with `toDataURL`, not `toBlob`. Why: `toBlob` stalled in headless Chrome. Cause not found.

## Not verified
- Safari, Firefox, and any real device. Touch and phone sizes were simulated in Chrome.
- Speed and memory on the owner's devices, also of the palette in 3D. The canvas needs about four times the memory it did before the resolution was doubled. An iPhone could run out.
- How many paintings each browser can hold. A painting takes about 22 MB (35 MB while it is open), plus its picture. Safari can delete site data after seven days of Safari use without a visit.
- Pens: pressure, palm rejection and the eraser were tested with simulated events only. None of the owner's devices uses a pen.
- Zoom with a touchpad in Safari. It uses Safari's own gesture events, which Chrome does not send.
- Five paint names (Prussian Blue, Dark Sienna, Indian Yellow, Yellow Ochre, Phthalo Green) and all colour values come from general knowledge. Eight names were confirmed against a retail set.

## Known weak spots
- Demos take about 1.5 to 2 times as long to calculate as before the resolution was doubled. The longest step takes 21 to 30 s on a 2.1 GHz server, against 14.
- An enlarged canvas shows the same 2400 x 1800 pixels, so it gets soft above about 200%, depending on the screen.
- A second finger that lands more than 300 ms after the first does not zoom, because the first is painting by then.

## Hosting
- Vercel hosts the site at https://sfop.stronghandssoftheart.com (project `wet-on-wet-studio`, root directory `site`). `site/vercel.json` tells it to install, build and publish `site/dist`. A push to `main` publishes the site if the build succeeds. The build does not run `tests/check.py`, so run it before pushing. If the build fails, the site stays as it was.
- The same push starts `.github/workflows/release.yml` on GitHub, which makes the release if `package.json` has a new version. It does not wait for Vercel, so a release can exist although the build failed.
- The first address, https://wet-on-wet-studio.vercel.app, also serves the site, without a redirect. Paintings made there are only there. Do not redirect it before the owner decides how people get those paintings.
- The second address, https://wet-on-wet-studio.stronghandssoftheart.com, was official for a short time on 2026-12-26. Vercel redirects it to the official address (308), so paintings made there cannot be opened while the redirect is on.
- `site/privacy.html` names Vercel and says there are no analytics. Update it before changing host or turning on Vercel Analytics or Speed Insights.
- Any static host works: publish the content of `site/dist` at the root of an address. Paintings belong to one address in one browser: they do not move between devices, or from the earlier copy on claude.ai.
- The claude.ai copy is out of date and stays that way unless the owner asks.
