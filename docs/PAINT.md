# How the paint paints

There is no paint. There are about four million little squares, each holding four numbers, and a great deal of careful gossip between them. This page explains how that turns into a sky.

The first half is for anyone curious. The second half, [Notes for whoever opens the engine](#notes-for-whoever-opens-the-engine), is for people with a wrench.

## One square of canvas

The standard canvas stands for 24 by 18 inches and has 2400 x 1800 pixels. Each pixel knows two things:

- **How thick its paint is.** Zero is bare cloth.
- **What light that paint swallows**: one number each for red, green and blue.

It does not know what *colour* it is. Colour is what is left after the paint has eaten its share of the light, and that is worked out at the last moment, when the picture is drawn.

## Why blue and yellow make green

Ask a computer to average yellow and blue and it hands you something the colour of old dishwater. Screens mix light. Paint does the opposite: every pigment takes some light away, and the mix takes away what both of them take. Yellow eats the blue light, blue eats the red, and green is the survivor.

![Three rows of colour swatches: yellow to blue mixed as paint passes through green, averaged as screen colours it passes through grey-brown, and white to blue mixed as paint gives clear light blues](images/mixing.png)

So the studio never averages colours. It averages *absorption*, using the Kubelka-Munk theory, which compares how much light a paint absorbs with how much it scatters. Two people named Kubelka and Munk published it in 1931, and paint has been going along with it since.

It also explains the bossy paints. One small dab of Phthalo Blue will push around a whole heap of white, here as in life. That is why the palette shows two things for a mix: how *much* of each paint is in it, and how much *effect* each one has. They are often embarrassingly different.

## What happens when a bristle lands

A brush is a crowd of bristles, and every bristle carries its own colour and its own load. Each time one touches the canvas, it does three things, in this order:

1. **It drags.** Wet paint under the bristle is pulled along, and paint pulled from a moment ago is left in its place. This is blending. Nothing is created or lost: what the canvas gives, the bristle gains.
2. **It lifts.** A little paint climbs onto the bristle. An empty brush is hungrier than a full one, which is why a clean brush tidies and a loaded one meddles.
3. **It lays.** If the bristle is carrying paint, it leaves some behind, and is a little emptier for it.

Then the brush moves two to four px and all of them do it again. The 2-inch brush has 300 bristles. They are very busy.

You never see any of this as a rule. You see a sky that is dark at the top and pale at the horizon, because the brush was running out of blue on its way down.

## Wet, dry and the slippery coat

![The same four strokes twice: on dry canvas they are grainy and catch on the weave, on liquid white they are smooth and fade to pale blue](images/wet-and-dry.jpg)

The same brush, the same blue and the same four strokes. Only the canvas differs.

- **On dry canvas** there is nothing to blend with. The cloth has bumps and hollows, and a light touch skips over some of them. Press harder, or thin the paint, and it gets in.
- **On liquid white** the blue meets wet paint. It slides, mixes and gets paler as it goes. This is the whole trick of wet-on-wet, and the reason every lesson starts with a coat of something that looks like nothing.

## Thin over thick

Firm paint does not like landing on thick wet paint. It skates. Thinned paint sticks. Painters call it "thin over thick", and the studio does it with one division: the thicker the paint below and the firmer the paint above, the less is left behind.

This is why the signature comes last and is done with thinned red. Try it with firm paint, and your name will refuse to commit.

## Letting it dry

Real oil paint dries in days, weeks, or just after the exhibition. Here there is a button.

- **Dry paint stays where it is.** No brush blends it, no knife scrapes it off, and nothing gets muddy. Regret is no longer absorbed by the sky.
- **It keeps its colour and its ridges**, and shines a little less, which is how you can tell.
- **New paint lies on top.** Where it is thin, the dry colour shows through. A light touch catches the ridges and misses the hollows.
- **It does not go back**, except with Undo.

## Light

Thick paint stands up, so it needs something to stand up *in*. A light shines from the top left, finds the ridges, brightens one side, darkens the other and puts a small glint on top. The weave of the cloth shows through where paint is thin.

The light only changes the picture, never the paint. And flat paint keeps exactly its own colour: a studio that lies about colour is just a very slow way to be disappointed.

## Charcoal

A drawing under the painting, for those who want to know where the mountain goes before it goes there.

- **It likes dry cloth.** It catches on the raised threads and skips the hollows. Press harder and it gets into those too. On wet paint thicker than its own film it leaves nothing but disappointment.
- **It smudges.** A clean brush spreads it, on purpose or not.
- **It gets into your paint.** Charcoal is loose dust, and white paint on top of it turns grey. Dry the canvas first and the drawing stays where it was put. The button is a fixative as well.

The canvas itself can be brown or grey. On white, every colour looks dark. On a middle value, light looks light and dark looks dark, which saves a surprising amount of repainting.

## Glazes

Clear medium is oil with nothing to say. Paint mixed into it stops hiding things and starts tinting them.

- **Dry first, then glaze.** Over a dry layer, the glaze lies on top like coloured glass. Over wet paint it just joins the party, and the party is brown.
- **A glaze never makes black pink.** It adds its colour to what is below, so light parts take the colour and dark parts stay dark. A white glaze is a thin fog.
- **Two glazes are stronger than one**, if the first is dry.
- About four parts of medium to one of paint is a good start. Strong paints such as Phthalo Blue want nine.

## Impasto

Impasto medium has the opposite temperament: a stiff paste with no colour and excellent posture. Mix it into paint and the strokes stand up, keep the furrows of the brush, and are hard to smooth over.

- **Up to equal parts, the colour stays the same.** You get more paint, not paler paint.
- **Beyond that it turns transparent**, because there is hardly any pigment left to do the hiding. Alone, it is clear.
- **It sits on wet paint** where firm paint would skate off. A white highlight stays white, more or less.
- **Gloss varnish loves it.** Ridges are where the glints live.

## Varnish

The painting is finished. (It is. Put the brush down.) Varnish gives it one surface:

- **Gloss** makes dark colours darker and richer, and puts bright glints on the ridges.
- **Matte** takes every glint away. Dark colours pay for it and turn a little grey.
- **Satin** is what people choose after seeing the other two.

Varnish needs dry paint, so it dries whatever is wet. Paint on it again and it is gone, which is kinder than what happens with a real one.

## The palette

The palette is the same wet paint on a board. Two things are special:

- **It keeps receipts.** Every speck remembers what it was mixed from, so the brush can tell you "mostly white, some blue, and the blue is doing all the work".
- **It stands up.** Paint is drawn in 3D, with height for amount. When a pile gets low, it is really low. Tap it when it is nearly gone and it is quietly filled up first, because nobody ever became a better painter by unscrewing tubes.

## Is it real?

It is honest, but it is not a laboratory. The mixing follows a real theory, reduced to three colour values. The paint colours come from general knowledge and were not measured from tubes. The brushes were tuned until they behaved, by looking.

If something works here and not on your real canvas, believe the canvas.

---

## Notes for whoever opens the engine

Welcome backstage. The jokes thin out here, because the numbers bite. The code is in `site/src/engine/`, and it knows nothing about lessons, saving or the page.

### Who does what

| File | Its job |
|---|---|
| `colour.ts` | Absorption, mixing, and what a mix is made of |
| `surface.ts` | Something flat with wet paint on it, and its picture |
| `brush.ts` | The bristles, and what one contact does |
| `scratch.ts` | What the end of a brush's handle does to wet paint |
| `stroke.ts` | Turns the path of a hand into evenly spaced contacts |
| `light.ts` | How a slope is lit |
| `relief.ts`, `board.ts`, `board-shaders.ts` | The palette, flat and in 3D |
| `enlarge.ts` | Gives old paintings more pixels |
| `random.ts` | All the luck in the building |

### Colour

- Absorption is the square root of K/S from the Kubelka-Munk theory, `(1 - R) / sqrt(2R)` for a linear reflectance R. Mixing is an average of it weighted by thickness.
- The square root was chosen by comparing powers of K/S with spectral.js 3.0.0 on 14 pairs of paints: the mean difference in hue path is 1.4 (OKLab x 100), against 2.6 for the absorbance used before. That reference is a calculation too, not a measurement of these paints. Averaging K/S itself would make dark paints far too strong.
- To draw, `DEPTH` turns absorption into absorbance, the light is added, and `LUT` gives the screen value.
- What a mix is made of is stored as `SLOTS` shares, 24, and a list that says which paint each slot stands for (`engine/slots.ts`). The first slots are always paint lifted from the canvas, liquid white, clear medium and impasto medium. Shares are averaged with the same weights as the colour, so they agree with it. Every bristle has them. A surface has them only after `recordParts()`, which the palette calls and the canvas does not, because of the memory. They never change the paint itself.
- Each brush and the palette have their own list. A list is never changed in place, only replaced by another (`withPaints`, `moveParts`). When a brush touches the palette, both get the same one. When all 24 are taken, the smallest amounts leave and count as canvas paint, so the shares still add up.
- `describeMix` turns shares into amount and effect. Effect is a paint's share of the absorption of the mix: this is how the studio shows colour strength.

### Surfaces and sizes

- 50 px is one inch. The canvas is 24 x 18 inches, 1200 x 900 px. Tools, lessons, the pointer and sizes all use px.
- A `Surface` holds `density` pixels per px in each direction: 2 for the canvas (`CANVAS.density`), so 2400 x 1800 pixels, and 1 for the palette. `width` and `height` are px, `columns` and `rows` are pixels. `mark` takes px. `redraw`, `dirty` and `span` use pixels. `Brush.touch` marks only the box its bristles reached: every pixel in it is lit again on the next frame and kept in the undo step, so a generous box is a slow brush. The same stroke lays the same amount of paint at every density.
- `Surface.render` lights the canvas from the top left (`light.ts`, from tables, because it runs for every pixel drawn). It uses the height of the paint averaged over 3 x 3 pixels, plus the woven cloth. The palette has its own light.
- `Surface.grab` is 7 on the palette, so brushes load faster there than on the canvas.

### Dry paint

- `Surface.dry` is one layer under the wet paint: a colour and a height per pixel, as 16-bit steps. However often you dry the canvas, there is one layer, because each new one is flattened into it. For the standard canvas it takes 35 MB, and its own `tooth` 17 MB more.
- `dryOut` stores the colour that shows (`flat`) and adds up the heights. Hiding is `1 - exp(-9 x thickness)`, so two layers hide exactly what one of their joint thickness would, and the picture stays the same apart from the highlight (`DRY_SHINE`).
- `Brush` knows nothing about it. It meets thickness 0, which it treats as a dry surface, and a different `tooth`: filled cloth, with ridges easier to reach than hollows (`#toothOf`).
- A `DryPaint` is never changed in place. `Painting` keeps it by reference in `settled` and in each undo step.
- It is stored exactly as it is, in the same steps. So changing `DRY_COLOUR` or `DRY_HEIGHT` means converting saved paintings. Where it is kept: "Storage" in [ARCHITECTURE.md](ARCHITECTURE.md).

### Clear medium

- `medium` is a mix key like a paint, with absorption 0. So mixing it in lowers the absorption of the mix, and needs no rule of its own.
- `Surface.medium` holds its share for every pixel, 0 to 1. It is null until a brush with medium touches the canvas, because it takes 17 MB for the standard canvas, and as much again for the copy in `Painting.settled`.
- What shows is `under x (1 - cover x (1 - medium)) + colour x cover`. Without medium this is ordinary hiding. With only medium it is `under`. `flat` and `render` both use it, so drying a glaze does not change it.
- A bristle needs no extra number: its share is in `Brush.parts`. Paint lifted from the canvas counts as canvas paint, except for the medium in it.
- On the palette and in the drawings of the tools nothing shows through, so it is drawn in its own colour (`GEL`, `inBulk`). That is only for show.
- Shares are stored together with their list. Those from before the lists are read with `OLD_SLOTS`, which must not change, or a stored brush would wake up holding another colour.

### Impasto medium

- `impasto` is a mix key with absorption 0, averaged in like a paint, so mixing needs no rule. Whoever shows a mix (`inBulk`) or lays it on the canvas (`Brush.touch`) takes the medium out again, with `pasteScale` and `pasteClear` in `colour.ts`. Up to a share of 0.5 the paint hides as usual. Above that it becomes transparent, and only then uses `Surface.medium`.
- **The canvas does not record it.** What stays is thickness, and thickness was there already. So the canvas needs no memory for it, paintings are saved as before, and paint lifted from a thick stroke counts as ordinary canvas paint.
- `body` in `Brush.touch` goes from 0 to 1 at a share of 0.5. The `BODY_` numbers at the top of `brush.ts` say what it does: the brush holds and lays more, it grips wet paint better, less of the paint below shows in it, and it is dragged less. They were chosen by eye.
- `BODY_THICK` is 4 because saved thickness ends at 4.09 (`THICK_STEPS` in `saves/packing.ts`). Thicker paint would come back flatter after a reload.
- `Brush.furrow` gives neighbouring bristles about the same amount to lay, so a stroke has furrows and not noise. It uses its own numbers (`apart`), so it does not change other strokes.
- `Stroke` makes two contacts out of one with body paint (`BODY_SPLIT`), or every contact would show as a notch. So these strokes take about twice as long to calculate.
- On the palette it only mixes. The paint gets its body on the canvas.

### Varnish

- `Surface.varnish` is the name of one of `VARNISHES` (`data/varnish.ts`), or null. It has no pixels of its own and takes no memory: `render` multiplies the absorption by `deepen`, adds `haze`, and uses `shine` for the highlight in place of the shine of wet or dry paint.
- `mark` removes it, so whatever paints also takes the varnish off. `Painting` keeps it in `settled` and in each undo step.
- The three values were chosen by eye on the finished lessons, not measured.

### Contacts

- `Brush.touch` runs for every pixel under every bristle, so it decides the speed. It reads the strength of the mark from a table, keeps colours in local variables, and writes each pixel once. Run `check_bench` in `tests/check.py` after changing it.
- `data/tools.ts` holds the physical values of each tool. Tune these before changing the calculations in `brush.ts`.
- Dragging conserves paint. A bristle starts a stroke with a copy of the paint under it, and what it still drags at the end of the stroke is dropped. A new layer hides some of what it covers, so *laying* paint does not conserve the colour below.
- The bristles of a brush do not all touch at the same moment (`late`), or contacts would show as notches along the edge. The paint of a knife covers less at the rim of its mark (`KNIFE_RIM`), so its edge is smooth.
- Charcoal has no bristles: `#rub` works out one mark for the tip or the side. The film is ordinary wet paint of the colour and greatest thickness in `CHARCOAL` (`data/tools.ts`), so undo, drying and saving needed nothing new. A brush of it is always full, and washing or loading it does nothing. Its points in `Brush.u` and `Brush.v` are only for the drawings.
- A clean brush that drags a film no thicker than charcoal also spreads it over bare cloth (`rubs` in `touch`). All other paint is dragged only where there is paint already.
- A bristle's mark is placed between pixels, not on the nearest one, so slanted strokes have no steps.
- The sponge has raised parts instead of bristles, placed on three sizes of noise (`#placeSponge`). A higher part needs less pressure. A tap is one contact, turned and tilted at random (`#dabSponge`), unless the angle is set by hand.
- A tool with `deposit` 0 holds no paint (`isCloth`): the rag. What the rag lifts is gone, so it never fills up. Its points are placed on folds (`#placeCloth`), and a tap is one contact, as with the sponge. If nothing under it was wet, it marks nothing, so there is no undo step and varnish stays.
- With the part `handle`, a brush's bristles stay out of it: `scratch` pushes the paint under a disc to the sides and ahead, never behind, where it would fill the groove again. No paint is lost, except above the greatest thickness of a ridge. Its width comes from `HANDLE` in `data/tools.ts` and the width of the brush, and `Stroke` puts these contacts 1 px apart.
- The hairs of the soft blender bend aside at random at every contact (`sway` in `data/tools.ts`, up to 8 px each way), and carry paint only about 3 px. Together this spreads paint a little in all directions, where a stiff brush draws it out along the stroke. A tap with it is nine contacts in one place, without separate marks.
- `tip` in `data/tools.ts` sets the order in which bristles touch. On a slanted tip the reach of a bristle grows from the long corner to the short one, and on a pointed tip from the middle to the rim (`TIP_REACH`), so pressure sets the width of the mark. Any other tip is uneven at random.
- `clumps` places the bristles of the fan and the bristle flat in bunches. On the bristle flat they are few and lay much paint, so the bunches leave ridges.
- A tap without movement calls `Brush.dab`: every bristle that lands makes a short mark, used for trees and bushes. The marks differ in length and get thinner to their end. A tap is several contacts, and `ContactOptions.tap` tells `touch` how far it has come.

### Strokes

- Where a brush turns, `Stroke` splits a contact into several with a `share` of its paint each, because the outer bristles travel further than the centre.
- By hand, `Stroke.curveTo` paints a curve through the pointer's positions, half a step behind the pointer, and `finish` paints the rest. Demos use `to`, which paints straight lines.

### Luck

All randomness comes from `engine/random.ts`, and it is not random at all: the same strokes always give the same paint. The order of calls matters. One extra call, anywhere, changes every stroke after it, and the tests will write to you about it. Something that must not disturb the order uses `apart`, or its own numbers.

### The palette's picture

- `Palette` uses `ReliefSurface`, whose picture shows the same paint at an angle: height is thickness. `locate` converts a point of the picture to the paint that shows there, and `lean` says how something flat looks there, for the brush outline.
- The picture is drawn by `Board` (`engine/board.ts`, with its GLSL programs in `board-shaders.ts`) with WebGL 2. The CPU sends only the box of paint that changed: colour, and thickness averaged with its neighbours. The graphics processor makes a mesh of the heights and calculates light, shadow and gloss per pixel. It draws only when paint or size changed.
- The programs are balanced so that flat paint shows its own colour. Keep that when changing the light: white may be a little darker, because highlights need room.
- `Board.for` returns null without WebGL 2, or when it would run without a graphics processor. Then, or when the visitor turns 3D off, `ReliefSurface.render` draws a simpler picture on the CPU, with shadows to the right.
- `ReliefSurface.solid` chooses the view, and `wow-palette3d` keeps the choice. Both views draw the same paint arrays, so nothing is converted when it changes. Each view has its own canvas with the id `pal`, and `PalettePanel` puts one of them on the page. The class `solid` on `#palbox` means 3D. The 3D button is only there if `Board.for` returned a board.
- The size of the 3D picture follows the page (`Board.resize`), so its height in the units of `locate` changes. `picture` holds the size. The paint names are placed with `Board.place`.
- A browser can take the graphics processor away. `Board` then sets everything up again and calls `onRestore`.
- `studio/pile-shape.ts` makes the shape of new piles, as if put out with a knife. It uses its own numbers and not the engine's, so it does not change later strokes.

### Loading from the palette

- A tap takes one load (`DIP` in `studio/hand.ts`, 0.32) from the pile or mix under it, and the paint gets lower. The paint removed is 15% of what the brush gains, so that a pile lasts for several loads. A pile below 35% is filled up first. A tap where there is no paint makes a brush mark.
- `Palette.piles` says where each pile stands. It follows from the paints set out (`Palette.setOut`): two rows of 5 to 7, liquid white first in the second. A new choice clears those two rows and leaves the mixes in front of them. `restore()` undoes it, like a reset.
- With Corner selected, a tap takes an eighth of a load (`SMALL_DIP`), for the bossy paints.
- A stroke moves paint as it does on the canvas. Liquid white picked up on the palette thins the paint on the brush.
- Recording the mix makes a contact on the palette about three times slower than on the canvas (1.7 ms against 0.5 ms for the 2-inch brush, measured in headless Chrome on Linux).
- `reset()` keeps the old paint, about 35 MB, until the palette is used again. The button then reads "Restore palette".

### The pictures on this page

`images/mixing.png`, `images/wet-and-dry.jpg` and `images/brushes.jpg` in [BRUSHES.md](BRUSHES.md) were made with the engine in December 2026, not drawn by hand. Nothing remakes them automatically, so make new ones if the paint changes a lot.
