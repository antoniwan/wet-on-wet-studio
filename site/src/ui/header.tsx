import {useRef} from 'react';
import {PICKER_FROM} from '../data/paintings.ts';
import {useStudio} from './context.ts';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';

interface HeaderProps {
  zen: boolean;
  onZen: () => void;
  lessonShown: boolean;
  onLesson: () => void;
  onUnsaved: () => void;
  onPaintings: () => void;
  onNew: () => void;
  onSave: () => void;
}

/** The row above the canvas. In zen mode only what is needed while painting is left of it. */
export function Header({zen, onZen, lessonShown, onLesson, onUnsaved, onPaintings, onNew, onSave}: HeaderProps) {
  const {studio} = useStudio(),
    {painting, player, course, keeper} = studio;
  useWatch(painting);
  useWatch(player);
  useWatch(course);
  useWatch(keeper);
  const element = useRef<HTMLElement>(null),
    focus = useRefocus(element, ['id'], () => [zen ? '#leave' : '#zen']);
  const unsaved = (
      <button id="unsaved" hidden={!keeper.unsaved} onClick={onUnsaved}>
        Not saved
      </button>
    ),
    history = (
      <>
        <button id="undo" disabled={!painting.canUndo || player.playing} onClick={() => studio.undo()}>
          Undo
        </button>
        <button id="redo" disabled={!painting.canRedo || player.playing} onClick={() => studio.redo()}>
          Redo
        </button>
      </>
    );
  if (zen) {
    return (
      <header ref={element} className="zen" {...focus}>
        <button id="leave" title="Leave zen mode (Esc)" onClick={onZen}>
          Leave zen mode
        </button>
        {unsaved}
        {player.playing ? (
          <button id="stop" title="Stop the demo (Esc)" onClick={() => player.stop()}>
            Stop demo
          </button>
        ) : (
          history
        )}
      </header>
    );
  }
  return (
    <header ref={element} {...focus}>
      <h1>
        <img src="images/logo.svg" alt="" width={28} height={28} />
        Sky First
      </h1>
      <button id="toLesson" aria-pressed={lessonShown} onClick={onLesson}>
        <span id="lessonname">{course.step ? `Step ${course.index + 1}` : 'Lesson'}</span>
      </button>
      {unsaved}
      {history}
      {/* with a single painting there is nothing to pick from */}
      <button id="open" hidden={keeper.library.all.length < PICKER_FROM} onClick={onPaintings}>
        Paintings
      </button>
      <button id="new" onClick={onNew}>
        New<span className="w"> canvas</span>
      </button>
      <button id="save" onClick={onSave}>
        Save<span className="w"> picture</span>
      </button>
      <button id="zen" title="Show only the canvas, the brush and the palette (Z)" onClick={onZen}>
        Zen<span className="w"> mode</span>
      </button>
    </header>
  );
}
