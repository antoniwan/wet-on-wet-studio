import {useCallback, useRef, type CSSProperties} from 'react';
import {resultPicture} from '../lessons/index.ts';
import {Button} from './components/button.tsx';
import {useStudio} from './context.ts';
import {LoadReminder} from './load-reminder.tsx';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

/** The canvas, with the guides and the brush outline above it, the reminder to reload, the message, and the picture
    of the finished step. */
export function Easel({resultShown, onHideResult}: {resultShown: boolean; onHideResult: () => void}) {
  const {studio, stage, toast} = useStudio(),
    {course, painting} = studio,
    {zoom} = stage,
    frame = useRef<HTMLDivElement>(null);
  useWatch(course);
  useWatch(zoom);
  useResize(frame, stage.refresh);

  const mount = useCallback(
    (box: HTMLDivElement | null) => {
      frame.current = box;
      box?.prepend(painting.surface.element, stage.overCanvas.element);
      box?.append(toast.element);
    },
    [painting, stage, toast],
  );
  const {lesson, step, index} = course,
    shown = resultShown && lesson && step;
  return (
    <div id="stage">
      <div id="frame" ref={mount} style={zoom.style as CSSProperties}>
        <img
          id="result"
          hidden={!shown}
          src={shown ? resultPicture(lesson, index) : undefined}
          alt={shown ? `Finished step: ${step.title}` : ''}
          onClick={onHideResult}
        />
        <LoadReminder />
        {zoom.isOn && (
          <Button id="fit" icon="fit" title="Show the whole canvas" aria-label="Show the whole canvas" onClick={() => zoom.reset()}>
            {`${Math.round(zoom.scale * 100)}%`}
          </Button>
        )}
      </div>
    </div>
  );
}
