import {STARTS, type StartKey} from '../data/canvas.ts';
import {SHORTCUTS} from '../data/keys.ts';
import {PAINTS} from '../data/paints.ts';
import {lessonName} from '../lessons/index.ts';
import {keysOf} from '../typed.ts';
import {Dialog} from './components/dialog.tsx';
import type {Picture} from './save-picture.ts';

export function HelpDialog({onClose}: {onClose: () => void}) {
  return (
    <Dialog id="dhelp" title="Help" onClose={onClose} readFromTop>
      <p>
        <b>Load.</b> Tap a colour or its name on the palette. Each tap adds more paint. Tap a mix to load the mix.
      </p>
      <p>
        <b>Mix.</b> Drag the brush across the palette. The height of the paint is its amount: it gets lower as you take paint from it. A
        pile that runs low is filled up. With Corner selected, a tap takes a small amount, for strong paints. After Reset palette, Restore
        palette brings the old mixes back until you use the palette again.
      </p>
      <p>
        <b>Mix it yourself.</b> When this is on, a lesson step does not load the brush. You wash it and mix the colour. The target colour is
        shown next to the colour on the brush.
      </p>
      <p>
        <b>Values.</b> Shows the canvas and the palette in grey, so that you can compare light and dark.
      </p>
      <p>
        <b>Colour strength.</b> The line under each name shows how strongly that paint changes a mix. A small amount of {PAINTS.pblue.name}{' '}
        changes a large amount of white.
      </p>
      <p>
        <b>Brush.</b> The mounds show how much of each paint the brush holds. Drag the side view up or down to set the pressure. Drag around
        the contact view to set the angle. A pen sets its own pressure. Blue marks show what the lesson step asks for. Undo also gives the
        brush back the paint it had before the stroke, unless you have loaded or washed it since.
      </p>
      <p>
        <b>Single marks.</b> Tap the canvas without moving to make one brush mark, for example for trees and bushes.
      </p>
      <p>
        <b>Guides.</b> An arrow is a stroke. Dots are single marks. Small loops are small circles.
      </p>
      <p className="keys">
        <b>Keys.</b> <span id="keys">{SHORTCUTS.map(s => s.help).join(', ')}.</span> Painting and mixing need a mouse, touchpad, finger or
        pen.
      </p>
      <p>Your paintings are kept in this browser, on this device.</p>
      <p className="note">
        <a href="privacy.html">Privacy</a> · <a href="legal.html">Legal</a> · <a href="credits.html">Credits</a>
      </p>
      <button value="">Close</button>
    </Dialog>
  );
}

export function NewCanvasDialog({
  hasPaint,
  onChoose,
  onClose,
}: {
  hasPaint: boolean;
  onChoose: (kind: StartKey) => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      id="dnew"
      title="New canvas"
      onClose={answer => {
        onClose();
        if (answer) onChoose(answer as StartKey);
      }}
    >
      <p className="note" id="newnote">
        {hasPaint ? 'The current painting stays saved.' : 'Choose a surface.'}
      </p>
      <div id="starts">
        {keysOf(STARTS).map((kind, i) => (
          <button key={kind} value={kind} className={i ? undefined : 'main'}>
            {STARTS[kind].label}
            <small>{STARTS[kind].note}</small>
          </button>
        ))}
      </div>
      <button value="">Cancel</button>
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
    >
      <p id="unsavednote">{reason}</p>
      <button value="again" className="main">
        Try again
      </button>
      <button value="picture">Save picture</button>
      <button value="">Close</button>
    </Dialog>
  );
}

/** @param onClose gets 'new', 'keep' or '' */
export function LessonDialog({id, onClose}: {id: string; onClose: (answer: string) => void}) {
  return (
    <Dialog id="dlesson" title={lessonName(id)} onClose={onClose}>
      <p className="note">There is paint on this canvas.</p>
      <button value="new" className="main">
        New canvas<small>The current painting stays saved.</small>
      </button>
      <button value="keep">
        Keep this canvas<small>The painting then belongs to the new lesson.</small>
      </button>
      <button value="">Cancel</button>
    </Dialog>
  );
}

export function PictureDialog({picture, onClose}: {picture: Picture; onClose: () => void}) {
  return (
    <Dialog id="dshot" title="Save picture" onClose={onClose}>
      <img id="shot" src={picture.url} alt="The painting" />
      <a id="download" className="button main" href={picture.url} download={picture.filename}>
        Download
      </a>
      <p className="note">Or press and hold the picture to save it.</p>
      <button value="">Close</button>
    </Dialog>
  );
}
