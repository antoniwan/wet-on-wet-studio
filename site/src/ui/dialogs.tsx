import {useState} from 'react';
import {TOOL_PARTS} from '../data/hold.ts';
import {SHORTCUTS} from '../data/keys.ts';
import {CLEAR_MEDIUM, IMPASTO_MEDIUM, PAINTS} from '../data/paints.ts';
import {MOST_PAINTS} from '../data/palette.ts';
import type {DemoLesson} from '../lessons/demo.ts';
import {CHANGES, VERSION} from '../data/version.ts';
import {MOST_TOOLS, TOOLS} from '../data/tools.ts';
import {NO_VARNISH, VARNISHES, type VarnishId} from '../data/varnish.ts';
import {keysOf} from '../typed.ts';
import {lessonName} from '../lessons/index.ts';
import {Button, ButtonLink} from './components/button.tsx';
import {Choices} from './components/choices.tsx';
import {Dialog} from './components/dialog.tsx';
import {Field} from './components/field.tsx';
import {Notice} from './components/notice.tsx';
import type {Picture} from './save-picture.ts';

const LINKS = (
  <>
    <nav aria-label="About this site">
      <a href="guide.html" target="_blank">
        User guide
      </a>
      <a href="faq.html" target="_blank">
        Questions
      </a>
      <a href="privacy.html">Privacy</a>
      <a href="legal.html">Legal</a>
      <a href="credits.html">Credits</a>
    </nav>
    <Button value="feedback" icon="feedback">
      Send feedback
    </Button>
  </>
);

/** @param onClose gets 'feedback' or '' */
export function HelpDialog({onClose}: {onClose: (answer: string) => void}) {
  return (
    <Dialog id="dhelp" title="Help" onClose={onClose} actions={LINKS} size="wide">
      <dl>
        <div>
          <dt>Load</dt>
          <dd>Tap a colour or its name on the palette. Each tap adds more paint. Tap a mix to load the mix.</dd>
        </div>
        <div>
          <dt>Mix</dt>
          <dd>
            Drag the brush across the palette. The height of the paint is its amount: it gets lower as you take paint from it. A pile that
            runs low is filled up. With Corner selected, a tap takes a small amount, for strong paints. After Reset palette, Restore palette
            brings the old mixes back until you use the palette again.
          </dd>
        </div>
        <div>
          <dt>Tools</dt>
          <dd>
            Choose tools, the plus after the last tool, has ready-made sets and a list of all tools in several sizes. Up to {MOST_TOOLS}{' '}
            tools can be set out. Save set keeps your choice under a name. In a lesson, the tools of that lesson are always there too.
          </dd>
        </div>
        <div>
          <dt>Paints</dt>
          <dd>
            The Paints button below the palette has ready-made palettes and a list of all paints. Choose up to {MOST_PAINTS} paints to set
            out. Save palette keeps your choice under a name. With fewer paints, the piles stand further apart. Lesson steps load their
            mixes also when a paint is not set out.
          </dd>
        </div>
        <div>
          <dt>Mix it yourself</dt>
          <dd>
            When this is on, a lesson step does not load the brush. You wash it and mix the colour. The target colour is shown next to the
            colour on the brush.
          </dd>
        </div>
        <div>
          <dt>Values</dt>
          <dd>Shows the canvas and the palette in grey, so that you can compare light and dark.</dd>
        </div>
        <div>
          <dt>Colour strength</dt>
          <dd>
            The line under each name shows how strongly that paint changes a mix. A small amount of {PAINTS.pblue.name} changes a large
            amount of white.
          </dd>
        </div>
        <div>
          <dt>Brush</dt>
          <dd>
            The mounds show how much of each paint the brush holds. Drag the side view up or down to set the pressure. Drag around the
            contact view to set the angle. A pen sets its own pressure. Blue marks show what the lesson step asks for. Undo also gives the
            brush back the paint it had before the stroke, unless you have loaded or washed it since.
          </dd>
        </div>
        <div>
          <dt>Single marks</dt>
          <dd>Tap the canvas without moving to make one brush mark, for example for trees and bushes.</dd>
        </div>
        <div>
          <dt>Sponge</dt>
          <dd>
            Tap to print its texture, for example for leaves, foam and clouds. It turns at every tap. A light pressure prints fewer parts.
            When it is clean, it lifts wet paint.
          </dd>
        </div>
        <div>
          <dt>{TOOLS.rag.name}</dt>
          <dd>
            Wipes wet paint off, down to the canvas or the dry paint. Use it to correct a mistake, or to make light areas in a dark layer.
            Light pressure leaves some paint. Select Corner for small areas. A tap lifts one uneven patch. It always has a clean side, so
            you do not wash it.
          </dd>
        </div>
        <div>
          <dt>Scratching</dt>
          <dd>
            Select {TOOL_PARTS.handle} to turn the brush in your hand around and scratch lines into wet paint with the end of its handle,
            for example for grass, twigs and hair. The canvas or the dry paint shows in the line, and the paint lies beside it. A larger
            brush and more pressure make a wider line. The brush keeps its paint: select {TOOL_PARTS.full} to paint again.
          </dd>
        </div>
        <div>
          <dt>{TOOLS.blend.name}</dt>
          <dd>
            Use it clean, with short strokes and light pressure, to soften the edges of wet paint. It moves paint a short way in every
            direction. Wash it when it has taken up paint. It does not change dry paint.
          </dd>
        </div>
        <div>
          <dt>{TOOLS.bflat.name}</dt>
          <dd>
            Its bristles are stiff and stand in bunches, so the marks of the bristles stay visible in the paint. Use firm paint and few
            strokes.
          </dd>
        </div>
        <div>
          <dt>{TOOLS.angled.name}</dt>
          <dd>
            The bristles are longer at one corner. A light touch paints a narrow line with that corner, and more pressure makes the mark
            wider. Change the pressure during a stroke with the up and down arrows or a pen, for example for petals and leaves.
          </dd>
        </div>
        <div>
          <dt>{TOOLS.rigger.name}</dt>
          <dd>
            Long hairs that hold much paint, for long lines such as branches and grass. More pressure makes the line wider. Thin the paint
            with liquid white or clear medium first.
          </dd>
        </div>
        <div>
          <dt>Drawing</dt>
          <dd>
            {TOOLS.charcoal.name} needs no paint. Use it on a dry canvas: the tip draws lines, and the side covers a wide area. More
            pressure makes it darker. A clean brush smudges it. Fresh charcoal mixes with the paint that you put on it, so press Dry the
            paint first to fix the drawing. You can also draw with paint: mix a dark colour with {CLEAR_MEDIUM.name.toLowerCase()} to thin
            it, and use the {TOOLS.liner.name} or the {TOOLS.fil.name}.
          </dd>
        </div>
        <div>
          <dt>Toned canvas</dt>
          <dd>
            In New canvas, free painting can begin on brown or grey instead of white. On this medium value you can judge light and dark
            colours from the first stroke. The canvas is dry. To blend paint on it, brush on {CLEAR_MEDIUM.name.toLowerCase()} first.
          </dd>
        </div>
        <div>
          <dt>Drying</dt>
          <dd>
            Dry the paint (the button beside Redo) dries all paint on the canvas. New paint then goes on top and does not mix with it, and
            brushes and knives do not move it. Undo makes it wet again.
          </dd>
        </div>
        <div>
          <dt>Glazing</dt>
          <dd>
            {CLEAR_MEDIUM.name} makes paint transparent. Dry the painting, mix about four parts of the medium with one part of paint, and
            brush it on: the dry paint shows through, coloured by the glaze. More medium gives a weaker colour. Dry each glaze before the
            next one. On wet paint, a glaze mixes with the paint.
          </dd>
        </div>
        <div>
          <dt>Impasto</dt>
          <dd>
            {IMPASTO_MEDIUM.name} thickens paint, so that strokes stand up and show the marks of the brush or knife. Mix up to equal parts
            of the medium and paint: the colour stays the same. More medium than paint makes it transparent. Thick strokes show best with
            gloss varnish.
          </dd>
        </div>
        <div>
          <dt>Varnish</dt>
          <dd>
            Save picture (the arrow above the canvas) also has varnish for a finished painting: matte, satin or gloss. It changes how much
            the painting shines and how deep its dark colours look. Wet paint is dried first. New paint removes the varnish, and Undo brings
            it back.
          </dd>
        </div>
        <div>
          <dt>Zoom</dt>
          <dd>
            On a touch screen, spread two fingers on the canvas to enlarge it, and move them to see another part. On a touchpad, pinch to
            enlarge and scroll to move. With a mouse, hold Ctrl and turn the wheel. The button with the percentage shows the whole canvas
            again.
          </dd>
        </div>
        <div>
          <dt>Pen</dt>
          <dd>The eraser end of a pen works as a clean brush. Fingers are ignored while you use the pen, and for two seconds after.</dd>
        </div>
        <div>
          <dt>Lesson colours</dt>
          <dd>
            Point at a colour in a lesson step, or tap it, to see where it goes on the canvas. Stripes are for a clean brush. The outline
            shows how the tool moves. Nothing is painted.
          </dd>
        </div>
        <div>
          <dt>Guides</dt>
          <dd>An arrow is a stroke. Dots are single marks. Small loops are small circles.</dd>
        </div>
        <div className="keys">
          <dt>Keys</dt>
          <dd>
            <span id="keys">{SHORTCUTS.map(s => s.help).join(', ')}.</span> Painting and mixing need a mouse, touchpad, finger or pen.
          </dd>
        </div>
      </dl>
      <p>Your paintings, the palette, the brushes and the last steps of Undo are kept in this browser, on this device.</p>
      <p className="note" id="version">
        Version {VERSION}.{' '}
        <a href={CHANGES} target="_blank" rel="noreferrer">
          List of changes
        </a>
      </p>
    </Dialog>
  );
}

interface NotSavedProps {
  reason: string;
  onRetry: () => void;
  onPicture: () => void;
  onClose: () => void;
}
export function NotSavedDialog({reason, onRetry, onPicture, onClose}: NotSavedProps) {
  return (
    <Dialog
      id="dunsaved"
      title="Not saved"
      onClose={answer => {
        onClose();
        if (answer === 'again') onRetry();
        if (answer === 'picture') onPicture();
      }}
      actions={
        <>
          <Button value="picture">Save picture</Button>
          <Button value="again" kind="primary">
            Try again
          </Button>
        </>
      }
    >
      <Notice>{reason}</Notice>
      <p>To keep the painting, save a picture before you close this page.</p>
    </Dialog>
  );
}

/** @param canKeep false if the canvas has another size than the lessons
    @param onClose gets 'new', 'keep' or '' */
export function LessonDialog({id, canKeep, onClose}: {id: string; canKeep: boolean; onClose: (answer: string) => void}) {
  return (
    <Dialog id="dlesson" title={`Change to ${lessonName(id)}?`} onClose={onClose}>
      <p className="note">
        There is paint on this canvas.{!canKeep && ' It has another size than the lesson, so the lesson needs a new one.'}
      </p>
      <Choices
        items={[
          {value: 'new', label: 'New canvas', note: 'The current painting stays saved.'},
          ...(canKeep ? [{value: 'keep', label: 'Keep this canvas', note: 'The painting then belongs to the new lesson.'}] : []),
        ]}
      />
    </Dialog>
  );
}

/** Asks from which step to paint, because the first one covers the painting.
    @param index the step that is open   @param missing the first step that is probably missing */
export function CatchUpDialog({lesson, index, missing, onPaint, onClose}: CatchUpProps) {
  const [from, setFrom] = useState(missing),
    name = (i: number) => `Step ${i + 1}: ${lesson.steps[i].title}`;
  return (
    <Dialog
      id="dcatchup"
      title="Paint previous steps"
      onClose={answer => {
        onClose();
        if (answer === 'paint') onPaint(from);
      }}
      actions={
        <Button value="paint" kind="primary">
          Paint
        </Button>
      }
    >
      <Field label="Start from">
        <select name="from" value={from} onChange={e => setFrom(Number(e.target.value))}>
          {lesson.steps.slice(0, index).map((step, i) => (
            <option key={step.id} value={i}>
              {name(i)}
            </option>
          ))}
        </select>
      </Field>
      <p className="note">
        {from === 0
          ? 'A new coat of liquid white covers your painting, then the steps are painted. Undo brings your painting back.'
          : `Your painting stays. ${from === index - 1 ? 'This step is' : `Steps ${from + 1} to ${index} are`} painted on top of it and can cover what you painted there. Undo removes the new paint.`}
      </p>
    </Dialog>
  );
}
interface CatchUpProps {
  lesson: DemoLesson;
  index: number;
  missing: number;
  onPaint: (from: number) => void;
  onClose: () => void;
}

interface PictureProps {
  picture: Picture;
  varnish: VarnishId | null;
  onVarnish: (varnish: VarnishId | null) => void;
  onClose: () => void;
}
/** The finished painting: with or without varnish, and as a file. */
export function PictureDialog({picture, varnish, onVarnish, onClose}: PictureProps) {
  return (
    <Dialog
      id="dshot"
      title="Save picture"
      size="wide"
      onClose={onClose}
      actions={
        <ButtonLink id="download" kind="primary" icon="download" href={picture.url} download={picture.filename}>
          Download
        </ButtonLink>
      }
    >
      <img id="shot" src={picture.url} alt="The painting" width={picture.width} height={picture.height} />
      <div className="finish">
        <span id="varnish-label">Varnish</span>
        <div id="varnish" className="segments" role="group" aria-labelledby="varnish-label">
          {([null, ...keysOf(VARNISHES)] as const).map(id => (
            <button
              key={id}
              type="button"
              data-v={id ?? 'none'}
              aria-pressed={id === varnish}
              onClick={() => id !== varnish && onVarnish(id)}
            >
              {(id ? VARNISHES[id] : NO_VARNISH).name}
            </button>
          ))}
        </div>
      </div>
      <p className="note" id="varnish-note" aria-live="polite">
        {(varnish ? VARNISHES[varnish] : NO_VARNISH).note} Varnish dries the painting. New paint removes the varnish.
      </p>
      <p className="note">
        PNG, {picture.width} × {picture.height} pixels.
        <span className="touch"> You can also press and hold the picture to save it.</span>
      </p>
    </Dialog>
  );
}
