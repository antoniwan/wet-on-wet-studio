import {CANVAS, STARTS, type StartKey} from '../data/canvas.ts';
import {SHORTCUTS} from '../data/keys.ts';
import {PAINTS} from '../data/paints.ts';
import {lessonName} from '../lessons/index.ts';
import {keysOf} from '../typed.ts';
import {Button, ButtonLink} from './components/button.tsx';
import {Choices} from './components/choices.tsx';
import {Dialog} from './components/dialog.tsx';
import {Notice} from './components/notice.tsx';
import type {Picture} from './save-picture.ts';

const LINKS = (
  <nav aria-label="About this site">
    <a href="privacy.html">Privacy</a>
    <a href="legal.html">Legal</a>
    <a href="credits.html">Credits</a>
  </nav>
);

export function HelpDialog({onClose}: {onClose: () => void}) {
  return (
    <Dialog id="dhelp" title="Help" onClose={onClose} actions={LINKS} wide>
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
      <p>Your paintings are kept in this browser, on this device.</p>
    </Dialog>
  );
}

interface NewCanvasProps {
  hasPaint: boolean;
  onChoose: (kind: StartKey) => void;
  onClose: () => void;
}
export function NewCanvasDialog({hasPaint, onChoose, onClose}: NewCanvasProps) {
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
      <Choices
        items={keysOf(STARTS).map(kind => {
          const {label, note, ground} = STARTS[kind];
          return {value: kind, label, note, surface: ground};
        })}
      />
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

/** @param onClose gets 'new', 'keep' or '' */
export function LessonDialog({id, onClose}: {id: string; onClose: (answer: string) => void}) {
  return (
    <Dialog id="dlesson" title={`Change to ${lessonName(id)}?`} onClose={onClose}>
      <p className="note">There is paint on this canvas.</p>
      <Choices
        items={[
          {value: 'new', label: 'New canvas', note: 'The current painting stays saved.'},
          {value: 'keep', label: 'Keep this canvas', note: 'The painting then belongs to the new lesson.'},
        ]}
      />
    </Dialog>
  );
}

export function PictureDialog({picture, onClose}: {picture: Picture; onClose: () => void}) {
  return (
    <Dialog
      id="dshot"
      title="Save picture"
      onClose={onClose}
      actions={
        <ButtonLink id="download" kind="primary" icon="download" href={picture.url} download={picture.filename}>
          Download
        </ButtonLink>
      }
    >
      <img id="shot" src={picture.url} alt="The painting" width={CANVAS.width} height={CANVAS.height} />
      <p className="note">
        PNG, {CANVAS.width} × {CANVAS.height} pixels.
        <span className="touch"> You can also press and hold the picture to save it.</span>
      </p>
    </Dialog>
  );
}
