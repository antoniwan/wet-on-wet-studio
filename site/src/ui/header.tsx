import {PICKER_FROM} from '../data/paintings.ts';
import {useStudio} from './context.ts';
import {useWatch} from './use-watch.ts';

interface HeaderProps {
  lessonShown: boolean;
  onLesson: () => void;
  onUnsaved: () => void;
  onPaintings: () => void;
  onNew: () => void;
  onSave: () => void;
}

export function Header({lessonShown, onLesson, onUnsaved, onPaintings, onNew, onSave}: HeaderProps) {
  const {studio} = useStudio(),
    {painting, player, course, keeper} = studio;
  useWatch(painting);
  useWatch(player);
  useWatch(course);
  useWatch(keeper);
  return (
    <header>
      <h1>
        <img src="images/logo.svg" alt="" width={28} height={28} />
        Sky First
      </h1>
      <button id="toLesson" aria-pressed={lessonShown} onClick={onLesson}>
        <span id="lessonname">{course.step ? `Step ${course.index + 1}` : 'Lesson'}</span>
      </button>
      <button id="unsaved" hidden={!keeper.unsaved} onClick={onUnsaved}>
        Not saved
      </button>
      <button id="undo" disabled={!painting.canUndo || player.playing} onClick={() => studio.undo()}>
        Undo
      </button>
      <button id="redo" disabled={!painting.canRedo || player.playing} onClick={() => studio.redo()}>
        Redo
      </button>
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
    </header>
  );
}
