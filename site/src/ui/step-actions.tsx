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
