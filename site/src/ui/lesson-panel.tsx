import {useRef, useState, type ReactNode} from 'react';
import {LESSON_START} from '../data/canvas.ts';
import type {Kit} from '../data/lessons/common.ts';
import {FREE} from '../data/lessons/index.ts';
import {cssColour, mix} from '../engine/index.ts';
import type {DemoLesson, DemoStep} from '../lessons/demo.ts';
import {LESSONS} from '../lessons/index.ts';
import {useStudio} from './context.ts';
import {LessonDialog} from './dialogs.tsx';
import {FixList} from './fix-list.tsx';
import {recipe, toolAndHold} from './kit-words.ts';
import {StepActions} from './step-actions.tsx';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';

interface Place {
  lesson: DemoLesson;
  step: DemoStep;
  index: number;
}

function KitButton({kit, index, onTake}: {kit: Kit; index: number; onTake: () => void}) {
  return (
    <button className="kit" data-k={index} onClick={onTake}>
      <span className="sw" style={{background: kit.mix ? cssColour(mix(kit.mix)) : 'var(--no-paint)'}} />
      <span>
        {kit.does}
        <small className="tool">{toolAndHold(kit)}</small>
        <small>{recipe(kit)}</small>
      </span>
    </button>
  );
}

/** The texts of a step. One shows at a time, and all their names are always visible. */
function StepTexts({lesson, step, index, onCatchUp}: Place & {onCatchUp: () => void}) {
  const [part, setPart] = useState(0);
  const texts: [name: string, text: ReactNode][] = [
    [
      'Instructions',
      <>
        <StepActions step={step} />
        {index > 1 && (
          <p className="more">
            <button data-do="catchup" onClick={onCatchUp}>
              Paint previous steps
            </button>
          </p>
        )}
      </>,
    ],
    [
      'With real paint',
      <>
        <p>{step.real}</p>
        <p className="more">
          <a href={`print.html?lesson=${lesson.id}`} target="_blank">
            Print this lesson
          </a>
        </p>
      </>,
    ],
    ['Problems', <FixList step={step} />],
    ['Reason', <p>{step.why}</p>],
  ];
  const [name, text] = texts[part];
  return (
    <div className="how">
      <div className="texts" role="group" aria-label="Text to show">
        {texts.map(([label], i) => (
          <button key={label} data-part={i} aria-pressed={i === part} onClick={() => setPart(i)}>
            {label}
          </button>
        ))}
      </div>
      <div key={name} className="scrolls" tabIndex={0} role="region" aria-label={name}>
        {text}
      </div>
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

interface PanelProps {
  resultShown: boolean;
  onResult: (on: boolean) => void;
  onPalette: () => void;
  onHelp: () => void;
}

function StepView({
  lesson,
  step,
  index,
  resultShown,
  onResult,
  onPalette,
  onGo,
}: Place & Omit<PanelProps, 'onHelp'> & {onGo: (index: number) => void}) {
  const {studio} = useStudio(),
    {course, player} = studio,
    place = `${lesson.id} ${index}`; // a new place begins with the first text, scrolled to the top
  return (
    <>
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
      <p className="brief">{step.brief}</p>
      <StepTexts key={`texts ${place}`} lesson={lesson} step={step} index={index} onCatchUp={() => studio.paintPrevious()} />
      {step.kits.length > 0 && (
        <div key={`kits ${place}`} className="kits scrolls">
          {step.kits.map((kit, i) => (
            <KitButton key={i} kit={kit} index={i} onTake={() => studio.takeKit(i)} />
          ))}
        </div>
      )}
      <div className="row actions">
        {player.playing ? (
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
        ) : (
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
        )}
        <button className="toPalette" onClick={onPalette}>
          Palette
        </button>
      </div>
    </>
  );
}

const FreeText = () => (
  <div className="how">
    <p>{FREE.text}</p>
    <p className="more">
      <b>Order of work.</b> {FREE.order}
    </p>
  </div>
);

/** The lesson: which painting, which step, what to load, and the demo buttons. */
export function LessonPanel({resultShown, onResult, onPalette, onHelp}: PanelProps) {
  const {studio} = useStudio(),
    {course, player, painting} = studio,
    [choosing, setChoosing] = useState(course.isNew),
    [wanted, setWanted] = useState<string | null>(null), // lesson that the dialog asks about
    panel = useRef<HTMLElement>(null);
  useWatch(course);
  useWatch(player);
  // starting and stopping a demo replaces the button that did it
  const focus = useRefocus(panel, ['id', 'data-do'], was => [
    was.dataset.do ? (player.playing ? '[data-do="stop"]' : '[data-do="show"]') : '',
    '#chg',
  ]);

  /** Another lesson on a canvas with paint would change which lesson the painting belongs to, so that is asked. */
  function choose(id: string) {
    if (id !== course.id) player.stop();
    if (id !== course.id && painting.touched) {
      setWanted(id);
      return;
    }
    setChoosing(false);
    studio.chooseLesson(id);
  }
  function answer(how: string) {
    setWanted(null);
    if (!how || !wanted) return;
    setChoosing(false);
    if (how === 'new') studio.startLesson(wanted);
    else studio.chooseLesson(wanted);
  }
  function go(index: number) {
    studio.goTo(index);
    if (panel.current) panel.current.scrollTop = 0;
  }

  const {lesson, step, index} = course;
  const card = (id: string, name: string, picture: ReactNode) => (
    <button key={id} data-l={id} aria-pressed={id === course.id} onClick={() => choose(id)}>
      {picture}
      {name}
    </button>
  );
  return (
    <>
      <section id="pLesson" ref={panel} aria-label="Lesson" className={choosing ? 'choosing' : ''} {...focus}>
        <div className="row" id="lessonbar">
          <button id="chg" aria-controls="pick" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>
            {course.name + (choosing ? ' ▴' : ' ▾')}
          </button>
          <span id="where">
            {lesson && step && (
              <>
                <small>{`${index + 1} of ${lesson.steps.length}`}</small> {step.title}
              </>
            )}
          </span>
          <button id="help" onClick={onHelp}>
            Help
          </button>
          <button className="toPalette" onClick={onPalette}>
            Palette
          </button>
        </div>
        <div id="pick" role="group" aria-label="Lessons" hidden={!choosing}>
          {LESSONS.map(l => card(l.id, l.name, <img src={l.image} alt="" />))}
          {card(FREE.id, FREE.name, <i />)}
        </div>
        <div id="lesson">
          {lesson && step ? (
            <StepView
              lesson={lesson}
              step={step}
              index={index}
              resultShown={resultShown}
              onResult={onResult}
              onPalette={onPalette}
              onGo={go}
            />
          ) : (
            <FreeText />
          )}
        </div>
      </section>
      {wanted && <LessonDialog id={wanted} onClose={answer} />}
    </>
  );
}
