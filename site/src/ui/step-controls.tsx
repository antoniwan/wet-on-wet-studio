import type {Kit} from '../data/lessons/common.ts';
import {LESSON_START} from '../data/canvas.ts';
import {cssColour, mix} from '../engine/index.ts';
import type {DemoLesson, DemoStep} from '../lessons/demo.ts';
import {useStudio} from './context.ts';
import {recipe, toolAndHold} from './kit-words.ts';

/* The controls of a lesson step. The open lesson panel and the closed one both use them. */

export interface Place {
  lesson: DemoLesson;
  step: DemoStep;
  index: number;
}

export function KitButton({kit, index, onTake}: {kit: Kit; index: number; onTake: () => void}) {
  return (
    <button className="kit" data-k={index} title={`Load: ${kit.does}`} onClick={onTake}>
      <span className="sw" style={{background: kit.mix ? cssColour(mix(kit.mix)) : 'var(--no-paint)'}} />
      <span className="words">
        {kit.does}
        <small className="tool">{toolAndHold(kit)}</small>
        <small>{recipe(kit)}</small>
      </span>
    </button>
  );
}

/** Back and Next, and a mark for every step. */
export function StepNav({lesson, step, index, onGo}: Place & {onGo: (index: number) => void}) {
  return (
    <div className="nav">
      <button id="prev" disabled={index === 0} onClick={() => onGo(index - 1)}>
        Back
      </button>
      <div id="steps">
        <b>{step.title}</b>
        <div id="dots">
          {lesson.steps.map((s, i) => (
            <button
              key={s.id}
              data-s={i}
              className={i === index ? 'now' : i < index ? 'did' : ''}
              aria-label={`Step ${i + 1}: ${s.title}`}
              title={s.title}
              onClick={() => onGo(i)}
            />
          ))}
        </div>
      </div>
      <button id="next" disabled={index === lesson.steps.length - 1} onClick={() => onGo(index + 1)}>
        Next
      </button>
    </div>
  );
}

interface ActionProps {
  /** Tells the buttons apart, for the focus and for the tests. */
  name: string;
  children: string;
  onClick: () => void;
  main?: boolean;
  /** Only for a button that switches something on and off. */
  on?: boolean;
}
const Action = ({name, children, onClick, main, on}: ActionProps) => (
  <button data-do={name} className={main ? 'main' : undefined} aria-pressed={on} onClick={onClick}>
    {children}
  </button>
);

interface DemoButtonsProps {
  step: DemoStep;
  resultShown: boolean;
  onResult: (on: boolean) => void;
}

/** What the studio can do for a step, or, while a demo plays, how to control it. */
export function DemoButtons({step, resultShown, onResult}: DemoButtonsProps) {
  const {studio} = useStudio(),
    {course, player} = studio;
  if (player.playing) {
    return (
      <>
        <Action key="stop" name="stop" main onClick={() => player.stop()}>
          Stop
        </Action>
        <Action key="pause" name="pause" on={player.paused} onClick={() => player.togglePause()}>
          Pause
        </Action>
        <Action key="slow" name="slow" on={player.slow} onClick={() => player.toggleSlow()}>
          Slow
        </Action>
      </>
    );
  }
  return (
    <>
      {step.coat && (
        <Action key="coat" name="coat" main onClick={() => studio.newCanvas(LESSON_START)}>
          Apply liquid white
        </Action>
      )}
      {step.demo && (
        <Action key="show" name="show" main onClick={() => studio.showStep()}>
          Play demo
        </Action>
      )}
      {step.guide.length > 0 && (
        <Action key="guides" name="guides" on={course.guides} onClick={() => course.toggleGuides()}>
          Guides
        </Action>
      )}
      {step.demo && (
        <Action key="result" name="result" on={resultShown} onClick={() => onResult(!resultShown)}>
          Finished step
        </Action>
      )}
    </>
  );
}
