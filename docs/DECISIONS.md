# Why is it like that?

Every odd thing in this studio has a reason. Some of the reasons are even good. Look here before you "fix" something, because it may have been fixed into that shape on purpose.

"The owner" is antoniwan, who decides. "Claude" is the AI that wrote the code, and does not.

## Paint

- **The paint is calculated on the processor, in plain arrays, not on the graphics processor.** It is easier to tune bristle by bristle, and it works the same on every device. Revisit it if real devices lag.
- **Only the *picture* of the palette uses WebGL 2.** Light, gloss and shadows at full resolution are too slow otherwise. Flat paint keeps its own colour there, so that mixes can be judged.
- **Height on the palette means amount of paint.** Strength is shown separately: a line under each paint name, and the "Effect on colour" band for the brush. One height cannot tell two stories. This is a reading of the owner's request, so it may change.
- **Taps on the palette use up less paint than the brush gains, and low piles fill themselves.** Refilling by hand would interrupt painting.
- **Paint can dry.** The owner wants a full oil painting studio (2026-12-27). Drying covers the whole canvas at once, and all dry paint is one layer: painters cannot take a dry layer out again either.
- **Dry paint is stored beside the wet paint, without raising the database version.** Raising it would lock an older version out of every painting. This way it is locked out only of those with dry paint.
- **Clear medium is a pile on the palette, not a switch.** Painters mix it in, so the amount stays in their hands. It stands in front of the two rows, because both are full.
- **At most 13 paints are set out, and the visitor chooses which.** More would make the piles and their names too small on a phone. The order on the palette is fixed, light to dark, so nobody has to look for the red. The first thirteen are the starter palette, because the lessons use them. Everybody else waits in the shop.
- **The library names no brands.** The names are the usual ones, and the pigment codes say what is meant. A brand's range would be a promise about colours that nobody here has measured.
- **Opaque and transparent are only labels.** They describe the real tube. In the studio every paint hides equally well, and clear medium makes it transparent. Giving each paint its own hiding power would change every lesson.
- **A saved palette is a list of paints, not a painting of the palette.** Using one, replacing it or deleting it touches no mix and no picture.
- **A mix has 24 slots, not one number for each paint.** With one for each, the palette would need 100 MB for the library, mostly to write down that there is no Davy's Grey in the sky.
- **Setting out other paints clears the two rows of piles, not the mixes in front of them.** The piles move when their number changes, and a pile put down on another one is mud.
- **Impasto medium does not make paint paler.** Averaged in like a paint, it would act like a white. A thick layer with half the pigment still hides what is below, so the colour stays, up to equal parts.
- **The canvas remembers how thick the paint is, not why.** Recording impasto medium for every pixel would take 17 MB on phones that have none to spare.
- **The canvas has 2400 x 1800 pixels.** The owner chose this after a test.

## Lessons

- **Demos run on the real engine, on the learner's own canvas, as one undo step.** They prove that the result is reachable with the same tools.
- **Each step has a "With real paint" note.** The point is to paint on something that can fall face down on a carpet.
- **Lessons show how to hold the tool but do not set it.** The reviewers who first wanted it set agreed that nobody sets a real brush for you.
- **Steps load a finished mix unless "Mix it yourself" is on.** If the mix and the stroke both fail, a beginner cannot tell which was wrong.
- **Pointing at a lesson colour shows its area, not the demo itself.** The owner asked whether it should play the demo. A demo takes about 12 s and changes the canvas, which is a lot to happen because a mouse passed by. So the area shows at once, an outline repeats the strokes, and Play demo stays a button.
- **Lessons have one canvas size.** Their guides, demos and pictures are drawn for it.
- **"Paint previous steps" asks where to start when the canvas has the learner's own paint.** The first step lays a fresh coat and so replaces the painting. Later steps are painted on top of it. The two are not mixed, because wet paint cannot be slid under paint that is already there. The start offered is the step after the last one that was painted, by hand or by a demo.

## Undo and keeping things

- **No action should cost finished work.** New canvas, and "Apply liquid white" on a painted canvas, start another painting and keep the current one.
- **New canvas with a lesson selected starts that lesson at step 1.** The start screen asks what to paint, so it begins something new.
- **Undo covers the canvas and the brush, not the palette.** A shared order would remove a mix when the learner meant a stroke. The simulated reviewers split 3 to 3 on this, so if you disagree, you are in good company.
- **The undo history of the last visit is kept only for the open painting, and only its newest steps**: up to 40, about 70 MB before the browser compresses them. If the storage is full, it is dropped so that the painting can be saved. "Restore palette" is not kept.
- **Closed panels are remembered, zen mode is not.** A page that opens without its header and lesson is hard to understand.

## Hands and buttons

- **One finger always paints, also on the enlarged canvas.** Moving the picture with one finger would need a mode, and the learner would paint by accident or not at all.
- **The button that opens zen mode also closes it, at the same place on the screen.** The owner asked for this (2026-12-26).
- **On phones a brush button shows its purpose and paint, not the tool.** The space is needed for the demo button and two brushes. The line below the canvas names the tool once it is loaded.
- **The interface is neutral grey.** Colour is easier to judge against a surround without a tint. It was dark until the Daylight look.
- **There is no dark area behind the brush.** There was one, so that white paint would show. Then the owner loaded a purple-grey, which promptly vanished into it. Now everything lies on one background, and a thin edge around the paint does the work for every colour.

## Tools of the trade

- **TypeScript with React and Vite, since 2026-12-26.** Before, it was JavaScript modules without a build step. The owner asked for TypeScript plus a framework and left the choice to Claude. Types catch mistakes before the page runs, and the interface is easier to change as components. React was chosen because it is widely used and documented.
- **React draws only the interface.** The paint engine changes pixels many times a second and has nothing for React to do.
- **The build bundles but does not minify.** The owner wanted neither. Vite needs the first, not the second, so the published code can still be read.
- **Phosphor for icons, since 2026-12-26.** The owner asked for a good icon library. It has an outlined and a filled form of each icon, and only the icons in use are in the build. The drawn brushes stay, because the owner likes them.
- **No ESLint.** Its TypeScript plugin did not support TypeScript 7 when this was set up. `tsc` in strict mode and `tests/check.py` do the checking.
- **Version numbers follow the paintings, not an API.** Nobody builds on this code, but people keep paintings made with it. The owner agreed to the rules (2026-12-26). They are under [Versions](ARCHITECTURE.md#versions).
- **Pictures are exported with `toDataURL`, not `toBlob`.** `toBlob` stalled in headless Chrome. The cause was never found. It knows what it did.
- **Feedback is a GitHub issue, filled in for the visitor.** The owner chose it over a private form, which would have needed a server and storage. It needs a GitHub account and is public. The studio still sends nothing by itself.

## Names and words

- **Sky First.** After the liquid white, the first two lessons start with the sky, and most later ones do too (Forest waterfall starts with the light behind the trees). The old name, Wet-on-wet studio, had an unwanted double meaning. The logo is one brush stroke in the shape of an S, in the colours of a sky.
- **The old name lives on** in the earlier web addresses, the Vercel project, the GitHub repository and the storage names. Web searches found no painting app called Sky First. No trademark search was made.
- **The full name is used in** page titles, descriptions, link previews and structured data. The header, and the start screen on a first visit, show it with the logo, with "Oil Painting" in a lighter italic (the owner's request). A phone header has no room for a name, so a phone shows it only on that start screen. The home screen icon uses the short name.
- **The page does not use Bob Ross's name, likeness or quotes.** Neither should the documents, however tempting the trees.
- **MIT license, credited to antoniwan.** The owner's choice.
- **The documents are whimsical, the studio and the README are not.** The owner asked for whimsy on 2026-12-26 and for plain technical language in the studio on 2026-12-25: the interface, the lessons and the pages in `site/`. The README joined the plain side on 2026-12-28, because the owner wants it to be about oil painting and learning it.

## Why the labels are not `title`

- **`title` is the most native label there is, and it makes you wait** about half a second or more. No browser lets a page change that. The owner asked for labels as quick and as native as possible (2026-12-27), so the page only says when, and the browser's own popover and anchor positioning do the where.
- **The newer `interestfor` attribute was left on the shelf.** It opens a popover on hover without any script, but it needs one popover for every button, and we did not count on it in Safari and Firefox.

## Things we left out on purpose

After the review: colour matching as a separate exercise, a reference photo, strokes without holding the button, a small mirrored view, notes per painting, and the mouse wheel for pressure (a touchpad would change it by accident).

No scores, no layers that can be hidden or moved, no colour picker. Paint has none of them, and has managed.

## How it got here

It all happened very quickly. The short version, up to 2026-12-26:

1. **An engine, eight tools, thirteen paints and liquid white**, with a mixing palette, undo and redo, two guided paintings and free painting.
2. **Many saved paintings**, with a full-screen Paintings screen, sorting, grouping by month and folders. The single painting of the first version was moved in. One painting open in two tabs keeps the strokes of both.
3. **An interface built around the brush and the palette.** The palette replaced the paint tubes and learned to say what each mix is made of.
4. **Code in layers**, then all content and facts in `site/src/data/`, then **TypeScript, React and Vite**. Each time the stored paint was compared before and after, and was identical.
5. **A review by six simulated reviewers** (Claude agents in set roles, not real users). It brought tool position and pressure per step, guides that show the motion, finished-step pictures, problems and remedies, demo pause and slow, mix it yourself, small amounts, values, a print page per lesson, and a list of repaired defects.
6. **A review of the code by five Claude agents.** It repaired, among others, a painting that failed to open and blocked all painting, a stroke lost while the page loaded, and keyboard focus lost in Paintings. `check_recovery` in `tests/check.py` keeps them repaired.
7. **Lesson instructions rewritten** as numbered actions with a check at the end of each step, after the owner followed the lessons and got different pictures. Guides mark the whole area that the demo paints. Tested with scripted strokes only, which used the demos' positions.
8. **Better paint, in three helpings**: smoother strokes, new tap marks and light on thick paint; then blending that keeps colour, and mixing closer to real pigment; then twice the resolution. Dark paints became stronger, so the lesson mixes have less dark paint or more white. Saved paintings are converted when opened. They look the same, not sharper, although the new light changed how older ones look.
9. **The design system**: new drawings of the tools, shared dialogs and buttons, the Paintings screen, and then the **Daylight look**, chosen by the owner from three mock-ups.
10. **The palette in 3D**, after a prototype the owner approved. The 3D button (a cube) brings back the flat view.
11. **Panels that close, zen mode, and a start screen with five canvas sizes**, all chosen from mock-ups. Phones keep their three views, because the lesson and the palette do not fit together in 664 px of height.
12. **The name, the logo, the privacy, legal and credits pages, search basics, Send feedback and version numbers.**
13. **Paintings and New canvas side by side in the header.** A phone user did not find the way back after choosing a lesson, and suggested this.
14. **A round of weak spots chosen by the owner**: the palette, brushes and last undo steps survive a reload, the canvas zooms, "Paint previous steps" can keep your own paint, pens and palms get along, the mist is tapped instead of dragged, and the reflections of Evening glow follow the hills.
15. **Three more lessons**: Winter cabin, Forest waterfall and Ocean wave. The owner asked for the spirit of television wet-on-wet painting. The scenes and the words are our own, and each lesson teaches what the first two do not: buildings cut with a knife, water falling over rock, and light inside a wave.
16. **Paint that dries, and a natural sponge**, first as a prototype. The owner asked about sponges, varnish and drying a layer, then said "grow it", then "Build it".
17. **Clear medium for glazes**, the next part of that plan.
18. **A soft blender**, the part after that. It sits last, on key 0, so that nobody's keys moved.
19. **Varnish**, the last part. It lives in Save picture and not in the header, because it belongs to the end of a painting and the header of a phone has no room left. It is a finish over the picture and not a layer of paint, so new paint simply removes it.
20. **Tools in groups**, at the owner's request: always in a logical order, also when new ones arrive. Everybody's keys moved, except the one of the 2-inch brush. See entry 18 for how long that promise lasted.
21. **Charcoal and toned canvases**, so that a painting can start with a drawing. Charcoal is stored as a thin film of wet paint and not as a layer of its own: it smudges, dries, undoes and saves like the rest, and older versions can open it.
22. **Impasto medium**, from the list of what was missing after the full studio plan. It stands beside the clear medium and disagrees with it about everything.
23. **A bristle flat, an angled brush and a rigger, and a key per group.** Ten number keys were taken, so a key now picks a group and steps through it. Letters were the other idea, but `W`, `R`, `C`, `V` and `Z` already work here, and nobody remembers fourteen letters.
24. **A rag, and scratching with the brush in your hand.** Claude proposed both, because a painting could only be corrected by adding to it, and the owner said to build all of it. Claude first built the handle as a tool of its own, on the grounds that all handles scratch alike. The owner asked for something realistic and coherent, and real painters do not own a brush without bristles: they turn around the one they are holding. So Handle is a hold, like Corner and Edge. The brush keeps its paint, and a big one scratches wider. The rag never gets dirty: washing a rag is not what anybody came to learn.

From version 1.0.0 on, [CHANGELOG.md](../CHANGELOG.md) tells the story.
