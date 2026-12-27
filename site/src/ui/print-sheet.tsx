import {SUPPLIES} from '../data/lessons/index.ts';
import {LIQUID_WHITE, PAINTS} from '../data/paints.ts';
import {TOOL_ORDER, TOOLS} from '../data/tools.ts';
import {paintName} from '../engine/index.ts';
import type {DemoLesson, DemoStep} from '../lessons/demo.ts';
import {resultPicture} from '../lessons/index.ts';
import {keysOf} from '../typed.ts';
import {FixList} from './fix-list.tsx';
import {recipe, toolAndHold} from './kit-words.ts';
import {StepActions} from './step-actions.tsx';

const Checklist = ({title, items}: {title: string; items: string[]}) => (
  <div>
    <h2>{title}</h2>
    <ul className="check">
      {items.map(item => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);

const StepSheet = ({lesson, step, index}: {lesson: DemoLesson; step: DemoStep; index: number}) => (
  <section>
    <h2>{`${index + 1}. ${step.title}`}</h2>
    {step.demo && <img src={resultPicture(lesson, index)} alt="" />}
    {step.kits.length > 0 && (
      <ul>
        {step.kits.map((kit, i) => (
          <li key={i}>
            <strong>{kit.does}.</strong> {`${toolAndHold(kit)}. ${recipe(kit)}.`}
          </li>
        ))}
      </ul>
    )}
    <StepActions step={step} />
    <p>
      <strong>With real paint.</strong> {step.real}
    </p>
    <FixList step={step} />
    <p className="notes">Notes</p>
  </section>
);

/** A lesson to print: what to put out, then every step. */
export function PrintSheet({lesson}: {lesson: DemoLesson}) {
  const kits = lesson.steps.flatMap(s => s.kits),
    tools = TOOL_ORDER.filter(id => kits.some(k => k.tool === id) || lesson.alsoTools?.includes(id)),
    paints = keysOf(PAINTS).filter(id => kits.some(k => k.mix?.[id]));
  return (
    <>
      <nav>
        <a href="./">Studio</a>
        <button id="print" onClick={() => print()}>
          Print
        </button>
      </nav>
      <main id="sheet">
        <h1>{lesson.name}</h1>
        <p>
          Mixes are given in parts. Pressure is the setting in the studio: 100% is firm. The studio's colours are approximate, so mix by
          eye.
        </p>
        <div className="columns">
          <Checklist title="Brushes and knives" items={tools.map(id => TOOLS[id].name)} />
          <Checklist title="Paints" items={[...paints.map(paintName), LIQUID_WHITE.name]} />
          <Checklist title="Also" items={SUPPLIES} />
        </div>
        {lesson.steps.map((step, i) => (
          <StepSheet key={step.id} lesson={lesson} step={step} index={i} />
        ))}
      </main>
    </>
  );
}
