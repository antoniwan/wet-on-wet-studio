# Around the easel

Everything you can see, click, pinch or accidentally close. The rule of the room: the canvas is the star, everything else holds its coat.

A warning for writers. This page may be playful. **The studio itself may not.** Its buttons, messages and lessons use simple, honest, technical words and the standard name for each tool, because somebody halfway through a cloud does not want a joke.

## Where things stand

**The page does not scroll.** You should never lose your brush below the fold.

- **Wide screens** show everything: the canvas with the lesson below it, and the brush and palette beside it.
- **Compact screens** show the brush in use below the canvas, and under it one of three things: the palette, the brush settings or the lesson (the `view` of `ui/app.tsx`). The tabs for them (`ui/views.tsx`) are at the bottom, or in the header on a phone held sideways.
- **Phones held upright** (up to 620 px wide) put the buttons and brushes of a lesson step first and the row with the lesson name below them, so that the demo button and the first two brushes fit at 390 x 664. `tests/check.py` checks every step.

A lesson step shows one of four texts at a time, because the space is small and hidden text was missed.

The media query for compact screens is in `css/layout.css`, `css/bench.css` and `css/lesson.css`, and the opposite of it in `css/focus.css` and `ui/use-wide.ts`. They are quintuplets: change them all together.

**Wash and Reload** (`ui/care-buttons.tsx`) are on the page twice, and only one pair shows at a time. On phones the brush settings take the place of the brush summary, which used to take the buttons down with it. A painter without a wash is a painter with one colour, and it is brown. So a second pair stands beside Full, Corner, Edge and Handle, on one line down to 320 px wide. In zen mode, Close needs the room: there is only Wash, and with the phone held sideways neither, until Close brings the summary back.

## The header

Paintings and New canvas come first, and a line separates them from the buttons for the current canvas (`check_header` in `tests/check.py`). The Paintings button is always there, because it is the way back from a lesson.

**Charcoal** has two parts, Tip and Side, in place of Full, Corner, Edge and Handle. Picking it up selects the tip, and the next brush starts with Full. Wash is off, and the palette politely declines it with a message.

**Handle** is a fourth part beside Full, Corner and Edge, and only brushes have it. The side view turns the brush around, and the contact view shows one point. The load and the mounds stay as they are, because the paint is at the other end. Another brush, or a lesson step, starts with Full. The eraser of a pen still wipes with the bristles.

**The rag** holds no paint, so Wash is off and the palette says why.

**Dry the paint** is beside Redo, because it acts on the whole canvas and is an undo step. It dries everything at once. If nothing is wet, it says so.

**Varnish** is in Save picture, below the picture, because it is the last thing that happens to a painting. Each choice is an undo step and shows at once.

Where there is little room the style sheet hides the words of a button and leaves its icon. Screen readers still read the words.

## Where does this colour go?

Point at a colour of a lesson step and the canvas answers. It paints nothing, however tempting.

- **What shows:** the area in the colour of the paint, a darker canvas around it (white paint on a white canvas is otherwise a rumour), and the outline of the tool, which repeats the demo's strokes. A clean brush gets stripes. The guides step aside meanwhile.
- **When:** while a mouse or pen points at the button, or while the button has the keyboard focus. A finger cannot point without pressing, so a tap loads the paint and shows the area for 3 seconds. Starting a stroke ends it.
- **Where it comes from:** the demo. `strokesWith` in `lessons/demo.ts` picks the strokes made with that kit, and `ui/kit-preview.ts` turns them into an area and a moving outline. A new lesson gets all this for nothing. A step without a demo, such as the signature, keeps its guide and shows no area.
- **Less motion:** if the system asks for reduced motion, the area shows and the outline stays away.

`ui/footprint.ts` has the outline of every tool, for this, for the demo and for the pointer.

## Clearing the table

On wide screens the lesson and the brush settings can be closed.

- **The closed lesson** is a bar with the step, its colours, the demo buttons and one action at a time (`StepBar` in `ui/lesson-panel.tsx`).
- **The closed brush settings** are one row (`ui/brush-summary.tsx`).
- **The open lesson** shows one action in full and one line of each of the others. Compact screens and the print page show the whole list.

**Zen mode** is you, the canvas, and as little else as we could get away with. It shows the canvas at full height with a strip beside it for the brush and the palette, on wide screens and on phones held sideways. On other compact screens it only removes the lesson and most of the header.

Closed panels are remembered. Zen is not: it has to be found again each visit, as is traditional.

The button that opens zen mode also closes it and does not move (`stays` in `tests/check.py`), and the same goes for the button of the brush settings. The styles for all this are in `css/focus.css`.

## Starting something

`ui/start-screen.tsx` opens on the first visit and from New canvas. It asks for a lesson or free painting, the size and the surface.

- Lessons are drawn for 1200 x 900 (`CANVAS`) and always use it, so the size and the surface can only be chosen for free painting.
- The brown and the grey canvas are dry, because a coat of liquid white would hide the tone that you just chose.
- `Painting.start` and `Painting.load` set the size of the canvas.
- `ratioOf` in `ui/numbers.ts` gives its shape to the style sheets as `--ratio`. Nothing else in `css/` may assume 4:3 for the canvas.

## The brush and the mix

The brush on the screen is not a picture of a brush. It is the brush.

- `ui/brush-summary.tsx` and `ui/brush-settings.tsx` show `studio.inUse`: the brush in hand, or the demo's brush while a demo plays.
- `ui/brush-drawing.ts` draws it from the bristles' own data, so colour, load and contact are what the engine uses.
- `ui/mix-view.tsx` shows amounts as mounds and effect as a band.
- `ui/components/tool-icon.tsx` draws the row of tools as SVG. The groups of `TOOL_GROUPS` in `data/tools.ts` stand in that order with a line between them. `ui/tool-lines.ts` puts them on at most two lines, with room for eight buttons each, or up to ten or more when many are set out. It keeps every group whole, unless a visitor with thirteen shape brushes makes that impossible. On phones up to 780 px high, the Brush tab hides the brush summary (`#hand`) to make room for the second line, so Wash and Reload stand beside Full, Corner, Edge and Handle there. Those drawings *are* pictures: they are fixed and do not show paint. Both take the colours of wood and steel from `ui/tool-colours.ts`.
- While a step's colour is being mixed on a wide screen, the target takes the place of the "Effect on colour" band, because the brush area is at most 300 px high.

## The reminder to reload

A brush runs dry quietly, and its owner is usually the last to notice. So `ui/load-reminder.tsx` says "Almost empty" on the canvas, where the eyes already are.

- **With a mouse** it is beside the brush outline (`Stage.brushPlace`) and shows the keys `R` and `W` from `data/keys.ts`. It lets strokes through, moves above the brush where there is no room below, and never leaves the frame.
- **After a finger or a pen** (`Stage.touched`) there is no brush to stand beside, so it is a Reload button in the canvas, at the bottom. It moves up while a message is shown.
- **When:** `Hand.ranLow`. The brush is below `NEARLY_EMPTY` (20%) and below half of its last load, because a small load from the corner starts low and deserves a chance.
- **When not:** during a stroke, during a demo, while the handle scratches (it needs no paint), and after a wash. A washed brush is empty on purpose, and nagging it would be rude. The hand's record in `wow-session` keeps `washed` for that reason.

## Choosing the paints

**Paints**, below the palette, opens `ui/paints-dialog.tsx`. It is one of two dialogs made with `ui/sets-dialog.tsx`, and has two views:

- **Palettes** comes first, because seventy tubes are a lot to meet at once: the visitor's own palettes, the paints of the open lesson, and the ready-made ones. A press chooses all paints of a palette.
- **All paints** is the library, shelf by shelf. Every paint has a swatch, alone and with white, because half of them are nearly black alone.

Some manners:

- What is chosen stands at the bottom in both views, as dots and a number. At 13, the others cannot be ticked until one is cleared.
- Nothing on the palette changes before "Set out", and Restore palette takes it back until the palette is used.
- "Save palette" asks for a name in the same place. A name that exists already turns Save into Replace. A deleted palette can be brought back until the dialog closes.
- A lesson step loads its mix whatever is on the palette. With "Mix it yourself" on, the line below the palette names a paint of the step that is not set out.

The row of buttons below the palette is as wide as the space for the palette, not as wide as the palette, or a small phone would have no room for the words.

## Choosing the tools

The plus after the last tool opens `ui/tools-dialog.tsx`. It has the same two views and the same manners as the paints, because nobody should have to learn a shop twice: **Sets**, the visitor's own and the ready-made ones, and **All tools**, group by group.

- At most 18 tools (`MOST_TOOLS`) are set out. With the plus and a few tools of a lesson, that still makes two lines that a finger can hit on a phone.
- The row also shows the tools of the open lesson and the one in the hand, chosen or not. A lesson that asks for a knife you put away would be a riddle.
- If the tool in the hand is put away, the hand takes the widest one of the same group, or the first of the row.
- A tool that is put away keeps its paint. A real one would not thank you for that.

## Labels

Put the pointer on an icon or a tool and its name appears at once. No waiting, no butler. `ui/hover-label.ts` does it, for the whole page, with one element and no list of controls.

- **A new button gets its label by itself.** The label says what a screen reader gets: `aria-label` (the `label` of an `IconButton`) is the name, `aria-description` says what it does, and `aria-keyshortcuts` shows the key. Words already readable on the button are not repeated. Words that the style sheet hides are shown.
- **Do not use `title` on a control.** The browser would add its own label, late and on top of ours. `check_labels` in `tests/check.py` fails if it finds one, or an icon or tool without a label.
- The browser does the rest: the Popover API puts the label above everything, also above dialogs, and CSS anchor positioning (`#label` in `css/base.css`) puts it below the control, or above it where there is no room.
- **A label does not sit on the neighbours.** A group of controls that stand close together sets `anchor-name` and the same name in `--label-group`, and its labels stay outside the whole group: the tools, the paint names, Wash and Reload, the steps. A list also sets `--label-place: beside`, and its labels go to the right or left: the colours of a step. A new tight group needs those lines in `css/`, and its place in `COVERED` in `tests/check.py`.
- It opens for a mouse, a touchpad, a pen that hovers, and the keyboard focus. It closes when you press, type or leave. A finger never opens it.
- Browsers without anchor positioning (before Chrome 129, Safari 26 or Firefox 147) get a normal `title` instead, with the browser's usual wait.

## Dialogs

`ui/components/dialog.tsx` is the window that every dialog except Paintings uses.

- The title and the X stay in place at the top, the content scrolls, and the actions are at the bottom with the main one last.
- The X, Escape and a click outside give the answer `''`, which changes nothing. So a dialog needs no Close or Cancel button: walking away is always safe.
- With `onSubmit` a dialog holds fields. Enter or the main button sends them, and it stays open if they were not saved.
- On a phone held upright it is attached to the bottom edge.

`button.tsx`, `field.tsx`, `choices.tsx`, `notice.tsx` and `icon.tsx` in the same folder are the parts it is filled with. The buttons of the header and the panels are the same `Button` and `IconButton`. Their styles are in `css/base.css` (buttons and icons) and `css/dialogs.css`.

`ui/toast.ts` puts its message inside the open dialog, if there is one, because a dialog covers the rest of the page and a message nobody sees is only a diary.

## Send feedback

`ui/feedback-dialog.tsx` is opened from the header on wide screens and from Help everywhere, because a phone header has no room.

It sends nothing. `issueAddress` in `ui/feedback-issue.ts` makes the address of a new GitHub issue with the title and text in it, and the visitor posts it there. The dialog stays open afterwards, and `App` keeps the text until the page is reloaded.

The technical details are shown before they are added. When they change, change `privacy.html` too. The address has no `labels`, because GitHub answers with an error page if the visitor may not set them.

## The user guide

`site/guide.html` explains everything, with pictures and short videos, and `site/faq.html` answers the "why did it do that?" questions. Help links to both and opens them in a new tab, so that nobody loses sight of a wet painting. Help itself stays short: it is for the brush in your hand, the guide is for the chair.

How to remake the pictures: "Update the user guide" in [ARCHITECTURE.md](ARCHITECTURE.md#how-to).

## Colours and letters

The interface is light grey (`--bg`), and deliberately dull. A grey without a tint does not change how the colour beside it looks.

- It is one background for the whole studio. Only the canvas and the palette are objects on it. The lesson, the brush and the buttons float, without boxes, and nobody has drifted off yet.
- Loaded paint can be any colour, including the exact grey of the background. So paint on the brush, in the contact area, in the mounds and in the "Effect on colour" band has a thin dark edge: `--paint-edge` in `css/tokens.css`, and `PAINT_EDGE` in `ui/brush-drawing.ts` for the canvas drawings. Change both together.
- Titles use Newsreader (`--title`), other text Instrument Sans (`--text`).
- `ui/components/icon.tsx` lists the Phosphor icons in use by what they mean here: outlined, or filled when a button is on.
- **Brushes and knives are never icons.** They are the drawings in `tool-icon.tsx`, and they know it.
