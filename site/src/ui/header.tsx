import {useRef} from 'react';
import {PICKER_FROM} from '../data/paintings.ts';
import {Button, IconButton} from './components/button.tsx';
import {Name} from './components/name.tsx';
import {useStudio} from './context.ts';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';

interface HeaderProps {
  zen: boolean;
  onZen: () => void;
  onUnsaved: () => void;
  onPaintings: () => void;
  onNew: () => void;
  onSave: () => void;
  onHelp: () => void;
  onFeedback: () => void;
}

/** The row above the canvas. In zen mode only what is needed while painting is left of
    it. The button for zen mode stays in the same place, so that the same click turns it on and off. */
export function Header({zen, onZen, onUnsaved, onPaintings, onNew, onSave, onHelp, onFeedback}: HeaderProps) {
  const {studio} = useStudio(),
    {painting, player, keeper} = studio;
  useWatch(painting);
  useWatch(player);
  useWatch(keeper);
  const element = useRef<HTMLElement>(null),
    focus = useRefocus(element, ['id'], () => ['#zen']);
  const unsaved = (
      <Button id="unsaved" kind="quiet" icon="warning" hidden={!keeper.unsaved} onClick={onUnsaved}>
        Not saved
      </Button>
    ),
    history = (
      <>
        <IconButton id="undo" icon="undo" label="Undo" disabled={!painting.canUndo || player.playing} onClick={() => studio.undo()} />
        <IconButton id="redo" icon="redo" label="Redo" disabled={!painting.canRedo || player.playing} onClick={() => studio.redo()} />
      </>
    ),
    zenButton = (
      <IconButton
        id="zen"
        icon={zen ? 'zenOff' : 'zen'}
        label="Zen mode"
        aria-pressed={zen}
        title={zen ? 'Leave zen mode (Z or Esc)' : 'Zen mode: show only the canvas, the brush and the palette (Z)'}
        onClick={onZen}
      />
    );
  if (zen) {
    return (
      <header ref={element} className="zen" {...focus}>
        {unsaved}
        {player.playing ? (
          <Button id="stop" kind="quiet" icon="stop" title="Stop the demo (Esc)" onClick={() => player.stop()}>
            Stop demo
          </Button>
        ) : (
          history
        )}
        {zenButton}
      </header>
    );
  }
  return (
    <header ref={element} {...focus}>
      <h1>
        <Name />
      </h1>
      {unsaved}
      {history}
      <IconButton id="new" icon="new" label="New canvas" onClick={onNew} />
      {/* with a single painting there is nothing to pick from */}
      <IconButton id="open" icon="paintings" label="Paintings" hidden={keeper.library.all.length < PICKER_FROM} onClick={onPaintings} />
      <IconButton id="save" icon="download" label="Save picture" onClick={onSave} />
      {/* only on wide screens: elsewhere it is in Help */}
      <IconButton id="feedback" icon="feedback" label="Send feedback" onClick={onFeedback} />
      <IconButton id="help" icon="help" label="Help" onClick={onHelp} />
      {zenButton}
    </header>
  );
}
