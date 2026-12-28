# Handoff: Sky First Oil Painting (updated 2026-12-27)

You have just been handed a wet canvas. Hold it by the edges. This page says where things stand, what is wobbly and what nobody has tried yet.

## Goal

Learn and practise wet-on-wet landscape painting without physical paint at hand. The skills should transfer to real paint. Making nice pictures is a welcome side effect.

It is meant for a MacBook touchpad, a mouse on Windows 11, and a finger on an iPhone. Those are the owner's devices.

## Where things stand

**It works, it is public, and it has a version number.** What a visitor finds today:

- **Paint:** 29 tools in six groups, of which up to 18 are set out,, seventy paints and liquid white, on a canvas of 2400 x 1800 pixels, in five sizes. Every brush can be turned around to scratch with its handle. A painting can start with a charcoal drawing, on white, black, brown or grey. Paint can be wiped off with a rag, or dried and painted over, also with transparent glazes. Impasto medium makes strokes stand up. Undo and redo.
- **Palette:** in 3D or flat, with up to 13 paints at a time: a ready-made palette, one that the visitor saved, or any choice from the library. It says what each mix is made of.
- **Lessons:** Mountain lake (10 steps), Evening glow (6), Winter cabin (10), Forest waterfall (11) and Ocean wave (10), with demos, guides, a preview of where each colour goes, finished-step pictures, remedies and a print page. Free painting besides.
- **Paintings:** as many as the browser will hold, with names, folders, sorting and picture download. The palette, the brushes and the last undo steps survive a reload.
- **Room to work:** panels that close, zen mode, zoom, and layouts for phone, touchpad and mouse.
- **A reminder to reload** on the canvas when the brush is almost empty: beside the brush for a mouse, a button after a finger or pen. When it appears was tuned on scripted strokes, so the owner's hand has the last word.
- **Pens:** pressure, palm rejection, and an eraser end that is a clean brush. Read "Not verified" before promising this to anyone.
- **Paperwork:** privacy, legal and credits pages (**not reviewed by a lawyer**), an MIT license, Send feedback through GitHub, versions and a changelog.
- **Documentation for visitors:** a user guide with pictures and twelve videos, and a page of questions and problems. `tests/guide.py` films them again after a change.
- **Search:** titles, descriptions, link previews, structured data, sitemap and `robots.txt`. The site has not been registered with Google Search Console or Bing Webmaster Tools.

How it got here, and why it is the way it is: [docs/DECISIONS.md](docs/DECISIONS.md).

## On the drying rack

- **Out of the rack:** drying a layer and the natural sponge, in version 2.0.0. The owner wants a full oil painting studio, not only wet-on-wet (2026-12-27). Dry paint and its undo steps are saved. A version before 2.0.0 cannot open a painting with dry paint, so do not roll back past it.
- **Also out of the rack:** clear medium for glazes, in version 3.0.0. A version before 3.0.0 cannot open a painting with wet medium on it, so do not roll back past it.
- **Newest out of the rack:** the soft blender, in version 3.1.0. Its softness was tuned by eye on scripted strokes, so the owner's hand has the last word.
- **And varnish**, matte, satin or gloss, in version 3.2.0, inside Save picture. Its strength was tuned by eye too. That was the last part of the owner's plan of 2026-12-27.
- **Drawing first:** brown and grey canvases, and charcoal that smudges until it is dried, in version 3.4.0. The strength of the charcoal, how easily it smudges and the two tones were chosen by eye on scripted strokes. Nothing new is stored, so older versions open these paintings.
- **With some body:** impasto medium, for thick strokes, in version 3.5.0. Its strength was tuned by eye on scripted strokes. It takes no memory on the canvas and does not change how paintings are saved.
- **Fresh from the tube:** Ultramarine Blue, Burnt Sienna, Burnt Umber, Quinacridone Magenta and Cerulean Blue, and a choice of which paints are set out, in version 3.6.0.
- **Next in the jar:** a bristle flat, an angled brush and a rigger, and one number key per group of tools instead of one per tool, in version 3.7.0. Their marks were tuned by eye on scripted strokes.
- **Paint can come off again:** a cotton rag, and scratching with the handle of any brush, in version 3.9.0. How much the rag leaves behind and how wide the scratches are was tuned by eye on scripted strokes. Nothing new is stored, so going back a version is safe.
- **The whole shop:** 52 more paints, 14 ready-made palettes and palettes saved by name, in version 3.12.0. The pigment codes were compared with two makers' charts. The colours were tuned by numbers and by eye, not measured from tubes.
- **Newest of all, the other half of the shop:** 14 more sizes of brushes, knives and sponges, 7 ready-made sets of tools, and a set of one's own, in version 3.14.0. The new sizes are the old tools with other measures, looked at on scripted strokes. No hand has held them yet. Going back a version is safe: a tool that it does not know is skipped.
- **Planned, rules not decided:** two modes with the same paint behaviour and different consequences, for example no undo.
- **Not started:** everything under "Known weak spots".

## Not verified

Things we believe but have not seen with our own eyes.

- The lessons Winter cabin, Forest waterfall and Ocean wave, painted by a person. Only their demos have been run.
- Safari, Firefox, and any real device. Touch and phone sizes were simulated in Chrome.
- Memory with dry paint: 52 MB more for the standard canvas, and about 35 MB more once there is clear medium on it. Both are calculated and not measured on a device.
- Speed and memory on the owner's devices, also of the palette in 3D. The canvas needs about four times the memory it did before the resolution was doubled. An iPhone could run out.
- How many paintings each browser can hold. A painting takes about 22 MB (35 MB while it is open), plus its picture. Dry paint adds up to 35 MB while it is open; how much it adds when packed was not measured. Safari can delete site data after seven days of Safari use without a visit.
- Pens: pressure, palm rejection and the eraser were tested with simulated events only. None of the owner's devices uses a pen.
- The hover labels in Safari and Firefox. They use the Popover API and CSS anchor positioning, which only Chrome was tested with.
- Zoom with a touchpad in Safari. It uses Safari's own gesture events, which Chrome does not send.
- Ten paint names (Prussian Blue, Dark Sienna, Indian Yellow, Yellow Ochre, Phthalo Green, Ultramarine Blue, Burnt Sienna, Burnt Umber, Quinacridone Magenta, Cerulean Blue) and all colour values come from general knowledge. Eight names were confirmed against a retail set.

## Known weak spots

They are known, they are listed, and they are **not** an invitation. Ask the owner before repairing any of them.

- Demos take about 1.5 to 2 times as long to calculate as before the resolution was doubled. The longest step takes 21 to 30 s on a 2.1 GHz server, against 14.
- An enlarged canvas shows the same 2400 x 1800 pixels, so it gets soft above about 200%, depending on the screen.
- A second finger that lands more than 300 ms after the first does not zoom, because the first is painting by then.

## Hosting

Every push to `main` goes live. There is no curtain and no rehearsal, so run `tests/check.py` first.

- Vercel hosts the site at https://sfop.stronghandssoftheart.com (project `wet-on-wet-studio`, root directory `site`). `site/vercel.json` tells it to install, build and publish `site/dist`. A push to `main` publishes the site if the build succeeds. The build does not run `tests/check.py`. If the build fails, the site stays as it was.
- The same push starts `.github/workflows/release.yml` on GitHub, which makes the release if `package.json` has a new version. It does not wait for Vercel, so a release can exist although the build failed.
- The first address, https://wet-on-wet-studio.vercel.app, also serves the site, without a redirect. Paintings made there are only there. Do not redirect it before the owner decides how people get those paintings.
- The second address, https://wet-on-wet-studio.stronghandssoftheart.com, was official for a short time on 2026-12-26. Vercel redirects it to the official address (308), so paintings made there cannot be opened while the redirect is on.
- `site/privacy.html` names Vercel as the host and Stats as the visit counter, and lists what the counter receives. Update it before changing the host, the counter (`vite.config.ts`) or its settings, or turning on Vercel Analytics or Speed Insights.
- Any static host works: publish the content of `site/dist` at the root of an address. Paintings belong to one address in one browser: they do not move between devices, or from the earlier copy on claude.ai.
- The claude.ai copy is out of date and stays that way unless the owner asks.
