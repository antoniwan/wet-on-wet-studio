import type {Kit} from '../data/lessons/common.ts';
import {LESSON_START} from '../data/canvas.ts';
import {cssColour, mix} from '../engine/index.ts';
import type {DemoLesson, DemoStep} from '../lessons/demo.ts';
import {Button, IconButton} from './components/button.tsx';
import {useStudio} from './context.ts';
import {recipe, toolAndHold} from './kit-words.ts';
import {useWatch} from './use-watch.ts';

/* The controls of a lesson step. The open lesson panel and the closed one both use them. */

export interface Place {
  lesson: DemoLesson;
  step: DemoStep;
  index: number;
}

export function KitButton({kit, index, onTake}: {kit: Kit; index: number; onTake: () => void}) {
  const {hand} = useStudio().studio;
  useWatch(hand);
  return (
    <button className="kit" data-k={index} aria-pressed={kit === hand.kit} aria-description={`Load: ${toolAndHold(kit)}`} onClick={onTake}>
      <span className="sw" style={{background: kit.mix ? cssColour(mix(kit.mix)) : 'var(--no-paint)'}} />
      <span className="words">
        {kit.does}
        <small>{recipe(kit)}</small>
      </span>
    </button>
  );
}

/** Buttons to the steps before and after, and a mark for every step. */
export function StepNav({lesson, step, index, onGo}: Place & {onGo: (index: number) => void}) {
  return (
    <div className="nav">
      <IconButton id="prev" icon="left" label="Previous step" disabled={index === 0} onClick={() => onGo(index - 1)} />
      <div id="steps">
        <b>{step.title}</b>
        <div id="dots">
          {lesson.steps.map((s, i) => (
            <button
              key={s.id}
              data-s={i}
              className={i === index ? 'now' : i < index ? 'did' : ''}
              aria-label={`Step ${i + 1}: ${s.title}`}
              onClick={() => onGo(i)}
            />
          ))}
        </div>
      </div>
      <IconButton id="next" icon="right" label="Next step" disabled={index === lesson.steps.length - 1} onClick={() => onGo(index + 1)} />
    </div>
  );
}

interface DemoButtonsProps {
  step: DemoStep;
  resultShown: boolean;
  onResult: (on: boolean) => void;
}

/** What the studio can do for a step, or, while a demo plays, how to control it. */
export function DemoButtons({step, resultShown, onResult}: DemoButtonsProps) {
  const {studio} = useStudio(),
    {course, player} = studio;
  // data-do tells the buttons apart, for the focus and for the tests
  if (player.playing) {
    return (
      <>
        <Button key="stop" data-do="stop" kind="primary" icon="stop" onClick={() => player.stop()}>
          Stop
        </Button>
        <Button key="pause" data-do="pause" kind="quiet" icon="pause" on={player.paused} onClick={() => player.togglePause()}>
          Pause
        </Button>
        <Button key="slow" data-do="slow" kind="quiet" on={player.slow} onClick={() => player.toggleSlow()}>
          Slow
        </Button>
      </>
    );
  }
  return (
    <>
      {step.coat && (
        <Button key="coat" data-do="coat" kind="primary" onClick={() => studio.newCanvas(LESSON_START)}>
          Apply liquid white
        </Button>
      )}
      {step.demo && (
        <Button key="show" data-do="show" kind="primary" icon="play" onClick={() => studio.showStep()}>
          Play demo
        </Button>
      )}
      {step.guide.length > 0 && (
        <IconButton
          key="guides"
          data-do="guides"
          icon="guides"
          label="Guides"
          aria-description="Show on the canvas where to paint"
          on={course.guides}
          onClick={() => course.toggleGuides()}
        />
      )}
      {step.demo && (
        <IconButton
          key="result"
          data-do="result"
          icon="finished"
          label="Finished step"
          aria-description="Show a picture of the canvas after this step"
          on={resultShown}
          onClick={() => onResult(!resultShown)}
        />
      )}
    </>
  );
}
