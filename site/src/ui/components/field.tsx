import type {ReactNode} from 'react';

/** A label with its input or select. `inline` puts them on one line. */
export function Field({label, inline = false, children}: {label: string; inline?: boolean; children: ReactNode}) {
  return (
    <label className={inline ? 'field inline' : 'field'}>
      {label}
      {children}
    </label>
  );
}
