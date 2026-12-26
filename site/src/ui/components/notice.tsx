import type {ReactNode} from 'react';
import {Icon} from './icon.tsx';

/** A warning inside a dialog. */
export function Notice({children}: {children: ReactNode}) {
  return (
    <div className="notice">
      <Icon name="warning" />
      <p>{children}</p>
    </div>
  );
}
