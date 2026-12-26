import {useCallback, useRef} from 'react';
import {resultPicture} from '../lessons/index.ts';
import {useStudio} from './context.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

/** The canvas, with the guides and the brush outline above it, the message, and the picture of the finished step. */
export function Easel({resultShown, onHideResult}: {resultShown: boolean; onHideResult: () => void}) {
  const {studio, stage, toast} = useStudio(),
    {course, painting} = studio,
    frame = useRef<HTMLDivElement>(null);
  useWatch(course);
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
      <div id="frame" ref={mount}>
        <img
          id="result"
          hidden={!shown}
          src={shown ? resultPicture(lesson, index) : undefined}
          alt={shown ? `Finished step: ${step.title}` : ''}
          onClick={onHideResult}
        />
      </div>
    </div>
  );
}
