import type {Step} from '../data/lessons/common.ts';

/** What to do in a step, and what to look for at the end. */
export const StepActions = ({step: {actions, check}}: {step: Step}) => (
  <>
    {actions.length > 1 ? (
      <ol className="todo">
        {actions.map(action => (
          <li key={action}>{action}</li>
        ))}
      </ol>
    ) : (
      <p>{actions[0]}</p>
    )}
    {check && (
      <p className="result">
        <strong>Check.</strong> {check}
      </p>
    )}
  </>
);

/** Which action of the step the learner is reading. The check at the end counts as the last one. */
export interface Reading {
  at: number;
  onRead: (at: number) => void;
}
const linesOf = ({actions, check}: Step) => [
  ...actions.map((text, i) => ({mark: `${i + 1}`, name: actions.length > 1 ? `${i + 1} of ${actions.length}` : '', text})),
  ...(check ? [{mark: 'Check', name: 'Check', text: check}] : []),
];

/** The actions as a list in which one is shown in full, for where there is little room. */
export function ActionList({step, at, onRead}: {step: Step} & Reading) {
  return (
    <ol className="reading">
      {linesOf(step).map(({mark, text}, i) => (
        <li key={mark}>
          <button data-action={i} aria-current={i === at ? 'step' : undefined} onClick={() => onRead(i)}>
            <b>{mark}</b> <span>{text}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** One action at a time, with buttons to go through them. */
export function OneAction({step, at, onRead}: {step: Step} & Reading) {
  const lines = linesOf(step),
    {name, text} = lines[at];
  return (
    <div className="one">
      <p key={name + text} className="scrolls" tabIndex={0} role="region" aria-label="Current action" aria-live="polite">
        {name && <b>{name}</b>} {text}
      </p>
      {lines.length > 1 && (
        <>
          <button id="actionBack" aria-label="Previous action" title="Previous action" disabled={at === 0} onClick={() => onRead(at - 1)}>
            ‹
          </button>
          <button
            id="actionNext"
            aria-label="Next action"
            title="Next action"
            disabled={at === lines.length - 1}
            onClick={() => onRead(at + 1)}
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}
