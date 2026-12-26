import {Fragment} from 'react';
import type {Step} from '../data/lessons/common.ts';

/** What can go wrong in a step and what to do. */
export function FixList({step}: {step: Step}) {
  return (
    <dl>
      {step.fix.map(([sign, remedy]) => (
        <Fragment key={sign}>
          <dt>{sign}</dt>
          <dd>{remedy}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
