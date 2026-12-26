import {useRef, useState, type ReactNode} from 'react';
import {FREE} from '../data/lessons/index.ts';
import {LESSONS} from '../lessons/index.ts';
import {IconButton} from './components/button.tsx';
import {Icon} from './components/icon.tsx';
import {useStudio} from './context.ts';
import {CatchUpDialog, LessonDialog} from './dialogs.tsx';
import {FixList} from './fix-list.tsx';
import {ActionList, OneAction, StepActions, type Reading} from './step-actions.tsx';
import {DemoButtons, KitButton, StepNav, type Place} from './step-controls.tsx';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';
import {useWide} from './use-wide.ts';

/** The texts of a step. One shows at a time, and all their names are always visible. */
function StepTexts({lesson, step, index, at, onRead, onCatchUp}: Place & Reading & {onCatchUp: () => void}) {
  const [part, setPart] = useState(0),
    wide = useWide(); // below the canvas there is room for one action in full
  const texts: [name: string, text: ReactNode][] = [
    [
      'Instructions',
      <>
        {wide ? <ActionList step={step} at={at} onRead={onRead} /> : <StepActions step={step} />}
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

interface PanelProps {
  /** Only a bar with the current action is shown. */
  closed: boolean;
  onToggle: () => void;
  resultShown: boolean;
  onResult: (on: boolean) => void;
}
type StepProps = Place & Reading & Pick<PanelProps, 'resultShown' | 'onResult'> & {onGo: (index: number) => void};

const Kits = ({step}: Pick<Place, 'step'>) => {
  const {studio} = useStudio();
  return step.kits.map((kit, i) => <KitButton key={i} kit={kit} index={i} onTake={() => studio.takeKit(i)} />);
};

function StepView({lesson, step, index, at, onRead, resultShown, onResult, onGo}: StepProps) {
  const {studio} = useStudio(),
    [catchingUp, setCatchingUp] = useState(false),
    place = `${lesson.id} ${index}`; // a new place begins with the first text, scrolled to the top
  return (
    <>
      <StepNav lesson={lesson} step={step} index={index} onGo={onGo} />
      <p className="brief">{step.brief}</p>
      <StepTexts
        key={`texts ${place}`}
        lesson={lesson}
        step={step}
        index={index}
        at={at}
        onRead={onRead}
        onCatchUp={() => (studio.painting.touched ? setCatchingUp(true) : studio.paintPrevious())}
      />
      {catchingUp && (
        <CatchUpDialog
          lesson={lesson}
          index={index}
          missing={studio.missingFrom}
          onPaint={from => studio.paintPrevious(from)}
          onClose={() => setCatchingUp(false)}
        />
      )}
      {step.kits.length > 0 && (
        <div key={`kits ${place}`} className="kits scrolls">
          <Kits step={step} />
        </div>
      )}
      <div className="row actions">
        <DemoButtons step={step} resultShown={resultShown} onResult={onResult} />
      </div>
    </>
  );
}

/** What is left of a step when the lesson is closed. */
const StepBar = ({lesson, step, index, at, onRead, resultShown, onResult, onGo}: StepProps) => (
  <>
    <StepNav lesson={lesson} step={step} index={index} onGo={onGo} />
    <div className="kits">
      <Kits step={step} />
    </div>
    <div className="row actions">
      <DemoButtons step={step} resultShown={resultShown} onResult={onResult} />
    </div>
    <OneAction step={step} at={at} onRead={onRead} />
  </>
);

const FreeText = () => (
  <div className="how">
    <p>{FREE.text}</p>
    <p className="more">
      <b>Order of work.</b> {FREE.order}
    </p>
  </div>
);

/** The lesson: which painting, which step, what to load, and the demo buttons. */
export function LessonPanel({closed, onToggle, resultShown, onResult}: PanelProps) {
  const {studio} = useStudio(),
    {course, player, painting} = studio,
    [pickerOpen, setPickerOpen] = useState<boolean | null>(null), // null: open until a lesson has been chosen
    [wanted, setWanted] = useState<string | null>(null), // lesson that the dialog asks about
    [read, setRead] = useState({place: '', at: 0}), // the action that is shown in full, and the step it belongs to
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
    setPickerOpen(false);
    studio.chooseLesson(id);
    toTop();
  }
  function answer(how: string) {
    setWanted(null);
    if (!how || !wanted) return;
    setPickerOpen(false);
    if (how === 'new') studio.begin(wanted);
    else studio.chooseLesson(wanted);
    toTop();
  }
  function go(index: number) {
    studio.goTo(index);
    toTop();
  }
  /** On a phone the panel scrolls, and the list of lessons may have been scrolled. */
  function toTop() {
    if (panel.current) panel.current.scrollTop = 0;
  }

  const {lesson, step, index} = course,
    choosing = pickerOpen ?? course.isNew,
    place = `${course.id} ${index}`,
    reading: Reading = {at: read.place === place ? read.at : 0, onRead: at => setRead({place, at})};
  const card = (id: string, name: string, picture: ReactNode) => (
    <button key={id} data-l={id} aria-pressed={id === course.id} onClick={() => choose(id)}>
      {picture}
      {name}
    </button>
  );
  function openOrClose() {
    setPickerOpen(false);
    onToggle();
  }
  const toggle = (
    <IconButton
      id="lessonToggle"
      icon={closed ? 'up' : 'down'}
      label={closed ? 'Show lesson' : 'Hide lesson'}
      aria-expanded={!closed}
      onClick={openOrClose}
    />
  );
  if (closed) {
    return (
      <section id="pLesson" ref={panel} aria-label="Lesson" className="bar" {...focus}>
        {lesson && step ? (
          <StepBar lesson={lesson} step={step} index={index} {...reading} resultShown={resultShown} onResult={onResult} onGo={go} />
        ) : (
          <b className="name">{course.name}</b>
        )}
        {toggle}
      </section>
    );
  }
  return (
    <>
      <section id="pLesson" ref={panel} aria-label="Lesson" className={choosing ? 'choosing' : ''} {...focus}>
        <div className="row" id="lessonbar">
          <button id="chg" aria-controls="pick" aria-expanded={choosing} onClick={() => setPickerOpen(!choosing)}>
            {course.name}
            <Icon name={choosing ? 'up' : 'down'} />
          </button>
          <span id="where">
            {lesson && step && (
              <>
                <small>{`${index + 1} of ${lesson.steps.length}`}</small> {step.title}
              </>
            )}
          </span>
          {toggle}
        </div>
        <div id="pick" role="group" aria-label="Lessons" hidden={!choosing}>
          {LESSONS.map(l => card(l.id, l.name, <img src={l.image} alt="" />))}
          {card(FREE.id, FREE.name, <i />)}
        </div>
        <div id="lesson">
          {lesson && step ? (
            <StepView lesson={lesson} step={step} index={index} {...reading} resultShown={resultShown} onResult={onResult} onGo={go} />
          ) : (
            <FreeText />
          )}
        </div>
      </section>
      {wanted && <LessonDialog id={wanted} canKeep={painting.fitsLessons || wanted === FREE.id} onClose={answer} />}
    </>
  );
}
